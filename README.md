# itaLang

Italian programming language that transpiles to JavaScript.

## Installation

```bash
bun install
```

## Usage

### CLI

```bash
bun run src/cli.ts <file.ita>
```

### Library

```typescript
import { transpile, run } from "italang";

const js = transpile(`
variabile x = 10
stampa(x)
`);

run(js);
```

## Features

| Italian | JavaScript |
|---------|-------------|
| `se` / `altrimenti` | `if` / `else` |
| `mentre` | `while` |
| `per` | `for` |
| `funzione` | `function` |
| `stampa` | `console.log` |
| `ritorna` | `return` |
| `costante` | `const` |
| `variabile` | `let` |
| `classe` | `class` |
| `costruttore` | `constructor` |
| `prova` / `cattura` / `infine` | `try` / `catch` / `finally` |
| `vero` / `falso` | `true` / `false` |
| `nullo` | `null` |
| `annulla` | `undefined` |
| `continua` | `continue` |
| `interrompi` | `break` |
| `lancia` | `throw` |

## Examples

See the `examples/` directory:
- `hello.ita` - Basic hello world
- `functions.ita` - Functions and recursion
- `classes.ita` - Classes and inheritance
- `loops.ita` - While and for loops
- `throw.ita` - Exception handling

## Testing

```bash
bun test
```

## License

[Apache License 2.0](LICENSE)
