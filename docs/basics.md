# Basics

BushScript syntax reference.

## Variables

Declare a global variable:

```text
let x = 1
```

Declare a local variable (inside a function):

```text
loc x = 1
```

Read input:

```text
let x = readLine "write your name"
```

Get a script argument:

```text
let x = getScriptArg 1
```

## Output

Print text to the CLI:

```text
log "hello world"
log x
log "hello" x
```

## Flow control

### `goto`

Jump to a line number:

```text
goto 5
```

### `if` / `else`

```text
if x == 1
  log "true"
else
  log "false"
end
```

### `while`

```text
while x < 10
  log x
  let x = x + 1
end
```

### `break` / `continue`

Inside a `while` loop:

```text
while true
  let x = x + 1
  if x > 5
    break      # exit the loop
  end
end
```

```text
while x < 10
  let x = x + 1
  if x == 3
    continue   # jump back to the while condition
  end
  log x
end
```

`break` and `continue` work only inside a loop of the same function —
they do not cross `fn` boundaries.

### `exit`

Exit with a code:

```text
exit 0
```

## Other

Time:

```text
let x = time.currentISO
let x = time.currentUNIX
```

Comments:

```text
-- this is a comment
```

Increments (global variables only):

```text
x++     # +1
x--     # -1
```

Convert to number:

```text
let x = Number x
--works only in 1.00 builds!
--in 0.95 use toNumber x (function)
```
Convert to string:

```text
let x = String x
--works only in 1.00 builds!
```

isNan method:

```text
let x = isNan x    # return true/false
--works only in 1.00 builds!
```

## Functions

Define a function:

```text
fn greet(name)
  log "hello " name
end
```

Call a function:

```text
greet "world"
```

Return a value (can be used like a method):

```text
fn add(a, b)
  let c = a + b
  return c
end

let r = add 2 3
log r
```

## Arrays

Create an array with the `[...]` literal (requires the array module):

```text
import "std/array.js"

let a = [1, 2, 3]
let b = [x, "hello", y]

let first = array.get a 0
array.push a 4
log array.join a ", "   # 1, 2, 3, 4
```

See the full reference: [Array](./modules/array.md).

## Dicts

Create a dict (key-value storage, requires the dict module):

```text
import "std/dict.js"

let d = dict.new
dict.set d "name" "bsh"
log dict.get d "name"   # bsh
```

See the full reference: [Dict](./modules/dict.md).

## Imports

Import functions from another `.bsh` file:

```text
import "lib/utils.bsh"
```

Import a JavaScript std module:

```text
import "std/math.js"
```

Rules:

- Paths of your own files are resolved relative to the importing file,
  not to the working directory.
- A `std/` prefix loads a builtin stdlib module shipped with the interpreter.
- Each file is imported only once — repeated imports are ignored.
- Imported files can have their own imports (recursion is supported).
- Imported code is appended after your program, so put imported code
  inside functions — top-level statements of an imported file do not run.
- The import line must be a single line: `import "path"`.

## Modules

See the module reference:

- [Math](./modules/math.md)
- [Str-utils](./modules/str-utils.md)
- [JSON](./modules/json.md)
- [BFS (filesystem)](./modules/bfs.md)
- [Array](./modules/array.md)
- [Dict](./modules/dict.md)
