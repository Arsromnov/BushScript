# STD module - Dict

Import:

```text
import "std/dict.js"
```

## Methods

| Method | Description |
|--------|-------------|
| `dict.new` | Creates a new empty dict |
| `dict.get (dict, param)` | Value of `param` |
| `dict.has (dict, param)` | Whether `param` exists |
| `dict.size (dict)` | Number of entries |
| `dict.jsonfy (dict)` | Dict as a JSON string |

## Commands

| Command | Description |
|---------|-------------|
| `dict.set (dict, param, value)` | Sets `param` to `value` |
| `dict.delete (dict, param)` | Deletes `param` |

## Examples

```text
import "std/dict.js"

let d = dict.new

dict.set d "name" "bsh"
dict.set d "version" 100

log dict.get d "name"    # bsh
log dict.has d "version" # true
log dict.size d          # 2
log dict.jsonfy d        # {"name":"bsh","version":100}

dict.delete d "version"
log dict.size d          # 1
```

If `dict.delete` is called with a param that does not exist,
an error is printed.
