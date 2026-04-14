import { ASTNode, Program, VariableDeclaration, FunctionDeclaration, ClassDeclaration, IfStatement, WhileStatement, ForStatement, ReturnStatement, BreakStatement, ContinueStatement, ExpressionStatement, BinaryExpression, UnaryExpression, CallExpression, MemberExpression, Identifier, Literal, TryStatement, ImportStatement, ArrayExpression, ThrowStatement } from "./parser";

export class Transpiler {
  private indent = 0;

  private indentStr(): string {
    return "  ".repeat(this.indent);
  }

  private increaseIndent(): void {
    this.indent++;
  }

  private decreaseIndent(): void {
    this.indent--;
  }

  private classNames = new Set<string>();

  public transpile(ast: Program): string {
    ast.body.forEach(node => {
      if (node.type === "ClassDeclaration") {
        this.classNames.add((node as ClassDeclaration).name);
      }
    });
    return ast.body.map(node => this.transpileNode(node)).join("\n");
  }

  private transpileNode(node: ASTNode): string {
    switch (node.type) {
      case "Program":
        return (node as Program).body.map(n => this.transpileNode(n)).join("\n");

      case "VariableDeclaration":
        return this.transpileVariableDeclaration(node as VariableDeclaration);

      case "FunctionDeclaration":
        return this.transpileFunctionDeclaration(node as FunctionDeclaration);

      case "ClassDeclaration":
        return this.transpileClassDeclaration(node as ClassDeclaration);

      case "IfStatement":
        return this.transpileIfStatement(node as IfStatement);

      case "WhileStatement":
        return this.transpileWhileStatement(node as WhileStatement);

      case "ForStatement":
        return this.transpileForStatement(node as ForStatement);

      case "ReturnStatement":
        return this.transpileReturnStatement(node as ReturnStatement);

      case "ThrowStatement":
        return this.transpileThrowStatement(node as ThrowStatement);

      case "BreakStatement":
        return "break;";

      case "ContinueStatement":
        return "continue;";

      case "ExpressionStatement":
        return this.transpileExpressionStatement(node as ExpressionStatement);

      case "TryStatement":
        return this.transpileTryStatement(node as TryStatement);

      case "ImportStatement":
        return this.transpileImportStatement(node as ImportStatement);

      default:
        return this.transpileExpression(node as ExpressionStatement);
    }
  }

  private transpileVariableDeclaration(node: VariableDeclaration): string {
    let value = "";
    if (node.value) {
      value = " = " + this.transpileNode(node.value);
      if (node.value.type === "CallExpression") {
        const callee = (node.value as CallExpression).callee;
        if (callee.type === "Identifier") {
          const name = (callee as Identifier).name;
          if (this.classNames.has(name)) {
            const args = (node.value as CallExpression).arguments.map(a => this.transpileExpression(a)).join(", ");
            value = ` = new ${name}(${args})`;
          }
        }
      }
      if (node.value.type === "ArrayExpression") {
        value = " = " + this.transpileArrayExpression(node.value as ArrayExpression);
      }
    }
    return `${node.kind} ${node.name}${value};`;
  }

  private transpileFunctionDeclaration(node: FunctionDeclaration): string {
    const isConstructor = node.name === "__init__";
    const name = isConstructor ? "constructor" : node.name;
    const params = node.params.join(", ");
    const body = node.body.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
    return `function ${name}(${params}) {\n${body}\n}`;
  }

private transpileClassDeclaration(node: ClassDeclaration): string {
    const methods = node.methods.map(m => {
      const isConstructor = m.name === "__init__" || m.name === "constructor";
      const name = isConstructor ? "constructor" : m.name;
      const params = m.params.join(", ");
      const body = m.body.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
      return `  ${name}(${params}) {\n${body}\n  }`;
    }).join("\n");
    return `class ${node.name} {\n${methods}\n}`;
  }

  private transpileFunctionDeclaration(node: FunctionDeclaration): string {
    const params = node.params.join(", ");
    const body = node.body.map(n => this.transpileNode(n)).map((line, i) => i === 0 ? line : this.indentStr() + line).join("\n");
    return `function ${node.name}(${params}) {\n${body}\n}`;
  }

  private transpileIfStatement(node: IfStatement): string {
    const condition = this.transpileExpression(node.condition);
    const consequent = node.consequent.map(n => this.indentStr() + this.transpileNode(n)).join("\n");

    let result = `if (${condition}) {\n${consequent}\n}`;

    if (node.alternate) {
      if (node.alternate.length === 1 && node.alternate[0].type === "IfStatement") {
        result += " else " + this.transpileNode(node.alternate[0]);
      } else {
        const alternate = node.alternate.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
        result += ` else {\n${alternate}\n}`;
      }
    }

    return result;
  }

  private transpileWhileStatement(node: WhileStatement): string {
    const condition = this.transpileExpression(node.condition);
    const body = node.body.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
    return `while (${condition}) {\n${body}\n}`;
  }

  private transpileForStatement(node: ForStatement): string {
    const init = node.init ? this.transpileNode(node.init) : "";
    const condition = node.condition ? this.transpileExpression(node.condition) : "";
    const update = node.update ? this.transpileExpression(node.update) : "";
    const body = node.body.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
    return `for (${init}; ${condition}; ${update}) {\n${body}\n}`;
  }

  private transpileReturnStatement(node: ReturnStatement): string {
    const value = node.value ? this.transpileNode(node.value) : "";
    return `return${value ? ` ${value}` : ""};`;
  }

  private transpileThrowStatement(node: ThrowStatement): string {
    const value = this.transpileNode(node.value);
    return `throw ${value};`;
  }

  private transpileTryStatement(node: TryStatement): string {
    const tryBody = node.tryBody.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
    let result = `try {\n${tryBody}\n}`;

    if (node.catchBody.length > 0) {
      const catchBody = node.catchBody.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
      result += ` catch (${node.catchParam || "e"}) {\n${catchBody}\n}`;
    }

    if (node.finallyBody.length > 0) {
      const finallyBody = node.finallyBody.map(n => this.indentStr() + this.transpileNode(n)).join("\n");
      result += ` finally {\n${finallyBody}\n}`;
    }

    return result;
  }

  private transpileImportStatement(node: ImportStatement): string {
    let imports: string[] = [];
    if (node.defaultImport) {
      imports.push(node.defaultImport);
    }
    if (node.namedImports.length > 0) {
      if (node.defaultImport) {
        imports.push("{ " + node.namedImports.join(", ") + " }");
      } else {
        imports.push("{ " + node.namedImports.join(", ") + " }");
      }
    }
    return `import ${imports.join(", ")} from ${node.module};`;
  }

  private transpileExpression(node: ASTNode): string {
    switch (node.type) {
      case "BinaryExpression":
        return this.transpileBinaryExpression(node as BinaryExpression);
      case "UnaryExpression":
        return this.transpileUnaryExpression(node as UnaryExpression);
      case "CallExpression":
        return this.transpileCallExpression(node as CallExpression);
      case "MemberExpression":
        return this.transpileMemberExpression(node as MemberExpression);
      case "Identifier":
        return (node as Identifier).name;
      case "Literal":
        return this.transpileLiteral(node as Literal);
      case "ArrayExpression":
        return this.transpileArrayExpression(node as ArrayExpression);
      default:
        return "";
    }
  }

  private transpileBinaryExpression(node: BinaryExpression): string {
    const left = this.transpileExpression(node.left);
    const right = this.transpileExpression(node.right);

    if (node.operator === "[]") {
      return `${left}[${right}]`;
    }

    return `${left} ${node.operator} ${right}`;
  }

  private transpileUnaryExpression(node: UnaryExpression): string {
    const operand = this.transpileExpression(node.operand);
    return `${node.operator}${operand}`;
  }

private transpileCallExpression(node: CallExpression): string {
    const callee = this.transpileExpression(node.callee);
    const args = node.arguments.map(a => this.transpileExpression(a)).join(", ");
    return `${callee}(${args})`;
  }

  private transpileExpression(node: ASTNode): string {
    switch (node.type) {
      case "BinaryExpression":
        return this.transpileBinaryExpression(node as BinaryExpression);
      case "UnaryExpression":
        return this.transpileUnaryExpression(node as UnaryExpression);
      case "CallExpression":
        return this.transpileCallExpression(node as CallExpression);
      case "MemberExpression":
        return this.transpileMemberExpression(node as MemberExpression);
      case "Identifier":
        return (node as Identifier).name;
      case "Literal":
        return this.transpileLiteral(node as Literal);
      default:
        return "";
    }
  }

  private transpileExpressionStatement(node: ExpressionStatement): string {
    return this.transpileExpression(node.expression) + ";";
  }

  private transpileMemberExpression(node: MemberExpression): string {
    const obj = this.transpileExpression(node.object);
    return `${obj}.${node.property}`;
  }

  private transpileArrayExpression(node: ArrayExpression): string {
    const elements = node.elements.map(e => this.transpileExpression(e)).join(", ");
    return `[${elements}]`;
  }

  private transpileLiteral(node: Literal): string {
    if (node.value === null) return "null";
    if (node.value === undefined) return "undefined";
    if (typeof node.value === "string") {
      const str = node.value;
      const hasSingleQuote = str.includes("'");
      const hasDoubleQuote = str.includes('"');
      const hasBacktick = str.includes("`");

      if (hasBacktick) {
        return "`" + str.replace(/`/g, "\\`") + "`";
      }
      if (hasSingleQuote && hasDoubleQuote) {
        return "`" + str.replace(/`/g, "\\`") + "`";
      }
      if (hasSingleQuote) {
        return "'" + str.replace(/'/g, "\\'") + "'";
      }
      if (hasDoubleQuote) {
        return '"' + str.replace(/"/g, '\\"') + '"';
      }
      return "'" + str + "'";
    }
    if (typeof node.value === "boolean") return node.value ? "true" : "false";
    return String(node.value);
  }
}

export function transpile(ast: Program): string {
  return new Transpiler().transpile(ast);
}