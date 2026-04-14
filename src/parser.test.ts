import { describe, test, expect } from "bun:test";
import { Parser } from "./parser";

describe("Parser", () => {
  test("parses variable declaration", () => {
    const parser = new Parser("costante x = 5;");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("VariableDeclaration");
    expect((ast.body[0] as any).name).toBe("x");
    expect((ast.body[0] as any).kind).toBe("const");
  });

  test("parses let variable", () => {
    const parser = new Parser("variabile y = 10;");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("VariableDeclaration");
    expect((ast.body[0] as any).kind).toBe("let");
  });

  test("parses function declaration", () => {
    const parser = new Parser("funzione saluta() { stampa(\"ciao\"); }");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("FunctionDeclaration");
    expect((ast.body[0] as any).name).toBe("saluta");
    expect((ast.body[0] as any).params).toEqual([]);
  });

  test("parses function with parameters", () => {
    const parser = new Parser("funzione somma(a, b) { ritorna a + b; }");
    const ast = parser.parse();
    const fn = ast.body[0] as any;
    expect(fn.params).toEqual(["a", "b"]);
  });

  test("parses if statement", () => {
    const parser = new Parser("se (x > 0) { stampa(\"positivo\"); }");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("IfStatement");
  });

  test("parses if-else statement", () => {
    const parser = new Parser("se (x > 0) { stampa(\"a\"); } altrimenti { stampa(\"b\"); }");
    const ast = parser.parse();
    const ifStmt = ast.body[0] as any;
    expect(ifStmt.alternate).not.toBeNull();
  });

  test("parses while statement", () => {
    const parser = new Parser("mentre (i < 10) { i = i + 1; }");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("WhileStatement");
  });

  test("parses class declaration", () => {
    const parser = new Parser("classe Animale { funzione parla() { stampa(\"muuu\"); } }");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("ClassDeclaration");
    expect((ast.body[0] as any).name).toBe("Animale");
    expect((ast.body[0] as any).methods.length).toBe(1);
  });

  test("parses return statement", () => {
    const parser = new Parser("funzione foo() { ritorna 42; }");
    const ast = parser.parse();
    const fn = ast.body[0] as any;
    expect(fn.body[0].type).toBe("ReturnStatement");
  });

  test("parses try-catch", () => {
    const parser = new Parser("prova { stampa(\"prova\"); } cattura (e) { stampa(e); }");
    const ast = parser.parse();
    expect(ast.body[0].type).toBe("TryStatement");
    const tryStmt = ast.body[0] as any;
    expect(tryStmt.catchParam).toBe("e");
  });

  test("parses binary expressions", () => {
    const parser = new Parser("x + y * 2");
    const ast = parser.parse();
    const expr = (ast.body[0] as any).expression;
    expect(expr.type).toBe("BinaryExpression");
    expect(expr.operator).toBe("+");
  });

  test("parses literals", () => {
    const parser = new Parser("costante x = 123;");
    const ast = parser.parse();
    const varDecl = ast.body[0] as any;
    expect(varDecl.value.type).toBe("Literal");
  });
});