import { ModuleGraph } from './moduleGraph/moduleGraph.js';
import { EngineStatus } from './status.js';

import type { Clock, ClockFactory } from '../clocks/_types/clock.js';
import type { RequestTick } from './_types/requestTick.js';
import type { EngineModule } from './modules/module.types.js';
import type { ModuleId } from './modules/moduleId/index.js';

/**
 * The core of the engine. This is the heart of the engine where modules are registered and ticked
 * over every tick of core.
 *
 * This class is responsible for the tick cycle of the engine and enforces that it will only ever
 * have one tick cycle running at a time
 *
 * It is also responsible for managing the engine lifecycle making sure that all resources that have
 * been freed after the engine has been disposed of.
 *
 * Currently there is no error handling for the tick cycle. So when working with core it is
 * recommended that the request tick that is injected to core handles errors.
 */
export class EngineCore {
  /**
   * The module graph for the engine.
   *
   * Responsible for keeping the modules in a particular order so that
   * the this class can tick over them in that particular order
   */
  readonly #graph = new ModuleGraph();

  /**
   * A platform based method for deriving when core should tick
   */
  readonly #requestTick: RequestTick;

  /**
   * The current status of the engine. Whether the engine is currently running, halted, or has been
   * disposed of.
   *
   * Once the engine has been disposed of this should always be {@link EngineStatus.Disposed} and
   * should not be able to switch to any other status.
   */
  #status: EngineStatus = EngineStatus.Halted;
  /**
   * The version of the current tick loop.
   * Used to prevent multiple tick cycles from running simultaneously.
   */
  #tickVersion = 0;

  /**
   * The clock for the engine.
   * Used to track the time between frames and time since the clock last reset.
   */
  readonly #clock: Clock;

  /**
   * Creates a new instance of {@link EngineCore}
   *
   * @param clockFactory a factory function that creates a new instance of clock
   * @param requestTick a platform based method for requesting each frames tick
   */
  public constructor(clockFactory: ClockFactory, requestTick: RequestTick) {
    this.#clock = clockFactory();
    this.#requestTick = requestTick;
  }

  /**
   * Readonly status of core. Whether it is halted, running or has been disposed of
   *
   * In the instance that core has been disposed of. There should be no way to recover it back to a
   * running or halted state
   */
  public get status(): EngineStatus {
    return this.#status;
  }

  /**
   * Creates a new array of the current ids off all of the modules registered to core.
   */
  public get moduleIds(): ModuleId[] {
    return this.#graph.ordered.map((m) => m.id);
  }

  /**
   * Starts core starting a new tick cycle.
   * Returning silently if the engine is already running.
   *
   * If core has previously been disposed of then this will throw as it is forbidden to use a
   * disposed of core.
   *
   * After starting core the {@link EngineCore.status} will be updated to {@link EngineStatus.Running}
   *
   * @note Currently the engine calls reset on the clock when the engine is started.
   * dunno if this is the best idea or not. But for now it's fine and can be addressed later.
   * if required.
   *
   * @throws {Error} If the engine has been disposed of.
   */
  public start(): void {
    if (this.#status === EngineStatus.Disposed)
      throw new Error(`Error starting engine: Engine has been disposed of.`);
    if (this.#status === EngineStatus.Running) return;
    this.#status = EngineStatus.Running;
    this.#tickVersion++;
    this.#clock.reset();
    this.#scheduleTick(this.#tickVersion);
  }

  /**
   * Ticks the bound clock and any modules that have been registered to core.
   *
   * If cores status is not currently {@link EngineStatus.Running} then this will return preventing
   * the tick from running
   *
   * If the version passed to this method does not align with the current tickVersion on core then
   * that means this tick is from another tick cycle and is out of date so it will not run
   *
   * Schedules the next tick to be run
   *
   * There is currently no error handling whilst ticking the modules. So if a module does fail then
   * the engine will not schedule it's next tick and will be halted. Any errors will be propagated
   * to the caller
   *
   * @param version the current version of the tick loop. Used to prevent multiple tick loops from
   * starting.
   */
  #tick(version: number): void {
    if (this.#status !== EngineStatus.Running) return;
    if (version !== this.#tickVersion) return;

    /**
     * @todo - Wrap this in a try catch statement. Add proper error handling with options to
     * retry or abort the tick.
     */
    this.#clock.tick();
    for (const module of this.#graph.ordered) module.tick();

    this.#scheduleTick(version);
  }

  /**
   * Schedules the next tick, binding it to the requestTick callback.
   *
   * If the status of the engine changes to something other then {@link EngineStatus.Running} then
   * this will not schedule another tick.
   *
   * If the version of the this does not align with the current tickVersion then that means that
   * another tick cycle has started and this one should no longer run. Preventing multiple tick
   * cycles from running at once.
   *
   * @param version the current version of the tick loop. Used to prevent multiple tick loops from
   * starting.
   */
  #scheduleTick(version: number): void {
    if (this.#status !== EngineStatus.Running) return;
    if (version !== this.#tickVersion) return;

    /**
     * @todo - Wrap this in a try catch statement. Add proper error handling with some sort of
     * contract for handling failures which allows the consumer to keep the engine running even in
     * the face of an error
     */
    this.#requestTick(() => this.#tick(version));
  }

  /**
   * Stops core from running. By setting cores status to {@link EngineStatus.Halted}.
   *
   * This will not change cores status if core is not currently running. Only stopping core if it's
   * current status is {@link EngineStatus.Running}.
   */
  public stop(): void {
    if (this.#status !== EngineStatus.Running) return;
    this.#status = EngineStatus.Halted;
  }

  /**
   * Dispose of the engine and all of its resources.
   *
   * Sets the status of the engine to {@link EngineStatus.Disposed}, in this state the engine is no
   * longer recoverable. So anything that would attempt to change the status of the engine
   *
   * Removes all modules from core and calls dispose on all of them freeing there resources.
   *
   * If core has already been disposed of then this will do nothing
   */
  public dispose(): void {
    if (this.#status === EngineStatus.Disposed) return;
    this.#status = EngineStatus.Disposed;
    for (const id of this.moduleIds) this.#graph.remove(id)?.dispose();
  }

  /**
   * Register a module to the engine.
   *
   * It is forbidden to add a module from an actively running core or a core that has been
   * disposed of. If core is currently running then make sure you call {@link EngineCore.stop}
   * before removing modules.
   *
   * @todo - The module graph currently does not sort the modules based on their dependencies. so
   * modules are just registered in the order they are added.
   *
   * @throws {Error} If the engine is not halted.
   * @throws {Error} If a module with the same id already exists.
   */
  public addModule(module: EngineModule): void {
    if (this.#status !== EngineStatus.Halted)
      throw new Error(
        `Error registering module ${module.id}: Module registration is only allowed when the engine is halted.`
      );
    this.#graph.add(module);
  }

  /**
   * Remove a registered module from core. If the id passed to the method does not belong to a
   * register module then nothing will be removed from core and nothing will be disposed of.
   *
   * This will also call dispose on the module that was removed freeing it's resources.
   *
   * It is forbidden to remove a module from an actively running core or a core that has been
   * disposed of. If core is currently running make sure you call {@link EngineCore.stop} before
   * removing modules.
   *
   * @throws if the engine is not halted.
   */
  public removeModule(id: ModuleId): void {
    if (this.#status !== EngineStatus.Halted)
      throw new Error(
        `Error removing module ${id}: Module removal is only allowed when the engine is halted.`
      );
    this.#graph.remove(id)?.dispose();
  }
}
