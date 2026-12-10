import * as std from 'qjs:std'

export default function (bsh) {
    bsh.regMethod("[", (...items) => {
        if (typeof items[0] === "string" && items[0].startsWith("[")) {
            items[0] = items[0].slice(1);
        }
        const last = items.pop()
        if (last !== "]") {
            if (typeof last === "string" && last.endsWith("]")) {
                items.push(last.slice(0, -1));
            } else {
                std.printf("[ARRAY] incorrect array syntax\n")
                return [];
            }
        }

        const result = []

        for (const item of items) {
            if (typeof item !== "string") {
                result.push(item);
                continue;
            }
            for (const part of item.split(",")) {
                const p = part.trim()
                if (p !== "") result.push(bsh.getStrType(p));
            }
        }

        return result
    })
    bsh.regMethod("array.get", (array, index) => {
        return array.at(Number(index))
    })
    bsh.regMethod("array.pop", (array) => {
        return array.pop();
    })
    bsh.regMethod("array.idxOf", (array, value) => {
        return array.indexOf(value)
    })
    bsh.regMethod("array.join", (array, join) => {
        return array.join(join);
    })
    bsh.regMethod("array.includes", (array, value) => {
        return array.includes(value)
    })
    bsh.regMethod("array.slice", (array, start, end) => {
        return array.slice(start, end)
    })
    bsh.regCommand("array.set", (array, index, value) => {
        array[Number(index)] = value
    })
    bsh.regCommand("array.push", (array, ...value) => {
        if (!Array.isArray(array)) {
            std.printf("[ARRAY] first argument must be an array\n");
            return;
        }
        array.push(...value)
    })
    bsh.regCommand("array.rm", (array, index) => {
        array.splice(Number(index), 1)
    })
    //script arguments as array
    bsh.regMethod("array.getScriptArgs", () => scriptArgs)
}