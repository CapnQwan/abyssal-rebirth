# Engine Roadmap

**Last Updated:** 28-12-2026

The roadmap for **Abyssal Rebirth**. Here you'll find a collection of items that I have either 
thought might be nice to have or interesting or beneficial to implement. Items that I intend to 
implement but just haven't gotten to yet. Or issues or improvements that have been bought to my 
attention that I haven't yet addressed.

If you would like to report an issue or have an idea that you would like to see in the engine the
please feel free to report an issue on [github](https://github.com/CapnQwan/abyssal-rebirth) or feel
free to post it in the [discord](https://discord.gg/p8G3raX6Ey)

## Document Health

To help keep this document tidy and coherent. When an item is completed from this document it should
be removed from this document. The changelog will then be it's home as the history of what has been
implemented.

---

## 1. DAG module graph 

The module graph currently just appends modules so there is no proper ordered resolution for the modules.
If a module depends on another module to have run before it in the frame there is no explicit way to enforce this.
So the user must remember to add modules in a specific order.

The module graph should automatically read something like a `requires` field to determine the order that the modules will run in.

Some things to think about when implementing this is that `requires` kind of implies that the module should be required (The engine should throw if the module is not bound). Which sounds correct but there should be also a case for modules that can use other modules but don't necessarily need them. Think rendering module sending like mouse positions to shaders that require it. The rendering modules shouldn't automatically throw if the other modules are not bound. so adding something like an `after` field would be good too for optional modules that must be in a specific order if present

## 2. Error handling contract

Rather then just throwing errors, A contract should be put in place for EngineCore. Something that
allows consumers to react to errors properly. Which includes not automatically disposing of core.
Disposing of core is just a temporary solution to the problem to make it explicit that something
went wrong and something is broken. By creating a contract it would mean that certain games or
implementations will be more robust and the consumer will be able to recover the engine even in the
case of something throwing or causing an error.