First off we helped define some of the rules for the repo and for this project. Platform specific
code is banned thanks to the project config only intended to be enabled for adapters. So depending
on the platform we must inject logic for things such as deriving time, or ticking the engine without
blocking the main I/O

Then several of the main core shapes were roughly laid out, Interfaces for modules (and lifecycle data)
was roughly laid out.

Then several of the core classes for the engines laying out the initial loop cycle. 

- EngineCore class was added taking in an injected Clock via a builder function for determining how
time is managed from frame to frame an injected TickRequest for platform specific tick handling
think rAF for web. It also allows the engine to be started, halted and disposed where disposed frees
all of the resources and clears any of the listeners from this state the engine is not recoverable
and any handlers holding the engine should also dispose of it. It also introduces the ability to
register modules although this is very rough for the meantime just intended for testing purposes to
test the Cores main tick loop works as intended

- An initial simple implementation of the module interface was added kept simple for the mean time
  as to avoid over engineering it for the future.

- A namespace for module ids was added, dunno if this is a bad idea or not. But for the mean time I
  think it creates a slightly cleaner user experience then just creating a function for module id
  creation and better then always casting to the branded type

- ModuleGraph class was added this is just a very rough shell for the meantime. With the intent of being a DAG graph
later. But we'll touch on this later when we get there

- Added a fixed clock class to help when writing tests for the engine

- Went through and wrapped everything in tests and docs

- Went through whilst adding tests for everything and actually added some better error types so that
  the engine errors are explicit and help document where and what error happened
  