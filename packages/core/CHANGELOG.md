# Changelog

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project follows [Semantic Versioning](https://semver.org).

## [unreleased]

## [0.1.0-alpha.0] - 2027-01-01

Initial release of core

### Added

- `EngineCore`: For managing tick cycles and modules. Allows the registration or removal of modules
  which are ticked with each tick of core.  
- `Clock`, `ClockView`, `ClockFactory`: Clock interfaces for creating implementations of clocks. 
  Allows for different implementations for calculating time for the engine such as deltaTime or elapsedTime.
- `fixedClockFactory`: Creates a new factory function for building a fixed clock. For providing a
  fix clock to `EngineCore`. Allowing for the engine to be fixed to a specific deltaTime determent
  by the refresh rate passed to the fixed clock.
- `EngineCoreError`, `EngineCoreFailure`: Error thrown from the `EngineCore`. Used for determining
  what exactly has gone wrong, and why the issue occurred.
- `ModuleGraphError`, `ModuleGraphFailure`: Errors thrown from the `ModuleGraph`. Used for
  determining what exactly has gone wrong, and why the issue occurred.
- `EnginePhase`: Engine phases, currently unused, intended to separate modules into specific phases
  within the engine.
- `EngineStatus`: The current status of `EngineCore`, whether it is **running**, **halted** or
  **disposed**. Used for determining the status of the engine before executing specific logic on the core.
- `RequestTick`: Type for requesting a tick from engine core, intended to be a sort of platform
  specific. Allows custom implementation for the tick request allowing for custom tick cycles. 
- `EngineModule`, `ModuleId`: Interface for creating new modules for the engine. Allowing for custom
  implementing of modules so that the engine can be extended.

Testing specific tools:

- `DummyModule`: Empty module intend for testing purposes to help reduce boilerplate or helpers.
- `ManualTicker`: A special ticker allowing tests to manually step core to test changes between each tick 
