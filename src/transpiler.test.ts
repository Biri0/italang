import { describe, test, expect } from "bun:test";
import { transpile } from "./transpiler";
import { Parser } from "./parser";

describe("Transpiler", () => {
  const parseAndTranspile = (source: string) => {
    const parser = new Parser(source);
    const ast = parser.parse();
    return transpile(ast);
  };

  test("transpiles variable declaration", () => {
    const result = parseAndTranspile("costante x = 5;");
    expect(result).toContain("const x = 5;");
  });

  test("transpiles let variable", () => {
    const result = parseAndTranspile("variabile y = 10;");
    expect(result).toContain("let y = 10;");
  });

  test("transpiles function", () => {
    const result = parseAndTranspile("funzione saluta() { ritorna 1; }");
    expect(result).toContain("function saluta()");
  });

  test("transpiles if statement", () => {
    const result = parseAndTranspile("se (x > 0) { stampa(\"a\"); }");
    expect(result).toContain("if (x > 0)");
  });

  test("transpiles else statement", () => {
    const result = parseAndTranspile("se (x > 0) { stampa(\"a\"); } altrimenti { stampa(\"b\"); }");
    expect(result).toContain("else {");
  });

  test("transpiles while loop", () => {
    const result = parseAndTranspile("mentre (i < 10) { i = i + 1; }");
    expect(result).toContain("while (i < 10)");
  });

  test("transpiles class", () => {
    const result = parseAndTranspile("classe Foo { funzione bar() { } }");
    expect(result).toContain("class Foo");
    expect(result).toContain("bar()");
  });

  test("transpiles return", () => {
    const result = parseAndTranspile("funzione foo() { ritorna 42; }");
    expect(result).toContain("return 42;");
  });

  test("transpiles try-catch", () => {
    const result = parseAndTranspile("prova { variabile x = 1; } cattura (e) { variabile y = 2; } infine { variabile z = 3; }");
    expect(result).toContain("try {");
    expect(result).toContain("catch (e)");
    expect(result).toContain("finally");
  });

  test("transpiles stampa to console.log", () => {
    const result = parseAndTranspile("stampa(\"ciao\");");
    expect(result).toContain("console.log('ciao');");
  });

  test("transpiles true/false", () => {
    const result = parseAndTranspile("costante a = vero; costante b = falso;");
    expect(result).toContain("true");
    expect(result).toContain("false");
  });

  test("transpiles null", () => {
    const result = parseAndTranspile("costante a = nullo;");
    expect(result).toContain("null");
  });

  test("handles new keyword for class instantiation", () => {
    const result = parseAndTranspile(`
      classe Foo { }
      variabile f = Foo("bar");
    `);
    expect(result).toContain("new Foo('bar')");
  });

  test("escapes single quotes in strings", () => {
    const result = parseAndTranspile("costante a = \"l president's\";");
    expect(result).toContain("l president\\'s");
  });

  test("escapes double quotes in strings", () => {
    const result = parseAndTranspile("costante a = \"say \\\"hi\\\"\";");
    expect(result).toContain('say \\"hi\\"');
  });

  test("uses backticks for strings with both quotes", () => {
    const result = parseAndTranspile("costante a = \"test's and \\\"quotes\\\"\";");
    expect(result).toContain("`");
  });

  test("escapes backticks in strings", () => {
    const result = parseAndTranspile("costante a = \"test `code` here\";");
    expect(result).toContain("\\`");
  });
});