import { ModuleGraph } from './moduleGraph/moduleGraph.js';
import { EngineStatus } from './status.js';

import type { RequestTick } from './_types/requestTick.js';
import type { Clock, ClockBuilder } from './clocks/index.js';
import type { EngineModule, ModuleId } from './modules/index.js';

/**
 * The core engine class. This is the main class for the engine.
 * Responsible for managing the engine lifecycle and the tick cycle.
 * Handling the registration of modules and the scheduling of their ticks.
 */
export class EngineCore {
  /**
   * The module graph for the engine. Used for ordering the modules so that
   * they are called in the correct order. depending on their dependencies.
   */
  private readonly _graph = new ModuleGraph();

  /**
   * The current status of the engine.
   * Whether the engine is running, halted, or has been disposed of.
   */
  private _status = EngineStatus.Halted;
  /**
   * The version of the current tick loop.
   * Used to prevent multiple tick cycles from running simultaneously.
   */
  private _tickVersion = 0;

  /**
   * The clock for the engine.
   * Used to track the time and schedule the ticks.
   */
  private readonly _clock: Clock;

  public constructor(
    clockBuilder: ClockBuilder,
    private readonly _requestTick: RequestTick
  ) {
    this._clock = clockBuilder();
  }

  /**
   * The current status of the engine.
   * Whether the engine is running, halted, or has been disposed of.
   */
  public get status(): EngineStatus {
    return this._status;
  }

  public get moduleIds(): readonly ModuleId[] {
    return this._graph.ordered.map((m) => m.id);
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
    if (this._status === EngineStatus.Disposed)
      throw new Error(`Error starting engine: Engine has been disposed of.`);
    if (this._status === EngineStatus.Running) return;
    this._status = EngineStatus.Running;
    this._tickVersion++;
    this._clock.reset();
    this._scheduleTick(this._tickVersion);
  }

  /**
   * The main tick loop.
   * Walks through all the modules based on the order given via the module graph.
   * And runs thier tick logic.
   *
   * @todo - Proper error handling needs to be added in case modules throw errors.
   */
  private _tick(version: number): void {
    if (this._status !== EngineStatus.Running) return;
    if (version !== this._tickVersion) return;

    try {
      this._clock.tick();
      for (const module of this._graph.ordered) module.tick();
    } catch (_) {
      /** @todo - Add proper error handling with options to retry or abort the tick. */
    }

    this._scheduleTick(version);
  }

  /**
   * Schedules the next tick, binding it to the requestTick callback.
   *
   * @todo - Add proper error handling with options to retry or abort the tick.
   */
  private _scheduleTick(version: number): void {
    if (this._status !== EngineStatus.Running) return;
    if (version !== this._tickVersion) return;

    try {
      this._requestTick(() => this._tick(version));
    } catch (_) {
      /** @todo - Add proper error handling with options to retry or abort the tick. */
    }
  }

  /**
   * Stop the engine.
   * Returning silently if the engine is not running.
   */
  public stop(): void {
    if (this._status !== EngineStatus.Running) return;
    this._status = EngineStatus.Halted;
  }

  /**
   * Dispose of the engine and all of its resources.
   * This stops the engine and disposes of all of its modules.
   */
  public dispose(): void {
    if (this._status === EngineStatus.Disposed) return;
    this.stop();
    this._status = EngineStatus.Disposed;
    for (const module of this._graph.ordered) module.dispose();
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
  public registerModule(module: EngineModule): void {
    if (this._status !== EngineStatus.Halted)
      throw new Error(
        `Error registering module ${module.id}: Module registration is only allowed when the engine is halted.`
      );
    this._graph.add(module);
  }

  /**
   * Unregisters a module from the engine.
   *
   * Calls dispose on the module if it was found.
   */
  public unregisterModule(id: ModuleId): void {
    this._graph.remove(id)?.dispose();
  }
}
