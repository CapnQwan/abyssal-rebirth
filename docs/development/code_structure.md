@todo - properly write and structure this, just dumping some bits and pieces for the mean time

## Code Structure

Here you will find specifications on code structure, this covers everything from; Public APIs, 
Folder and File Structures, Package structure... Anything about the foundations of this repo.

### File Structure

### Folder Structure

### Package Strucutre

### Internal Testing Utilities

### Internal Only Dependencies

### Public APIs

### Debugging APIs

Any debugging APIs for testing or debugging perposes only will no be counted towards any major version bumps.
As this is the case all debugging APIs must explicitly state this. please prefix any debugging APIs with one
of the following depending on it's purpose and use case:
- `unstable_` / `experimental_` - most likely to change or be removed
- `debugging_` - ideally being for slightly more stable apis used for testing items
