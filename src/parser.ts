import { Token, TokenType, Lexer } from "./lexer";

export type ASTNode =
  | Program
  | VariableDeclaration
  | FunctionDeclaration
  | ClassDeclaration
  | IfStatement
  | WhileStatement
  | ForStatement
  | ReturnStatement
  | BreakStatement
  | ContinueStatement
  | ExpressionStatement
  | BinaryExpression
  | UnaryExpression
  | CallExpression
  | MemberExpression
  | Identifier
  | Literal
  | ArrayExpression
  | TryStatement
  | ImportStatement
  | ThrowStatement;

export interface Program {
  type: "Program";
  body: ASTNode[];
}

export interface VariableDeclaration {
  type: "VariableDeclaration";
  kind: "const" | "let" | "var";
  name: string;
  value: ASTNode | null;
}

export interface FunctionDeclaration {
  type: "FunctionDeclaration";
  name: string;
  params: string[];
  body: ASTNode[];
}

export interface ClassDeclaration {
  type: "ClassDeclaration";
  name: string;
  methods: FunctionDeclaration[];
}

export interface IfStatement {
  type: "IfStatement";
  condition: ASTNode;
  consequent: ASTNode[];
  alternate: ASTNode[] | null;
}

export interface WhileStatement {
  type: "WhileStatement";
  condition: ASTNode;
  body: ASTNode[];
}

export interface ForStatement {
  type: "ForStatement";
  init: VariableDeclaration | null;
  condition: ASTNode | null;
  update: ASTNode | null;
  body: ASTNode[];
}

export interface ReturnStatement {
  type: "ReturnStatement";
  value: ASTNode | null;
}

export interface BreakStatement {
  type: "BreakStatement";
}

export interface ContinueStatement {
  type: "ContinueStatement";
}

export interface ExpressionStatement {
  type: "ExpressionStatement";
  expression: ASTNode;
}

export interface BinaryExpression {
  type: "BinaryExpression";
  operator: string;
  left: ASTNode;
  right: ASTNode;
}

export interface UnaryExpression {
  type: "UnaryExpression";
  operator: string;
  operand: ASTNode;
}

export interface CallExpression {
  type: "CallExpression";
  callee: ASTNode;
  arguments: ASTNode[];
}

export interface MemberExpression {
  type: "MemberExpression";
  object: ASTNode;
  property: string;
}

export interface Identifier {
  type: "Identifier";
  name: string;
}

export interface Literal {
  type: "Literal";
  value: string | number | boolean | null;
}

export interface ArrayExpression {
  type: "ArrayExpression";
  elements: ASTNode[];
}

export interface TryStatement {
  type: "TryStatement";
  tryBody: ASTNode[];
  catchParam: string | null;
  catchBody: ASTNode[];
  finallyBody: ASTNode[];
}

export interface ImportStatement {
  type: "ImportStatement";
  module: string;
  defaultImport: string | null;
  namedImports: string[];
}

export interface ThrowStatement {
  type: "ThrowStatement";
  value: ASTNode;
}

const KEYWORD_MAP: Record<string, string> = {
  se: "if",
  altrimenti: "else",
  oppure: "else if",
  mentre: "while",
  per: "for",
  funzione: "function",
  stampa: "console.log",
  ritorna: "return",
  costante: "const",
  varia: "let",
  classe: "class",
  costruttore: "constructor",
  prova: "try",
  cattura: "catch",
  infine: "finally",
  vero: "true",
  falso: "false",
  nullo: "null",
  annulla: "undefined",
  continua: "continue",
  interrompi: "break",
};

export class Parser {
  private tokens: Token[];
  private pos = 0;

  constructor(source: string) {
    this.tokens = new Lexer(source).tokenize();
  }

  private peek(offset = 0): Token {
    return this.tokens[this.pos + offset] || { type: TokenType.EOF, value: "", line: 0, column: 0 };
  }

  private advance(): Token {
    return this.tokens[this.pos++];
  }

  private expect(type: TokenType, value?: string): Token {
    const token = this.peek();
    if (token.type !== type || (value && token.value !== value)) {
      throw new Error(`Expected ${type}${value ? ` '${value}'` : ""} at line ${token.line}, got ${token.type} '${token.value}'`);
    }
    return this.advance();
  }

  private skipNewlines(): void {
    while (this.peek().type === TokenType.NEWLINE || this.peek().type === TokenType.COMMENT) {
      this.advance();
    }
  }

  public parse(): Program {
    const body: ASTNode[] = [];
    this.skipNewlines();

    while (this.peek().type !== TokenType.EOF) {
      const stmt = this.parseStatement();
      if (stmt) body.push(stmt);
      this.skipNewlines();
    }

    return { type: "Program", body };
  }

  private parseStatement(): ASTNode | null {
    const token = this.peek();

    if (token.type === TokenType.KEYWORD) {
      switch (token.value) {
        case "costante":
        case "variabile":
          return this.parseVariableDeclaration();
        case "funzione":
          return this.parseFunctionDeclaration();
        case "classe":
          return this.parseClassDeclaration();
        case "se":
          return this.parseIfStatement();
        case "mentre":
          return this.parseWhileStatement();
        case "per":
          return this.parseForStatement();
        case "ritorna":
          return this.parseReturnStatement();
        case "interrompi":
          this.advance();
          return { type: "BreakStatement" };
        case "continua":
          this.advance();
          return { type: "ContinueStatement" };
        case "prova":
          return this.parseTryStatement();
        case "importa":
          return this.parseImportStatement();
        case "lancia":
        case "throw":
          return this.parseThrowStatement();
      }
    }

    return this.parseExpressionStatement();
  }

  private parseVariableDeclaration(): VariableDeclaration {
    const kindToken = this.advance();
    const kind = kindToken.value === "costante" ? "const" : "let";
    this.skipNewlines();
    const name = this.expect(TokenType.IDENTIFIER).value;
    this.skipNewlines();

    let value: ASTNode | null = null;
    if (this.peek().type === TokenType.OPERATOR && this.peek().value === "=") {
      this.advance();
      value = this.parseExpression();
    }
    if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ";") {
      this.advance();
    }

    return { type: "VariableDeclaration", kind, name, value };
  }

  private parseFunctionDeclaration(): FunctionDeclaration {
    this.advance();
    const name = this.expect(TokenType.IDENTIFIER).value;
    this.expect(TokenType.PUNCTUATOR, "(");
    const params: string[] = [];

    if (this.peek().type !== TokenType.PUNCTUATOR || this.peek().value !== ")") {
      params.push(this.expect(TokenType.IDENTIFIER).value);
      while (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ",") {
        this.advance();
        params.push(this.expect(TokenType.IDENTIFIER).value);
      }
    }
    this.expect(TokenType.PUNCTUATOR, ")");
    this.expect(TokenType.PUNCTUATOR, "{");

    const body: ASTNode[] = [];
    this.skipNewlines();
    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      body.push(this.parseStatement()!);
      this.skipNewlines();
    }
    this.expect(TokenType.PUNCTUATOR, "}");

    return { type: "FunctionDeclaration", name, params, body };
  }

  private parseClassDeclaration(): ClassDeclaration {
    this.advance();
    const name = this.expect(TokenType.IDENTIFIER).value;
    this.expect(TokenType.PUNCTUATOR, "{");

    const methods: FunctionDeclaration[] = [];
    this.skipNewlines();

    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      if (this.peek().type === TokenType.KEYWORD && this.peek().value === "funzione") {
        methods.push(this.parseFunctionDeclaration() as FunctionDeclaration);
      } else if (this.peek().type === TokenType.KEYWORD && this.peek().value === "costruttore") {
        this.advance();
        this.expect(TokenType.PUNCTUATOR, "(");
        this.expect(TokenType.PUNCTUATOR, ")");
        this.expect(TokenType.PUNCTUATOR, "{");
        const body: ASTNode[] = [];
        this.skipNewlines();
        while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
          body.push(this.parseStatement()!);
          this.skipNewlines();
        }
        this.expect(TokenType.PUNCTUATOR, "}");
        methods.push({ type: "FunctionDeclaration", name: "constructor", params: [], body });
      }
      this.skipNewlines();
    }

    this.expect(TokenType.PUNCTUATOR, "}");

    return { type: "ClassDeclaration", name, methods };
  }

  private parseIfStatement(): IfStatement {
    this.advance();
    const condition = this.parseExpression();
    this.expect(TokenType.PUNCTUATOR, "{");

    const consequent: ASTNode[] = [];
    this.skipNewlines();
    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      consequent.push(this.parseStatement()!);
      this.skipNewlines();
    }
    this.expect(TokenType.PUNCTUATOR, "}");

    let alternate: ASTNode[] | null = null;

    if (this.peek().type === TokenType.KEYWORD && (this.peek().value === "altrimenti" || this.peek().value === "oppure")) {
      const nextToken = this.advance();
      if (nextToken.value === "altrimenti") {
        if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "{") {
          this.advance();
          alternate = [];
          this.skipNewlines();
          while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
            alternate.push(this.parseStatement()!);
            this.skipNewlines();
          }
          this.expect(TokenType.PUNCTUATOR, "}");
        }
      } else {
        alternate = [this.parseIfStatement()];
      }
    }

    return { type: "IfStatement", condition, consequent, alternate };
  }

  private parseWhileStatement(): WhileStatement {
    this.advance();
    const condition = this.parseExpression();
    this.expect(TokenType.PUNCTUATOR, "{");

    const body: ASTNode[] = [];
    this.skipNewlines();
    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      body.push(this.parseStatement()!);
      this.skipNewlines();
    }
    this.expect(TokenType.PUNCTUATOR, "}");

    return { type: "WhileStatement", condition, body };
  }

  private parseForStatement(): ForStatement {
    this.advance();
    const init = this.parseVariableDeclaration();
    const condition = this.parseExpression();
    this.expect(TokenType.PUNCTUATOR, ";");
    const update = this.parseExpression();
    this.expect(TokenType.PUNCTUATOR, "{");

    const body: ASTNode[] = [];
    this.skipNewlines();
    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      body.push(this.parseStatement()!);
      this.skipNewlines();
    }
    this.expect(TokenType.PUNCTUATOR, "}");

    return { type: "ForStatement", init, condition, update, body };
  }

  private parseReturnStatement(): ReturnStatement {
    this.advance();
    let value: ASTNode | null = null;
    if (this.peek().type !== TokenType.PUNCTUATOR || this.peek().value !== ";") {
      value = this.parseExpression();
    }
    this.expect(TokenType.PUNCTUATOR, ";");
    return { type: "ReturnStatement", value };
  }

  private parseThrowStatement(): ThrowStatement {
    this.advance();
    const value = this.parseExpression();
    this.expect(TokenType.PUNCTUATOR, ";");
    return { type: "ThrowStatement", value };
  }

  private parseTryStatement(): TryStatement {
    this.advance();
    this.expect(TokenType.PUNCTUATOR, "{");

    const tryBody: ASTNode[] = [];
    this.skipNewlines();
    while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
      tryBody.push(this.parseStatement()!);
      this.skipNewlines();
    }
    this.expect(TokenType.PUNCTUATOR, "}");

    let catchParam: string | null = null;
    let catchBody: ASTNode[] = [];

    if (this.peek().type === TokenType.KEYWORD && this.peek().value === "cattura") {
      this.advance();
      this.expect(TokenType.PUNCTUATOR, "(");
      catchParam = this.expect(TokenType.IDENTIFIER).value;
      this.expect(TokenType.PUNCTUATOR, ")");
      this.expect(TokenType.PUNCTUATOR, "{");

      catchBody = [];
      this.skipNewlines();
      while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
        catchBody.push(this.parseStatement()!);
        this.skipNewlines();
      }
      this.expect(TokenType.PUNCTUATOR, "}");
    }

    let finallyBody: ASTNode[] = [];
    if (this.peek().type === TokenType.KEYWORD && this.peek().value === "infine") {
      this.advance();
      this.expect(TokenType.PUNCTUATOR, "{");

      finallyBody = [];
      this.skipNewlines();
      while (!(this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "}")) {
        finallyBody.push(this.parseStatement()!);
        this.skipNewlines();
      }
      this.expect(TokenType.PUNCTUATOR, "}");
    }

    return { type: "TryStatement", tryBody, catchParam, catchBody, finallyBody };
  }

  private parseImportStatement(): ImportStatement {
    this.advance();

    const defaultImport = this.peek().type === TokenType.IDENTIFIER ? this.advance().value : null;

    let namedImports: string[] = [];
    if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ",") {
      this.advance();
      this.expect(TokenType.PUNCTUATOR, "{");
      namedImports.push(this.expect(TokenType.IDENTIFIER).value);
      while (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ",") {
        this.advance();
        namedImports.push(this.expect(TokenType.IDENTIFIER).value);
      }
      this.expect(TokenType.PUNCTUATOR, "}");
    }

    this.expect(TokenType.KEYWORD, "da");
    const module = this.expect(TokenType.STRING).value;

    return { type: "ImportStatement", module, defaultImport, namedImports };
  }

  private parseExpressionStatement(): ExpressionStatement {
    const expr = this.parseExpression();
    if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ";") {
      this.advance();
    }
    return { type: "ExpressionStatement", expression: expr };
  }

  private parseExpression(): ASTNode {
    return this.parseAssignment();
  }

  private parseAssignment(): ASTNode {
    let left = this.parseOr();

    if (this.peek().type === TokenType.OPERATOR && (this.peek().value === "=" || this.peek().value === "+=" || this.peek().value === "-=")) {
      const op = this.advance().value;
      const right = this.parseAssignment();
      return { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseOr(): ASTNode {
    let left = this.parseAnd();

    while (this.peek().type === TokenType.OPERATOR && this.peek().value === "||") {
      const op = this.advance().value;
      const right = this.parseAnd();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseAnd(): ASTNode {
    let left = this.parseEquality();

    while (this.peek().type === TokenType.OPERATOR && this.peek().value === "&&") {
      const op = this.advance().value;
      const right = this.parseEquality();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseEquality(): ASTNode {
    let left = this.parseComparison();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === "==" || this.peek().value === "!=")) {
      const op = this.advance().value;
      const right = this.parseComparison();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseComparison(): ASTNode {
    let left = this.parseAdditive();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === ">" || this.peek().value === "<" || this.peek().value === ">=" || this.peek().value === "<=")) {
      const op = this.advance().value;
      const right = this.parseAdditive();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseAdditive(): ASTNode {
    let left = this.parseMultiplicative();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === "+" || this.peek().value === "-")) {
      const op = this.advance().value;
      const right = this.parseMultiplicative();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseMultiplicative(): ASTNode {
    let left = this.parseUnary();

    while (this.peek().type === TokenType.OPERATOR && (this.peek().value === "*" || this.peek().value === "/" || this.peek().value === "%")) {
      const op = this.advance().value;
      const right = this.parseUnary();
      left = { type: "BinaryExpression", operator: op, left, right };
    }

    return left;
  }

  private parseUnary(): ASTNode {
    if (this.peek().type === TokenType.OPERATOR && (this.peek().value === "!" || this.peek().value === "-" || this.peek().value === "++" || this.peek().value === "--")) {
      const op = this.advance().value;
      const operand = this.parseUnary();
      return { type: "UnaryExpression", operator: op, operand };
    }

    return this.parsePostfix();
  }

  private parsePostfix(): ASTNode {
    let expr = this.parsePrimary();

    while (true) {
      if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "(") {
        this.advance();
        const args: ASTNode[] = [];
        if (this.peek().type !== TokenType.PUNCTUATOR || this.peek().value !== ")") {
          args.push(this.parseExpression());
          while (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ",") {
            this.advance();
            args.push(this.parseExpression());
          }
        }
        this.expect(TokenType.PUNCTUATOR, ")");
        expr = { type: "CallExpression", callee: expr, arguments: args };
      } else if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ".") {
        this.advance();
        const property = this.expect(TokenType.IDENTIFIER).value;
        expr = { type: "MemberExpression", object: expr, property };
      } else if (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === "[") {
        this.advance();
        const index = this.parseExpression();
        this.expect(TokenType.PUNCTUATOR, "]");
        expr = { type: "BinaryExpression", operator: "[]", left: expr, right: index };
      } else {
        break;
      }
    }

    return expr;
  }

  private parsePrimary(): ASTNode {
    const token = this.peek();

    if (token.type === TokenType.NUMBER) {
      this.advance();
      return { type: "Literal", value: parseFloat(token.value) };
    }

    if (token.type === TokenType.STRING) {
      this.advance();
      return { type: "Literal", value: token.value };
    }

    if (token.type === TokenType.KEYWORD) {
      this.advance();
      if (token.value === "vero") return { type: "Literal", value: true };
      if (token.value === "falso") return { type: "Literal", value: false };
      if (token.value === "nullo") return { type: "Literal", value: null };
      if (token.value === "annulla") return { type: "Literal", value: undefined };
      if (token.value === "stampa") return { type: "Identifier", name: "console.log" };
      return { type: "Identifier", name: token.value };
    }

    if (token.type === TokenType.IDENTIFIER) {
      this.advance();
      return { type: "Identifier", name: token.value };
    }

    if (token.type === TokenType.PUNCTUATOR && token.value === "(") {
      this.advance();
      const expr = this.parseExpression();
      this.expect(TokenType.PUNCTUATOR, ")");
      return expr;
    }

    if (token.type === TokenType.PUNCTUATOR && token.value === "[") {
      this.advance();
      const elements: ASTNode[] = [];
      if (this.peek().type !== TokenType.PUNCTUATOR || this.peek().value !== "]") {
        elements.push(this.parseExpression());
        while (this.peek().type === TokenType.PUNCTUATOR && this.peek().value === ",") {
          this.advance();
          elements.push(this.parseExpression());
        }
      }
      this.expect(TokenType.PUNCTUATOR, "]");
      return { type: "ArrayExpression", elements };
    }

    throw new Error(`Unexpected token: ${token.type} '${token.value}' at line ${token.line}`);
  }
}