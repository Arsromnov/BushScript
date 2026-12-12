import * as std from 'qjs:std';
import * as os from 'qjs:os';
import { lines, state, functions, blocks, bsh, methods } from "./state.js";
import { compile } from "./expr.js";

const isAbs = (p) => /^([A-Za-z]:)?[\\/]/.test(p);
const absPath = (p) =>
  isAbs(p) ? p : os.getcwd()[0].replace(/\\/g, "/") + "/" + p.replace(/^\.\//, "");

//load js
async function loadJS(path, builtin) {
  let mod;

  try {
    if (builtin) {
      try { mod = await import(path) }
      catch (_) { mod = await import(absPath(path)); }
    } else {
      mod = await import(absPath(path));
    }
  } catch (e) {
    std.printf("[BSH] error importing %s: %s\n", path, e.message);
    std.exit(1);
  }

  if (typeof mod.default == "function") {
    mod.default(bsh);
  }
}



//line parsing
export function parseLine(line) {
  const tokens = [];
  const regex = /"[^"\\]*(?:\\.[^"\\]*)*"|\S+/g;
  let match;

  while ((match = regex.exec(line)) !== null) {
    let token = match[0];

    tokens.push(token);
  }

  return tokens;
}

export const parsedLines = [];

export function parseFnHeader(line) {
  const m = line.match(/^fn\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/);
  if (!m) { return null }
  return { name: m[1], params: m[2].split(/[\s,]+/).filter(Boolean) }
}


//importing functions from other files
const loadedFiles = new Set();

export function dirOf(path) {
  const i = Math.max(path.lastIndexOf("/"), path.lastIndexOf("\\"));
  return i === -1 ? "." : path.slice(0, i)
}

export async function addImports(source, basePath) {
  for (const raw of source) {
    const t = parseLine(raw);
    if (t[0] !== "import") continue;

    if (t.length !== 2) {
      std.printf("[BSH] invalid import syntax ");
      std.exit(1);
    }

    const spec = t[1].replace(/^"|"$/g, "");
    const builtin = spec.startsWith("std/");
    const path = builtin ? spec : dirOf(basePath) + "/" + spec;

    if (loadedFiles.has(path)) continue;
    loadedFiles.add(path);

    if (path.endsWith(".js")) {
      await loadJS(path, builtin);
      continue;
    }

    const file = std.open(path, "r")
    if (!file) {
      std.printf("[BSH] cant open file for import  %s\n", path);
      std.exit(1);
    }

    const contentForImport = file.readAsString().split("\n");
    file.close();
    await addImports(contentForImport, path);
    lines.push(...contentForImport);
    loadedFiles.add(path);
  }
}

export async function loadImports(filename) {
  loadedFiles.add(filename);
  await addImports(lines.slice(0, state.mainLength), filename);
}

const SPECIAL = new Set([
  "readLine", "getScriptArg", "time.currentISO", "time.currentUNIX",
  "isNan", "String", "Number",
]);

export function buildBlocks() {
  const stack = [];

  parsedLines.length = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim()

    if (!line || line.startsWith("--")) {
      parsedLines[i] = [];
      continue;
    }

    const tokens = parseLine(line)
    parsedLines[i] = tokens

    if (tokens.length === 0) {
      continue;
    }

    if (tokens[0] === "fn") {
      const fnHeader = parseFnHeader(line)
      if (!fnHeader) {
        std.printf("[BSH] invalid function header on %s\n", i + 1);
        std.exit(1);
      }
      stack.push({ kind: "fn", fnHeader, ifIndex: i, elseIndex: null })
    } else if (tokens[0] === "if" || tokens[0] === "while") {
      let cond;

      try {
        cond = compile(line.slice(tokens[0].length))
      } catch (e) {
        std.printf("[BSH] %s on %s\n", e.message, i + 1);
        std.exit(1);
      }

      stack.push({ kind: tokens[0], ifIndex: i, elseIndex: null, jumps: [], cond })
    } else if (tokens[0] === "else") {
      const current = stack[stack.length - 1]

      if (!current || current.kind !== "if" || current.elseIndex !== null) {
        std.printf("[BSH] unexpected else on %s\n", i + 1);
        std.exit(1);
      }

      current.elseIndex = i;
    } else if (tokens[0] === "end") {
      const current = stack.pop()

      if (!current) {
        std.printf("[BSH] unexpected end on %s\n", i + 1);
        std.exit(1);
      }

      if (current.kind === "fn") {
        functions[current.fnHeader.name] = {
          params: current.fnHeader.params,
          startIndex: current.ifIndex,
          endIndex: i
        };
      }

      if (current.kind === "while") {
        blocks[i] = { whileIndex: current.ifIndex }

        for (const j of current.jumps) {
          blocks[j] = { whileIndex: current.ifIndex, endIndex: i };
        }
      }

      blocks[current.ifIndex] = {
        elseIndex: current.elseIndex,
        endIndex: i,
        cond: current.cond
      };

      if (current.elseIndex !== null) {
        blocks[current.elseIndex] = {
          endIndex: i
        };
      }
    } else if (tokens[0] === "break" || tokens[0] === "continue") {
      let loop = null

      for (let j = stack.length - 1; j >= 0; j--) {
        if (stack[j].kind === "fn") break;
        if (stack[j].kind === "while") { loop = stack[j]; break; }
      }

      if (!loop) {
        std.printf("[BSH] %s outside of loop on %s\n", tokens[0], i + 1);
        std.exit(1);
      }

      loop.jumps.push(i)
    }
  }

  if (stack.length > 0) {
    std.printf("[BSH] invalid syntax on %s\n", stack[stack.length - 1].ifIndex + 1);
    std.exit(1);
  }

  for (let i = 0; i < lines.length; i++) {
    const [instr, , eq, action] = parsedLines[i]
    if ((instr !== "let" && instr !== "loc") || eq !== "=") continue;
    if (SPECIAL.has(action) || methods[action] || functions[action] || action?.startsWith("[")) continue;

    const src = lines[i].slice(lines[i].indexOf("=") + 1);

    try {
      blocks[i] = { expr: compile(src) };
    } catch (e) {
      std.printf("[BSH] %s on %s\n", e.message, i + 1);
      std.exit(1);
    }
  }
}