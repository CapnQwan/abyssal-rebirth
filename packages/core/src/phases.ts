/** The phases for the engines tick cycle. */
export enum EnginePhase {
  /** The frame start phase. Prepares initial state for the frame. */
  FrameStart,
  /** The assets phase. Loads and prepares assets. */
  Assets,
  /** The input phase. Updateds input states for the frame. */
  Input,
  /** The pre simulation phase. Prepares the simulation state for the frame. */
  PreSimulation,
  /** The simulation phase. Updates the simulation state for the frame. */
  Simulation,
  /** The post simulation phase. Cleans up the simulation state for the frame. */
  PostSimulation,
  /** The pre render phase. Prepares the render state for the frame. */
  PreRender,
  /** The render phase. Renders the frame. */
  Render,
  /** The post render phase. Cleans up the render state for the frame. */
  PostRender,
  /** The frame end phase. Cleans up the frame state for the next frame. */
  FrameEnd,
}
