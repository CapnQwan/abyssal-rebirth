First off we helped define some of the rules for the repo and for this project. Platform specific
code is banned thanks to the project config only inteneded to be enabled for addapters. So depending
on the platform we must inject logic for things such as deriving time, or ticking the engine without
blocking the main I/O

Then several of the main core shapes were roughly laided out, Interfaces for modules (and lifecycle data)
was roughly layed out.

Then several of the core classes for the engines laying out the initial loop cycle. 

- Core class was added taking in an injected Clock for determining how time is managed from frame to frame
an injected TickRequest for platform specific tick handling think rAF for web. It also allows the engine to
be started, halted and dispossed where dispossed frees all of the resources and clears any of the listeners
from this state the engine is not recoverable and any handlers holding the engine should also dispose of it.
It also introduces the ability to register modules although this is very rough for the mean time just intended
for testing purposes to test the Cores main tick loop works as intended

- Scheduler class was added this is just a very rough shell for the mean time. With the intent of being a DAG graph
later. But we'll touch on this later when we get there

- An initial 