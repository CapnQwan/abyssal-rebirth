## Testing

When writing tests for the engine please refer to this document to know what the expectations
are for any written tests in this repo.

If you are stuck and unsure what to add to your tests then this document might also be useful
in assisting with some ideas or additional approaches to your tests

### Common testing rules:

- Round trip: decode(encode(x)) gives back x.
- Invariant: something always holds, like the length staying the same.
- Doing it twice changes nothing: f(f(x)) = f(x). The technical name is idempotence.
- Oracle: compare against a simple, slow version you trust.
- Related inputs: if you change the input in a known way, the output should change in a known way. The technical name is a metamorphic relation.