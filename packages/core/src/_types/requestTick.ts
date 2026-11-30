/**
 * Method to request a tick. Injected into the engine core to allow for platform specific tick scheduling.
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
