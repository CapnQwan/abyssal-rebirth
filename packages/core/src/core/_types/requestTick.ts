/**
 * Method to request a tick.
 * An dependency injection intended for platform specific implementation for ticking event loops.
 *
 * Caution is advised when implementing a RequestTick as it should not block I/O. passing something
 * like the example below will cause the tick cycle to be infinite blocking things like
 * inputs or potentially causing the application to freeze or crash
 * @example <caption>I/O blocking RequestTick</caption>
 * ```ts
 * const requestTick: RequestTick = (callback: () => void) => callback();
 * ```
 *
 * @example <caption>Common web based RequestTick</caption>
 * ```ts
 * const requestTick: RequestTick = (callback: () => void) =>  requestAnimationFrame(callback);
 * ```
 *
 * @example <caption>Common Node based RequestTick</caption>
 * ```ts
 * const requestTick: RequestTick = (callback: () => void) => setImmediate(callback);
 * ```
 */
export type RequestTick = (callback: () => void) => void;
