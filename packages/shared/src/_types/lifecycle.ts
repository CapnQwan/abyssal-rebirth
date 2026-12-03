export interface Initializable {
  initialize: () => void;
}

export interface Disposable {
  dispose: () => void;
}

export interface Lifecycle extends Initializable, Disposable {}
