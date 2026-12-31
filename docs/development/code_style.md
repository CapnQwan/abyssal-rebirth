# Code styles

Here you will find the preferred way of structuring code for this repo.
Most of the rules and styles for the code in this repo are enforced by biome. 
But this document is intended to cover some of the rules that can not be enforced by the likes of biome.

If you are planning on making a merge request, then I would greatly appreciate if you follow the
same rules. This way it helps keep the codebase clean, consistent, and easier for me personally to
parse and reason with.

## Namespaces

I have a real love for namespaces in JS / TS. I think they are a far cleaner way of holding methods
and having a clean boundary for those methods. Helping keep names simpler and grouping logic
together.

I don't like when random methods are just dumped into corners of the codebase with clear
but hard to remember names `function doThatOneThingInThatOneCase() {}`. I just makes things harder
to reason with.

Although I have been bitten by them a few times. So when making a method I like to ask myself a few 
questions. 

- "Does thing method belong to some sort of pure data?": Yes - then it might potentially suits being a namespace
- "Does that pure data have a specific owner or a specific boundary it must adhere to?": Yes - Then
  it probably does **not** suit being a namespace.

When working with namespaces I prefer to opt for the data being a branded type and for that type to
be re-exported with a shared name with the namespace it's self.

### Example:
```TS
// index.ts
import type { PureData as PureDataType } from './pureData.types.js';

export * as PureData from './pureData.js';

export type PureData = PureDataType;
```

## Classes

Personally I have several rules about what should and shouldn't be a class in JS / TS.

First off, I prefer to avoid classes in cases where something will be used often. Think a set of
coordinates vs a whole store of coordinates. you will probably make a lot of coordinates over the
course of running a game. But the store for those coordinates will probably only be made once. So
the store for those coordinates lends itself more towards being a class.

I personally prefer using classes over just objects as to me it's cleaner and easier to reason with. 
Seeing a massive amalgam of an object. Or heaps or random methods chucked in random files with hard
to remember names just makes the efforts harder. 

I tend towards utilizing classes for large segments of logic. Having them as a boundary, where each
class has it's own ownership layer. 

- Anything that can be private should be private prefixed with a **#** to help keep the public API
  simpler and cleaner. If something has a reason to be public then it should be public.
- always use readonly where applicable
- Opt for DI where applicable to enable extendability and extend the testability. 

## Data

Personally as this is an engine, I think that over engineering things with good reason can be a good
thing. So when it comes to pure data I personally prefer to opt for numbers, and arrays (preferably
typed arrays). Obviously this isn't an absolute. But just a preference.

