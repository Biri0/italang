import { Lexer } from "./lexer";
import { Parser } from "./parser";
import { Transpiler } from "./transpiler";
import { readFileSync } from "fs";

export function transpile(source: string): string {
  const parser = new Parser(source);
  const ast = parser.parse();
  const transpiler = new Transpiler();
  return transpiler.transpile(ast);
}

export function run(source: string): void {
  const js = transpile(source);
  eval(js);
}

if (import.meta.main) {
  const file = Bun.argv[2];
  if (!file) {
    console.error("Usage: itaLang <file.ita>");
    process.exit(1);
  }
  const source = readFileSync(file, "utf-8");
  run(source);
}