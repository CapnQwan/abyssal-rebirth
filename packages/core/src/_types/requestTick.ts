/**
 * Method to request a tick.
 * An dependency injection intended for platform specific implementation for ticking event loops
 *
 * @example // web
 *  const requestTick: RequestTick = (callback) => {
 *    requestAnimationFrame(callback);
 *  };
 *
 * @example // node
 *  const requestTick: RequestTick = (callback) => {
 *    setImmediate(callback);
 *  };
 */
export type RequestTick = (callback: () => void) => void;
