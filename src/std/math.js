import * as std from "qjs:std"

export default function (bsh) {
    bsh.regMethod("math.random", () => {
        //random
        const result = Math.random()
        return result
    })
    bsh.regMethod("math.randomInt", (min, max) => {
        //generating random int method
        const result = Math.floor(Math.random() * (max - min + 1)) + min;

        return result
    })
}