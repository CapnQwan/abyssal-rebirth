import { EngineCoreError } from './engineCoreErrors.js';
import { ModuleGraph } from './moduleGraph/moduleGraph.js';
import { EngineStatus } from './status.js';

import type { Clock, ClockFactory, ClockView } from '../clocks/_types/clock.js';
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
 * There is currently no proper contract for engine recovery or error handling for any errors that
 * occur during the modules logic. If a module throws during it's tick then the engine will dispose
 * of it's self freeing all resources and setting it's status to {@link EngineStatus.Disposed} and
 * it will propagate the error up to the caller so consumers know exactly what happened.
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
   *
   */
  #isTickingModules = false;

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
   * A readonly view of the engines clock
   */
  public get clock(): ClockView {
    return this.#clock;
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
   * @throws {EngineCoreError} 'disposedCore': called start on a core that has been disposed of.
   */
  public start(): void {
    if (this.#status === EngineStatus.Disposed)
      throw new EngineCoreError({ kind: 'disposedCore', source: 'start' });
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
   * There is currently no proper contract for handling errors that occur during the modules tick
   * sequence. If a module is to throw then the engine will not schedule it's next tick and will
   * instead call dispose clearing the engine of any resources.
   *
   * @param version the current version of the tick loop. Used to prevent multiple tick loops from
   * starting.
   * @throws {EngineCoreError} 'moduleTick': module threw an error whilst being ticked
   */
  #tick(version: number): void {
    if (this.#status !== EngineStatus.Running) return;
    if (version !== this.#tickVersion) return;

    this.#clock.tick();
    this.#isTickingModules = true;
    for (const module of this.#graph.ordered) {
      /**
       * @todo - Add a proper error handling contract so that if the engine throws the consumer can
       * either use this contract for debugging potentially in development builds. Or they can use it
       * to attempt to rectify the issue and rebuild the engine and keep it running
       */
      try {
        module.tick();
      } catch (tickError) {
        throw new EngineCoreError({ kind: 'moduleTick', id: module.id }, this.#attemptDisposal(), {
          cause: tickError,
        });
      }
    }
    this.#isTickingModules = false;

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
     * @todo - Should this be wrapped in a try catch block too? Since #requestTick is passed in via
     * DI should we expect that it can't throw or should we add an additional layer to be extra
     * safe? If the latter then setting up the contract mentioned in {@link EngineCore.#tick} to run
     * during this try catch block too would probably be a good idea too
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
   *
   * If one or more modules throw during there disposal. Then this will throw an
   * {@link AggregateError} containing all of the modules that threw. The modules will still be
   * removed from this class and the status of core will still be set to {@link EngineStatus.Disposed}.
   *
   * @throws {AggregateError} with all modules that threw whilst being disposed
   */
  public dispose(): void {
    if (this.#status === EngineStatus.Disposed) return;
    this.#status = EngineStatus.Disposed;
    const errors: unknown[] = [];

    for (const id of this.moduleIds) {
      try {
        this.#graph.remove(id)?.dispose();
      } catch (error) {
        errors.push(error);
      }
    }

    if (errors.length > 0) {
      throw new AggregateError(
        errors,
        `Error disposing of engine: ${errors.length} modules failed to dispose properly`
      );
    }
  }

  /**
   * Attempts to dispose of all engine resources returning undefined if it ran successfully. Or
   * returning an array of errors that were produced during the disposal request.
   *
   * @returns undefined if no errors were encountered or an array of errors that were encountered
   */
  #attemptDisposal(): undefined | unknown[] {
    try {
      this.dispose();
      return undefined;
    } catch (error) {
      if (error instanceof AggregateError) return error.errors;
      return [error];
    }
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
   * @throws {EngineCoreError} 'disposedCore': a module was added to a disposed core.
   * @throws {EngineCoreError} 'runningCore': a module was added whilst core was running.
   * @throws {EngineCoreError} 'processingTick': a module was added whilst core was ticking modules.
   * @throws {ModuleGraphError} 'duplicateModule': a duplicate module was added to core.
   */
  public addModule(module: EngineModule): void {
    if (this.#status === EngineStatus.Disposed)
      throw new EngineCoreError({ kind: 'disposedCore', source: 'addModule' });
    if (this.#status === EngineStatus.Running)
      throw new EngineCoreError({ kind: 'runningCore', source: 'addModule' });
    if (this.#isTickingModules)
      throw new EngineCoreError({ kind: 'processingTick', source: 'addModule' });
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
   * If the module that is being removed throws an error whilst it is being disposed of. Then core
   * will dispose of it's self. And the error will be propagated up to the caller.
   *
   * If any other modules then throw during disposal then the errors are propagated as a
   * {@link AggregateError} instead
   *
   * @throws {EngineCoreError} 'disposedCore' a module was removed on a disposed core.
   * @throws {EngineCoreError} 'runningCore' a module was removed from a running core.
   * @throws {EngineCoreError} 'processingTick': a module was removed whilst core was ticking modules.
   * @throws {EngineCoreError} 'moduleDisposal' a module threw whilst being disposed.
   */
  public removeModule(id: ModuleId): void {
    if (this.#status === EngineStatus.Disposed)
      throw new EngineCoreError({ kind: 'disposedCore', source: 'removeModule' });
    if (this.#status === EngineStatus.Running)
      throw new EngineCoreError({ kind: 'runningCore', source: 'removeModule' });
    if (this.#isTickingModules)
      throw new EngineCoreError({ kind: 'processingTick', source: 'removeModule' });
    try {
      this.#graph.remove(id)?.dispose();
    } catch (error) {
      throw new EngineCoreError({ kind: 'moduleDisposal', id }, this.#attemptDisposal(), {
        cause: error,
      });
    }
  }
}
