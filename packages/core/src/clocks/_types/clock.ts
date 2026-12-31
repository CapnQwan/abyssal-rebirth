/**
 * A view of a clock. Used for holding read only timings for a clock.
 * Holds data about the time since the last tick and the elapsed time since the clock was created
 * or was last reset.
 */
export interface ClockView {
  /**
   * The delta time of the clock in milliseconds
   * how much time has passed since the last tick of the clock in milliseconds.
   */
  readonly deltaTimeMs: number;
  /**
   * The delta time of the clock in seconds
   * how much time has passed since the last tick of the clock in seconds.
   */
  readonly deltaTime: number;
  /**
   * The elapsed time of the clock in milliseconds
   * This is based relative to when the clock was created or last reset.
   * So this will always be 0 when the clock is reset.
   */
  readonly elapsedTime: number;
}

/**
 * The clock implementation. Used to track timings such as the elapsed time since the
 * clock was created or last reset, and the delta time since the last tick.
 *
 * It extends the {@link ClockView} to provide the read only timings.
 * and adds the ability to tick the clock and reset it.
 *
 * The actual implementations should be derived from their target platform.
 */
export interface Clock extends ClockView {
  /**
   * A method for ticking the clock.
   *
   * This method is responsible for updating the clock's delta time relative
   * to the last tick. and the elapsed time since the clock was created or was last reset.
   */
  tick(): void;
  /**
   * A method for resetting the clock.
   *
   * This method is responsible for resetting the clock's elapsed time to 0.
   *
   * @todo - This will need some sort of rule defined later as to what should happen
   * to the clock's deltas once reset so all clocks are consistent.
   */
  reset(): void;
}

/**
 * Factory function for creating a new clock.
 *
 * Used to enforce ownership, preventing external items from holding references to the clock.
 *
 * For additional information on the clock's requirements see {@link Clock}.
 *
 * @returns A new {@link Clock} instance.
 */
export type ClockFactory = () => Clock;
