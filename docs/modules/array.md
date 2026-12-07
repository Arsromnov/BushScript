# STD module - Array

Import:

```text
import "std/array.js"
```

## Array literal

```text
let a = [ 1, 2, 3 ]
let b = [ x, "hello", y ]
```

Values inside `[ ... ]` can be numbers, quoted strings, and variables.

## Methods

| Method | Description |
|--------|-------------|
| `[ items... ]` | Array literal — creates an array |
| `array.get(array, index)` | Element at `index` (a negative index counts from the end) |
| `array.pop(array)` | Removes and returns the last element |
| `array.idxOf(array, value)` | Index of the first occurrence of `value`, or `-1` |
| `array.join(array, sep)` | Joins elements into a string with `sep` |
| `array.includes(array, value)` | Whether the array contains `value` |
| `array.slice(array, start, end)` | Sub-array from `start` to `end` |
| `array.getScriptArgs` | Script arguments as an array |

## Commands

| Command | Description |
|---------|-------------|
| `array.set (array, index, value)` | Sets the element at `index` |
| `array.push (array, value...)` | Appends one or more values to the end |
| `array.rm (array, index)` | Removes the element at `index` |

## Examples

```text
import "std/array.js"

let a = [ 1, 2, 3 ]
array.push a 4 5
log array.join a ", "        # 1, 2, 3, 4, 5

let x = array.get a 0
log x                        # 1

array.set a 0 100
array.rm a 1
log array.idxOf a 100        # 0

let args = array.getScriptArgs
log array.get args 0
```

If the first argument of `array.push` is not an array, an error is printed.
