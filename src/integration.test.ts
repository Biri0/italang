import { describe, test, expect } from "bun:test";
import { transpile } from "./transpiler";
import { Parser } from "./parser";
import { glob } from "glob";
import { readFileSync } from "fs";
import { resolve } from "path";

describe("examples", async () => {
  const files = await glob("examples/*.ita");

  test.each(files)("%s compiles", (file) => {
    const source = readFileSync(file, "utf-8");
    const parser = new Parser(source);
    const ast = parser.parse();
    expect(() => transpile(ast)).not.toThrow();
  });

  test.each(files)("%s runs without error", (file) => {
    const source = readFileSync(file, "utf-8");
    const parser = new Parser(source);
    const ast = parser.parse();
    const js = transpile(ast);
    expect(() => eval(js)).not.toThrow();
  });
});