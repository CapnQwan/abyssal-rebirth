/**
 * The current status of the engine.
 */
export enum EngineStatus {
  /** The engine is currently running. No modules can be added or removed. whilest the engine is running. */
  Running,
  /** The engine is halted. The engine can be resumed by calling the start method. Whilst halted modules can be added or removed. */
  Halted,
  /**
   * The engine has been disposed of, all resources have been released.
   * The engine cannot be restarted. So a new instance must be created.
   */
  Disposed,
}
