# Testing

When writing tests for the engine please refer to this document to know what the expectations
are for any written tests in this repo.

If you are stuck and unsure what to add to your tests then this document might also be useful
in assisting with some ideas or additional approaches to your tests

## Zombies

Zombies is also a reference for how to structure tests. 
Make a table with all items that need testing then test each item on it's own. Then test each item 
against each other item where applicable following the **ZOMBIES** acronym.

- **Zero:** Testing initial values, and changes on a fresh state. **Example:** _testing if an item was
  added to an empty array._
- **One:** Testing simple states that are not the initial state **Example:**
  _testing if an item was added before or after another item in the array._
- **Many:** Testing states where many changes have occurred to the state **Example:** _Testing where in a
  populated array an item is entered_
- **Boundary behaviours:** Testing edges and boundaries that change behaviour.
- **Interface definitions:** Tests should test and help define the shape and uses of public APIs.
- **Exercise Exceptional behaviour:** Test items that you wouldn't expect to happen, such as disposing
  of items twice, testing potentially breaking values: NaN, undefined, null, 0, -0, Infinity, ''...
- **Simple Scenarios, Simple Solutions:** Each test should cover one small simple case. Opt for many
  small tests rather then a couple of large ones.

## Other common testing rules:

These items arn't always applicable but they can be useful as reference material in case you are
ever stuck as to what to tests to write.

- **Round trip:** decode(encode(x)) gives back x.
- **Invariant:** something always holds, like the length staying the same.
- **Doing it twice changes nothing:** f(f(x)) = f(x). The technical name is idempotence.
- **Oracle:** compare against a simple, slow version you trust.
- **Related inputs:** if you change the input in a known way, the output should change in a known way.
  The technical name is a metamorphic relation.