# Core

The heart of the engine. Responsible for holding all of the modules of the engine and managing the
engines tick cycle.

| | |
| --- | --- |
| **Package** | `@abyssal-rebirth/core` |
| **Kind** | Runtime |
| **Provides** | `EngineCore` - Module Registration, Engine Lifecycle. `Clock` - Delta time, Elapsed time. `RequestTick` - Platform based tick system |
| **Status** | In early alpha |

## Installing It

It can be installed via npm or pnpm with the following command

```
pnpm i @abyssal-rebirth/core
```

## Using It

Create a new instance with the preferred clock factory. Currently only the fixedClockFactory is
provided as the clock will need to be platform specific. And the desired tick method which should be
derived based on the platform too.

### Web
```TS
import type { RequestTick } from '@abyssal-rebirth/core';
import { EngineCore, fixedClockFactory } from '@abyssal-rebirth/core';

const tick: RequestTick = (callback: () => void): void => {
  requestAnimationFrame(callback)
};
const core = new EngineCore(fixedClockFactory(60), tick);
// Register any modules 
core.start();
```

### Node
```TS
import type { RequestTick } from '@abyssal-rebirth/core';
import { EngineCore, fixedClockFactory } from '@abyssal-rebirth/core';

const tick: RequestTick = (callback: () => void): void => {
  setImmediate(callback)
};
const core = new EngineCore(fixedClockFactory(60), tick);
// Register any modules 
core.start();
```

## What it provides

- **EngineCore**: the heart of the engine, responsible for holding modules, and managing the engines
  tick cycle.
- **Clock interface**: Responsible for managing delta time and elapsed time for core.
- **EngineModule interface**: Structure for building modules for core.

## Contracts

- **Module registration**: No modules can be added or removed whilst core is running or ticking
- **Disposed Core**: Once core has been disposed of it is no longer in a recoverable state and
  should no longer be used in any regard.
- **One tick cycle**: There will only every be one tick cycle per instance of core 
