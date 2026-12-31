# Abyssal Rebirth

Welcome to __Abyssal Rebirth__ A web first game engine built around an Entity Component System
(ECS).

Originally I built my first engine as a avenue to learn how engines work under the hood. Now im 
building this engine as a way to teach others who might be interested and to have a personal engine 
that I have 100% ownership of for building my own games.

## Status

Currently in very early stages. So please be aware that the packages might be a touch unstable in
the early releases. Anything marks as **Alpha** or **Pre-Release** is subject to change and should
be use with precaution.

## Philosophies  

Some of the philosophies and standards held by the engine to help keep everything comprehensive.

- **Platform Agnostic**: Previously in prior engine building I have done, I have be stung with
  platform specific code being everywhere. So the codebase enforces no platform code expect for in
  specific packages. So please maintain these rules to help with keeping the engine extendable going
  forward.
- **Develop Against Numbers**: Once benchmarking tools are settled. Every change should be checked
  against numbers. The purpose of this being to have track record oh how different approaches affect
  the engine. And to be used as a teaching tool for anyone who want's to understand aspects and
  approaches of the engine.
- **Only Develop What's Needed**: As this is an engine scope can creep dramatically, to help keep
  things in order the goal is to only build what is needed for the engine as it progresses. This
  isn't an absolute but more just a guideline to keep my self on track and keep development scoped
  and meaningful.

## Packages

A table of packages and there status in the engine

| **Name** | **Package** | **Status** | **Description** |
| --- | --- | --- | --- |
| **Core** | `@abyssal-rebirth/core` | Alpha | The core of the engine, Contains EngineCore which controls then engine resources and the main tick cycle. Also contains interfaces for engine modules, engine tick requests and clocks. |
| **Shared** | `@abyssal-rebirth/shared` | Empty | Library of shared interfaces and logic used across engine packages |
| **ECS** | `@abyssal-rebirth/ecs` | Not Stated | The main module for game logic. With a heavy focus on performance. |

## Development requirements

- **Node**: Version **24** or greater
- **Pnpm**: Pinned to **10.33.4**

## Setup

When working on the repo clone the repo locally. If not already installed, install node (v24 or
greater), pnpm at the pinned version then run `pnpm i`. 

Other useful commands when working in the repo:

- **testing**: `pnpm test` or `pnpm test:watch`
- **typecheck**: `pnpm typecheck`
- **linting & formatting**: `pnpm check`
- **spell check**: `pnpm check:spelling`

## More details

- [Testing](https://github.com/CapnQwan/abyssal-rebirth/blob/main/docs/development/testing.md)
- [Code Style](https://github.com/CapnQwan/abyssal-rebirth/blob/main/docs/development/code_style.md)
- [Code Structure](https://github.com/CapnQwan/abyssal-rebirth/blob/main/docs/development/code_structure.md)
- [Roadmap](https://github.com/CapnQwan/abyssal-rebirth/blob/main/docs/development/roadmap.md)

## Thanks

Happy coding, and a massive thanks from *Cult Frog Studios*!

