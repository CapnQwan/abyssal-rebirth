/**
 * The view of the clock. Used to expose the time related information to the engine.
 * in a immutable way.
 */
export interface ClockView {
  /**
   * The delta time of the clock in milliseconds
   * how much time has passed since the last frame in milliseconds.
   */
  readonly deltaTimeMs: number;
  /**
   * The delta time of the clock in seconds
   * how much time has passed since the last frame in seconds.
   */
  readonly deltaTime: number;
  /**
   * The elapsed time of the clock in milliseconds
   * This is based relative to the when the engines start method was called.
   * So this will always be 0 when the engine is stopped and started.
   */
  readonly elapsedTime: number;
}

/**
 * The clock interface. Used to track the time elapsed since the last tick.
 * and all other time related information. platform specific implementations
 * are responsible for the actual implementation of the clock.
 */
export interface Clock extends ClockView {
  /**
   * A method for ticking the clock.
   *
   * This method is responsible for updating the clock's time.
   * called at the start of every frame to calculate the delta time.
   */
  tick(): void;
  /**
   * A method for resetting the clock.
   *
   * This method is responsible for resetting the clock's values.
   * Setting there elapsed time to 0.
   */
  reset(): void;
}

/**
 * Factory function for creating a new clock.
 *
 * Used to enforce ownership, preventing external items from holding references to the clock.
 *
 * For additional information on the clocks requirements see {@link Clock}.
 *
 * @returns A new {@link Clock} instance.
 */
export type ClockBuilder = () => Clock;
