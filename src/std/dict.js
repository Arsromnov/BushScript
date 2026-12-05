import * as std from 'qjs:std'

export default function (bsh) {
    bsh.regMethod("dict.new", () => {
        return new Map();
    })
    bsh.regMethod("dict.get", (dict, param) => {
        return dict.get(param)
    })
    bsh.regMethod("dict.has", (dict, param) => {
        return dict.has(param)
    })
    bsh.regMethod("dict.size", (dict) => {
        return dict.size
    })
    bsh.regMethod("dict.jsonfy", (dict) => {
        return JSON.stringify(Object.fromEntries(dict))
    })
    bsh.regCommand("dict.set", (dict, param, value) => {
        dict.set(param, value)
    })
    bsh.regCommand("dict.delete", (dict, param) => {
        if (dict.has(param)) {
            dict.delete(param)
        } else {
            std.printf("[DICT] unknown param '%s' of %s\n", param, dict)
        }
    })
}