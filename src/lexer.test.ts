import { describe, test, expect } from "bun:test";
import { Lexer, TokenType } from "./lexer";

describe("Lexer", () => {
  test("tokenizes keywords", () => {
    const lexer = new Lexer("se altrimenti mentre per funzione stampa");
    const tokens = lexer.tokenize();
    const keywords = tokens.filter(t => t.type === TokenType.KEYWORD);
    expect(keywords.map(t => t.value)).toEqual(["se", "altrimenti", "mentre", "per", "funzione", "stampa"]);
  });

  test("tokenizes numbers", () => {
    const lexer = new Lexer("42 3.14");
    const tokens = lexer.tokenize();
    expect(tokens[0].type).toBe(TokenType.NUMBER);
    expect(tokens[0].value).toBe("42");
    expect(tokens[1].type).toBe(TokenType.NUMBER);
    expect(tokens[1].value).toBe("3.14");
  });

  test("tokenizes strings", () => {
    const lexer = new Lexer('"ciao" \'mondo\'');
    const tokens = lexer.tokenize();
    expect(tokens[0].type).toBe(TokenType.STRING);
    expect(tokens[0].value).toBe("ciao");
    expect(tokens[1].type).toBe(TokenType.STRING);
    expect(tokens[1].value).toBe("mondo");
  });

  test("tokenizes identifiers", () => {
    const lexer = new Lexer("pippo Pluto");
    const tokens = lexer.tokenize();
    expect(tokens[0].type).toBe(TokenType.IDENTIFIER);
    expect(tokens[0].value).toBe("pippo");
    expect(tokens[1].type).toBe(TokenType.IDENTIFIER);
    expect(tokens[1].value).toBe("Pluto");
  });

  test("tokenizes operators", () => {
    const lexer = new Lexer("+ - * / == != > < >= <=");
    const tokens = lexer.tokenize();
    const ops = tokens.filter(t => t.type === TokenType.OPERATOR).map(t => t.value);
    expect(ops).toEqual(["+", "-", "*", "/", "==", "!=", ">", "<", ">=", "<="]);
  });

  test("tokenizes punctuators", () => {
    const lexer = new Lexer("(){}[];,");
    const tokens = lexer.tokenize();
    const punc = tokens.filter(t => t.type === TokenType.PUNCTUATOR).map(t => t.value);
    expect(punc).toEqual(["(", ")", "{", "}", "[", "]", ";", ","]);
  });

  test("handles comments", () => {
    const lexer = new Lexer("// commento\npippo");
    const tokens = lexer.tokenize();
    expect(tokens[0].type).toBe(TokenType.COMMENT);
    const nonNewline = tokens.find(t => t.type === TokenType.IDENTIFIER);
    expect(nonNewline?.value).toBe("pippo");
  });

  test("handles newlines", () => {
    const lexer = new Lexer("a\nb");
    const tokens = lexer.tokenize();
    expect(tokens[0].value).toBe("a");
    expect(tokens[1].type).toBe(TokenType.NEWLINE);
    expect(tokens[2].value).toBe("b");
  });

  test("tracks line numbers", () => {
    const lexer = new Lexer("a\nb\nc");
    const tokens = lexer.tokenize();
    expect(tokens[0].line).toBe(1);
    expect(tokens[2].line).toBe(2);
    expect(tokens[4].line).toBe(3);
  });
});