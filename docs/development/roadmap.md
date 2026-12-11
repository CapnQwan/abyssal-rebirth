# Engine Roadmap

**Last Updated:** 8-12-2026

small description here, blah blah blah...

---

## 1. DAG module graph 

The module graph currently just appends modules so there is no proper ordered resolution for the modules.
If a module depends on another module to have run before it in the frame there is no explicit way to enforce this.
So the user must remember to add modules in a specific order.

The module graph should automatically read something like a `requires` field to determine the order that the modules will run in.

Some things to think about when implementing this is that `requires` kind of implies that the module should be required (The engine should throw if the module is not bound). Which sounds correct but there should be also a case for modules that can use other modules but don't necessarily need them. Think rendering module sending like mouse positions to shaders that require it. The rendering modules shouldn't automatically throw if the other modules are not bound. so adding something like an `after` field would be good too for optional modules that must be in a specific order if present

