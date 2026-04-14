export enum TokenType {
  NUMBER = "NUMBER",
  STRING = "STRING",
  IDENTIFIER = "IDENTIFIER",
  KEYWORD = "KEYWORD",
  OPERATOR = "OPERATOR",
  PUNCTUATOR = "PUNCTUATOR",
  COMMENT = "COMMENT",
  NEWLINE = "NEWLINE",
  EOF = "EOF",
}

export interface Token {
  type: TokenType;
  value: string;
  line: number;
  column: number;
}

const KEYWORDS = new Set([
  "se",
  "altrimenti",
  "oppure",
  "mentre",
  "per",
  "funzione",
  "stampa",
  "ritorna",
  "costante",
  "variabile",
  "classe",
  "costruttore",
  "prova",
  "cattura",
  "infine",
  "vero",
  "falso",
  "nullo",
  "annulla",
  "continua",
  "interrompi",
  "importa",
  "esporta",
  "da",
  "lancia",
  "throw",
]);

const OPERATORS = new Set([
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "==",
  "!=",
  ">",
  "<",
  ">=",
  "<=",
  "&&",
  "||",
  "!",
  "++",
  "--",
  "+=",
  "-=",
  "*=",
  "/=",
]);

const PUNCTUATORS = new Set(["(", ")", "{", "}", "[", "]", ",", ".", ";", ":"]);

export class Lexer {
  private source: string;
  private pos = 0;
  private line = 1;
  private column = 1;
  private tokens: Token[] = [];

  constructor(source: string) {
    this.source = source;
  }

  private peek(offset = 0): string {
    return this.source[this.pos + offset] || "";
  }

  private advance(): string {
    const char = this.source[this.pos];
    this.pos++;
    if (char === "\n") {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    return char;
  }

  private skipWhitespace(): void {
    while (this.peek() && /\s/.test(this.peek()) && this.peek() !== "\n") {
      this.advance();
    }
  }

  private readNumber(): string {
    let num = "";
    while (/[0-9.]/.test(this.peek())) {
      num += this.advance();
    }
    return num;
  }

  private readString(): string {
    const quote = this.advance();
    let str = "";
    while (this.peek() && this.peek() !== quote) {
      if (this.peek() === "\\") {
        this.advance();
        str += this.advance();
      } else {
        str += this.advance();
      }
    }
    this.advance();
    return str;
  }

  private readIdentifier(): string {
    let id = "";
    while (/[a-zA-Z0-9_]/.test(this.peek())) {
      id += this.advance();
    }
    return id;
  }

  private readComment(): string {
    this.advance();
    let comment = "";
    while (this.peek() && this.peek() !== "\n") {
      comment += this.advance();
    }
    return comment;
  }

  private readOperator(): string {
    let op = this.advance();
    const twoChar = op + this.peek();
    if (OPERATORS.has(twoChar)) {
      op = twoChar;
      this.advance();
    }
    return op;
  }

  public tokenize(): Token[] {
    while (this.pos < this.source.length) {
      this.skipWhitespace();

      if (this.pos >= this.source.length) break;

      const char = this.peek();

      if (char === "\n") {
        this.tokens.push({ type: TokenType.NEWLINE, value: "\n", line: this.line, column: this.column });
        this.advance();
        continue;
      }

      if (/\d/.test(char)) {
        this.tokens.push({ type: TokenType.NUMBER, value: this.readNumber(), line: this.line, column: this.column });
        continue;
      }

      if (char === '"' || char === "'") {
        this.tokens.push({ type: TokenType.STRING, value: this.readString(), line: this.line, column: this.column });
        continue;
      }

      if (char === "/" && this.peek(1) === "/") {
        this.tokens.push({ type: TokenType.COMMENT, value: this.readComment(), line: this.line, column: this.column });
        continue;
      }

      if (OPERATORS.has(char)) {
        this.tokens.push({ type: TokenType.OPERATOR, value: this.readOperator(), line: this.line, column: this.column });
        continue;
      }

      if (PUNCTUATORS.has(char)) {
        this.tokens.push({ type: TokenType.PUNCTUATOR, value: this.advance(), line: this.line, column: this.column });
        continue;
      }

      if (/[a-zA-Z_]/.test(char)) {
        const ident = this.readIdentifier();
        const type = KEYWORDS.has(ident) ? TokenType.KEYWORD : TokenType.IDENTIFIER;
        this.tokens.push({ type, value: ident, line: this.line, column: this.column });
        continue;
      }

      this.advance();
    }

    this.tokens.push({ type: TokenType.EOF, value: "", line: this.line, column: this.column });
    return this.tokens;
  }
}