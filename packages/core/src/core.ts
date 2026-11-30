import { Scheduler } from './scheduler/index.js';
import { EngineStatus } from './status.js';

import type { EngineModule } from './_types/module.js';
import type { RequestTick } from './_types/requestTick.js';
import type { Clock } from './clocks/_types/clock.js';

/**
 * The core engine class. This is the main class for the engine.
 * Responsible for managing the engine lifecycle and the tick cycle.
 * Handling the registration of modules and the scheduling of their ticks.
 */
export class EngineCore {
  /**
   * The scheduler for the engine. Used for ordering the modules so that
   * they are called in the correct order. depending on their dependencies.
   */
  private readonly _scheduler = new Scheduler();

  /** The current status of the engine. */
  private _status = EngineStatus.Halted;
  /** The version of the current tick loop. */
  private _tickVersion = 0;

  /** @todo - update core to take in a builder function for the clock and scheduler? just to prevent extenral handlers */
  public constructor(
    private readonly _clock: Clock,
    private readonly _schedule: RequestTick
  ) {}

  public start(): void {
    if (this._status !== EngineStatus.Halted) return;
    this._status = EngineStatus.Running;
    this._tickVersion++;
    this._clock.start();
    void this._requestTick(this._tickVersion);
  }

  private _tick(version: number): void {
    if (this._status !== EngineStatus.Running) return;
    if (version !== this._tickVersion) return;

    try {
      this._clock.tick();
      for (const module of this._scheduler.modules) module.tick();
    } catch (_) {
      /** @todo - Add proper error handling with options to retry or abort the tick. */
    }

    this._requestTick(version);
  }

  private _requestTick(version: number): void {
    if (this._status !== EngineStatus.Running) return;
    if (version !== this._tickVersion) return;

    try {
      this._schedule(() => this._tick(version));
    } catch (_) {
      /** @todo - Add proper error handling with options to retry or abort the tick. */
    }
  }

  /**
   * Stop the engine.
   */
  public stop(): void {
    if (this._status !== EngineStatus.Running) return;
    this._status = EngineStatus.Halted;
  }

  /**
   * Dispose of the engine and all of its resources.
   * This will stop the engine and dispose of all of its modules.
   */
  public dispose(): void {
    if (this._status === EngineStatus.Disposed) return;
    this.stop();
    this._status = EngineStatus.Disposed;
    this._scheduler.modules.forEach((module) => {
      module.dispose();
    });
  }

  public registerModule(module: EngineModule): void {
    /** @todo - should this fail loudly? Or silently? */
    if (this._status !== EngineStatus.Halted) return;
    this._scheduler.registerModule(module);
  }
}
