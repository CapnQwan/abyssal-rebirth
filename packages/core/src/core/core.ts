import { ModuleGraph } from './moduleGraph/moduleGraph.js';
import { EngineStatus } from './status.js';

import type { Clock, ClockFactory } from '../clocks/_types/clock.js';
import type { RequestTick } from './_types/requestTick.js';
import type { EngineModule, ModuleId } from './modules/index.js';

/**
 * The core of the engine. This is the heart of the engine where modules are registered and ticked
 * over every tick of core.
 *
 * This class is responsible for the tick cycle of the engine and enforces that it will only ever
 * have one tick cycle running at a time
 *
 * It is also responsible for managing the engine lifecycle making sure that all resources that have been freed
 * after the engine has been halted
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
   * The request tick
   */
  readonly #requestTick: RequestTick;

  /**
   * The current status of the engine.
   * Whether the engine is currently running, halted, or has been disposed of.
   *
   * When the engine has been disposed of it should not be able to be b
   */
  #status: EngineStatus = EngineStatus.Halted;
  /**
   * The version of the current tick loop.
   * Used to prevent multiple tick cycles from running simultaneously.
   */
  #tickVersion = 0;

  /**
   * The clock for the engine.
   * Used to track the time and schedule the ticks.
   */
  readonly #clock: Clock;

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
  public get moduleIds(): readonly ModuleId[] {
    return this.#graph.ordered.map((m) => m.id);
  }

  /**
   * Starts the engine.
   * Returning silently if the engine is already running.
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
   * The main tick loop.
   * Walks through all the modules based on the order given via the module graph.
   * And runs their tick logic.
   *
   * @todo - Proper error handling needs to be added in case modules throw errors.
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
   */
  #scheduleTick(version: number): void {
    if (this.#status !== EngineStatus.Running) return;
    if (version !== this.#tickVersion) return;

    /**
     * @todo - Wrap this in a try catch statement. Add proper error handling with options to
     * retry or abort the tick.
     */
    this.#requestTick(() => this.#tick(version));
  }

  /**
   * Stop the engine.
   * Returning silently if the engine is not running.
   */
  public stop(): void {
    if (this.#status !== EngineStatus.Running) return;
    this.#status = EngineStatus.Halted;
  }

  /**
   * Dispose of the engine and all of its resources.
   * This stops the engine and disposes of all of its modules.
   */
  public dispose(): void {
    if (this.#status === EngineStatus.Disposed) return;
    this.stop();
    this.#status = EngineStatus.Disposed;
    for (const module of this.#graph.ordered) module.dispose();
  }

  /**
   * Register a module to the engine.
   *
   * Modules are only allowed to be registered when the engine is halted.
   *
   * @todo - The module graph currently does not sort the modules based on their dependencies.
   * so modules are just registered in the order they are added.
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
   * Unregisters a module from the engine.
   *
   * Calls dispose on the module if it was found.
   */
  public removeModule(id: ModuleId): void {
    if (this.#status !== EngineStatus.Halted)
      throw new Error(
        `Error removing module ${id}: Module removal is only allowed when the engine is halted.`
      );
    this.#graph.remove(id)?.dispose();
  }
}
