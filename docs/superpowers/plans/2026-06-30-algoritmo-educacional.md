# AlgoritmoViz — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a browser-only SPA for step-by-step educational execution of a Python subset, with CodeMirror 6 editor, custom interpreter, and visual memory/variable history display in pt-br.

**Architecture:** Vanilla JS ES modules. Lexer → Parser → Executor pipeline pre-computes all steps as snapshots before entering execution mode. Two UI modes (edit / execution); slider navigates pre-computed steps. No server required; test via `python3 -m http.server 8000`.

**Tech Stack:** HTML5, CSS3, Vanilla JS ES modules, CodeMirror 6 via `esm.sh` CDN, browser-based HTML test files.

## Global Constraints

- No build tools, no npm, no bundler. All JS via native ES modules + importmap.
- All UI text in pt-br.
- CodeMirror 6 via `https://esm.sh/` CDN (requires HTTP server — not `file://`).
- Reserved variable name `Linha` — always first column in Memória panel.
- `Linha` is excluded from infinite-loop state comparison (it changes every step).
- Test via: `cd /path/to/testedemesa && python3 -m http.server 8000` then open `http://localhost:8000`.
- `str()` is a valid function call (not keyword). `True`/`False` are boolean literals.

---

### Task 1: Project Scaffold

**Files:**
- Create: `index.html`
- Create: `style.css`
- Create: `test/runner.js`

**Interfaces:**
- Produces: DOM IDs and CSS classes consumed by all component tasks.
- Produces: `window.assert`, `window.assertEqual`, `window.runTests` for test files.

- [ ] **Step 1: Create `test/runner.js`**

```js
// test/runner.js
export function assert(cond, msg) {
  if (!cond) throw new Error(msg || 'assertion failed');
}
export function assertEqual(a, b, msg) {
  const as = JSON.stringify(a), bs = JSON.stringify(b);
  if (as !== bs) throw new Error(msg || `expected ${bs}, got ${as}`);
}
export function runTests(tests) {
  const out = document.getElementById('output');
  let pass = 0, fail = 0;
  for (const [name, fn] of tests) {
    try { fn(); out.innerHTML += `<span class="ok">✓ ${name}</span>\n`; pass++; }
    catch(e) { out.innerHTML += `<span class="err">✗ ${name}: ${e.message}</span>\n`; fail++; }
  }
  out.innerHTML += `\n<b>${pass} passou, ${fail} falhou</b>`;
}
```

- [ ] **Step 2: Create `index.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>AlgoritmoViz</title>
  <link rel="stylesheet" href="style.css">
  <script type="importmap">
  {
    "imports": {
      "@codemirror/state": "https://esm.sh/@codemirror/state@6",
      "@codemirror/view": "https://esm.sh/@codemirror/view@6",
      "@codemirror/language": "https://esm.sh/@codemirror/language@6",
      "@codemirror/lang-python": "https://esm.sh/@codemirror/lang-python@6",
      "@codemirror/commands": "https://esm.sh/@codemirror/commands@6",
      "@lezer/highlight": "https://esm.sh/@lezer/highlight@1",
      "@lezer/common": "https://esm.sh/@lezer/common@1",
      "@lezer/python": "https://esm.sh/@lezer/python@1",
      "style-mod": "https://esm.sh/style-mod@4",
      "w3c-keyname": "https://esm.sh/w3c-keyname@2",
      "crelt": "https://esm.sh/crelt@1"
    }
  }
  </script>
</head>
<body>
  <header id="app-header">
    <h1>AlgoritmoViz</h1>
    <div id="header-actions">
      <button id="btn-executar">Executar</button>
      <button id="btn-editar" class="hidden">Editar</button>
    </div>
  </header>

  <div id="banner-error" class="hidden"></div>

  <!-- MODO EDIÇÃO -->
  <div id="modo-edicao">
    <div id="editor-container"></div>
    <div id="teclado-edicao">
      <h2>Teclado</h2>
      <div id="teclado-lista"></div>
      <button id="btn-add-entrada">+ Adicionar entrada</button>
    </div>
  </div>

  <!-- MODO EXECUÇÃO -->
  <div id="modo-execucao" class="hidden">
    <div id="exec-editor-container"></div>
    <div id="exec-teclado">
      <h2>Teclado</h2>
      <div id="exec-teclado-lista"></div>
    </div>
    <div id="exec-memoria">
      <div id="memoria-variaveis"></div>
      <div id="tela-container">
        <h3>Tela</h3>
        <pre id="tela-output"></pre>
      </div>
    </div>
  </div>

  <!-- CONTROLES DE EXECUÇÃO -->
  <div id="controles-execucao" class="hidden">
    <button id="btn-prev">◀</button>
    <input type="range" id="slider-steps" min="0" value="0">
    <button id="btn-next">▶</button>
    <div id="explicacao-box">
      <span id="explicacao-texto"></span>
    </div>
  </div>

  <script type="module" src="js/main.js"></script>
</body>
</html>
```

- [ ] **Step 3: Create `style.css`**

```css
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

body {
  font-family: system-ui, sans-serif;
  font-size: 14px;
  background: #f8fafc;
  color: #1e293b;
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* HEADER */
#app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 16px;
  background: #1e293b;
  color: white;
  flex-shrink: 0;
}
#app-header h1 { font-size: 16px; font-weight: 600; }
#header-actions { display: flex; gap: 8px; }

button {
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
}
#btn-executar { background: #22c55e; color: white; }
#btn-executar:disabled { background: #94a3b8; cursor: not-allowed; }
#btn-editar { background: #64748b; color: white; }
#btn-add-entrada { background: #e2e8f0; color: #475569; margin-top: 8px; }

/* BANNER ERRO */
#banner-error {
  background: #fee2e2;
  color: #991b1b;
  padding: 10px 16px;
  font-weight: 500;
  flex-shrink: 0;
}

/* MODO EDIÇÃO */
#modo-edicao {
  display: flex;
  flex: 1;
  overflow: hidden;
}
#editor-container {
  flex: 2;
  overflow: hidden;
  border-right: 1px solid #e2e8f0;
}
#teclado-edicao {
  width: 220px;
  flex-shrink: 0;
  padding: 12px;
  overflow-y: auto;
  background: white;
  border-right: 1px solid #e2e8f0;
}
#teclado-edicao h2, #exec-teclado h2 { font-size: 14px; font-weight: 600; margin-bottom: 8px; }

.teclado-item {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 6px;
}
.teclado-item input {
  flex: 1;
  padding: 4px 6px;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  font-size: 13px;
}
.teclado-item .btn-remove {
  background: #fee2e2;
  color: #dc2626;
  padding: 4px 7px;
  font-size: 12px;
}

/* MODO EXECUÇÃO */
#modo-execucao {
  display: flex;
  flex: 1;
  overflow: hidden;
}
#exec-editor-container {
  flex: 1;
  overflow: hidden;
  border-right: 1px solid #e2e8f0;
}
#exec-teclado {
  width: 180px;
  flex-shrink: 0;
  padding: 12px;
  overflow-y: auto;
  background: white;
  border-right: 1px solid #e2e8f0;
}
#exec-memoria {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: white;
}

/* MEMÓRIA */
#memoria-variaveis {
  flex: 1;
  overflow: auto;
  padding: 12px;
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.var-column {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 80px;
}
.var-column-header {
  font-weight: 600;
  font-size: 13px;
  padding: 4px 8px;
  background: #f1f5f9;
  border-radius: 4px;
  margin-bottom: 4px;
  border: 1px solid #e2e8f0;
  white-space: nowrap;
}
.var-value {
  font-family: monospace;
  font-size: 13px;
  padding: 2px 8px;
  border-radius: 3px;
  margin-bottom: 2px;
  white-space: nowrap;
}
.var-value.past {
  text-decoration: line-through;
  color: #94a3b8;
}
.var-value.current-changed {
  background: #fef9c3;
}

/* TELA */
#tela-container {
  flex-shrink: 0;
  border-top: 1px solid #e2e8f0;
  max-height: 160px;
  display: flex;
  flex-direction: column;
}
#tela-container h3 {
  font-size: 13px;
  font-weight: 600;
  padding: 6px 12px;
  background: #f1f5f9;
  border-bottom: 1px solid #e2e8f0;
}
#tela-output {
  flex: 1;
  overflow-y: auto;
  padding: 8px 12px;
  font-family: monospace;
  font-size: 13px;
  background: #0f172a;
  color: #e2e8f0;
  white-space: pre-wrap;
}

/* TECLADO EXECUÇÃO */
.exec-teclado-item {
  font-family: monospace;
  font-size: 13px;
  padding: 4px 6px;
  margin-bottom: 4px;
  border-radius: 3px;
  background: #f1f5f9;
}
.exec-teclado-item.consumed {
  text-decoration: line-through;
  color: #94a3b8;
  background: #f8fafc;
}
.exec-teclado-item.current {
  background: #fef9c3;
  font-weight: 600;
}

/* CONTROLES */
#controles-execucao {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: #f1f5f9;
  border-top: 1px solid #e2e8f0;
  flex-shrink: 0;
}
#slider-steps { flex: 1; }
#explicacao-box {
  flex: 2;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 4px;
  padding: 6px 10px;
  font-size: 13px;
  min-height: 32px;
}

/* CODEMIRROR CUSTOMIZATIONS */
.cm-error-line { background-color: #fee2e2 !important; }
.cm-exec-line  { background-color: #fef3c7 !important; }

/* UTILITIES */
.hidden { display: none !important; }
```

- [ ] **Step 4: Verify in browser**

Run: `python3 -m http.server 8000` in `testedemesa/`, open `http://localhost:8000`.
Expected: header with "AlgoritmoViz" and "Executar" button, two-column edit layout visible, no JS errors in console.

---

### Task 2: Lexer

**Files:**
- Create: `js/lexer.js`
- Create: `test/test-lexer.html`

**Interfaces:**
- Produces: `tokenize(source: string): Token[]` — exported from `js/lexer.js`
- Produces: `class LexError extends Error { line: number }`
- Token shape: `{ type: string, value?: any, isFloat?: boolean, line: number }`
- Token types: `'NUMBER'`, `'STRING'`, `'BOOL'`, `'KW'`, `'IDENT'`, `'OP'`, `'LPAREN'`, `'RPAREN'`, `'COLON'`, `'COMMA'`, `'NEWLINE'`, `'INDENT'`, `'DEDENT'`, `'EOF'`

- [ ] **Step 1: Write failing test `test/test-lexer.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Lexer Tests</title>
<style>
  body { font-family: monospace; padding: 16px; }
  .ok { color: green; } .err { color: red; } pre { white-space: pre-wrap; }
</style>
</head>
<body><pre id="output">Carregando...</pre>
<script type="module">
import { runTests, assertEqual, assert } from './runner.js';
import { tokenize, LexError } from '../js/lexer.js';

runTests([
  ['tokeniza número inteiro', () => {
    const t = tokenize('42');
    assertEqual(t[0].type, 'NUMBER');
    assertEqual(t[0].value, 42);
    assertEqual(t[0].isFloat, false);
  }],
  ['tokeniza número float', () => {
    const t = tokenize('3.14');
    assertEqual(t[0].type, 'NUMBER');
    assertEqual(t[0].value, 3.14);
    assertEqual(t[0].isFloat, true);
  }],
  ['tokeniza string com aspas duplas', () => {
    const t = tokenize('"ola"');
    assertEqual(t[0].type, 'STRING');
    assertEqual(t[0].value, 'ola');
  }],
  ['tokeniza string com aspas simples', () => {
    const t = tokenize("'mundo'");
    assertEqual(t[0].type, 'STRING');
    assertEqual(t[0].value, 'mundo');
  }],
  ['tokeniza keyword if', () => {
    const t = tokenize('if');
    assertEqual(t[0].type, 'KW');
    assertEqual(t[0].value, 'if');
  }],
  ['tokeniza True e False', () => {
    const t = tokenize('True False');
    assertEqual(t[0].type, 'BOOL'); assertEqual(t[0].value, true);
    assertEqual(t[1].type, 'BOOL'); assertEqual(t[1].value, false);
  }],
  ['tokeniza identificador', () => {
    const t = tokenize('minha_var');
    assertEqual(t[0].type, 'IDENT');
    assertEqual(t[0].value, 'minha_var');
  }],
  ['tokeniza operador **', () => {
    const t = tokenize('2 ** 3');
    assertEqual(t[1].type, 'OP'); assertEqual(t[1].value, '**');
  }],
  ['tokeniza operador ==', () => {
    const t = tokenize('x == 5');
    assertEqual(t[1].type, 'OP'); assertEqual(t[1].value, '==');
  }],
  ['tokeniza operadores relacionais <=, >=', () => {
    const t = tokenize('a <= b >= c');
    assertEqual(t[1].value, '<='); assertEqual(t[3].value, '>=');
  }],
  ['gera INDENT e DEDENT para bloco', () => {
    const src = 'if x:\n    y = 1\nz = 2';
    const t = tokenize(src);
    const types = t.map(tk => tk.type);
    assert(types.includes('INDENT'), 'sem INDENT');
    assert(types.includes('DEDENT'), 'sem DEDENT');
  }],
  ['ignora comentário de linha', () => {
    const t = tokenize('x = 1 # comentario\ny = 2');
    const types = t.map(tk => tk.type);
    assert(!t.some(tk => tk.value === 'comentario'), 'comentário não ignorado');
  }],
  ['ignora linhas em branco', () => {
    const t = tokenize('x = 1\n\ny = 2');
    assert(t.filter(tk => tk.type === 'NEWLINE').length === 2, 'deve ter 2 NEWLINEs');
  }],
  ['ignora bloco """', () => {
    const src = '"""\ncomentario\n"""\nx = 1';
    const t = tokenize(src);
    assert(!t.some(tk => tk.value === 'comentario'), 'bloco """ não ignorado');
    assert(t.some(tk => tk.type === 'IDENT' && tk.value === 'x'), 'x não encontrado');
  }],
  ['lança LexError em caractere inválido', () => {
    let threw = false;
    try { tokenize('x @ y'); } catch(e) { threw = true; assert(e instanceof LexError); }
    assert(threw, 'deveria lançar LexError');
  }],
  ['rastreia número de linha', () => {
    const t = tokenize('x = 1\ny = 2');
    const y = t.find(tk => tk.type === 'IDENT' && tk.value === 'y');
    assertEqual(y.line, 2);
  }],
]);
</script>
</body></html>
```

- [ ] **Step 2: Open `http://localhost:8000/test/test-lexer.html` — expect errors (module not found)**

- [ ] **Step 3: Create `js/lexer.js`**

```js
// js/lexer.js

export class LexError extends Error {
  constructor(msg, line) {
    super(msg);
    this.name = 'LexError';
    this.line = line;
  }
}

const KEYWORDS = new Set(['if', 'else', 'elif', 'while', 'and', 'or', 'not']);

export function tokenize(source) {
  const rawLines = source.split('\n');
  const tokens = [];
  const indentStack = [0];
  let i = 0; // current line index

  while (i < rawLines.length) {
    const lineNum = i + 1;
    const raw = rawLines[i];

    // Handle triple-quoted string/comment spanning multiple lines
    const stripped = raw.trim();
    if (stripped.startsWith('"""')) {
      // find closing """ (may be on same line after opening)
      const rest = stripped.slice(3);
      if (rest.includes('"""')) { i++; continue; } // single-line triple quote
      i++;
      while (i < rawLines.length && !rawLines[i].includes('"""')) i++;
      i++; // skip closing line
      continue;
    }

    // Skip blank lines and # comments
    if (stripped === '' || stripped.startsWith('#')) { i++; continue; }

    // Calculate indentation (tabs = 4 spaces)
    let indent = 0, si = 0;
    while (si < raw.length && (raw[si] === ' ' || raw[si] === '\t')) {
      indent += raw[si] === '\t' ? 4 : 1;
      si++;
    }

    // Emit INDENT / DEDENT
    const top = indentStack[indentStack.length - 1];
    if (indent > top) {
      indentStack.push(indent);
      tokens.push({ type: 'INDENT', line: lineNum });
    } else if (indent < top) {
      while (indentStack[indentStack.length - 1] > indent) {
        indentStack.pop();
        tokens.push({ type: 'DEDENT', line: lineNum });
      }
      if (indentStack[indentStack.length - 1] !== indent) {
        throw new LexError('Indentação inconsistente', lineNum);
      }
    }

    // Tokenize the line content
    let pos = si;
    while (pos < raw.length) {
      // Skip spaces
      while (pos < raw.length && raw[pos] === ' ') pos++;
      if (pos >= raw.length || raw[pos] === '#') break;

      const ch = raw[pos];

      // String literal (single or double quote)
      if (ch === '"' || ch === "'") {
        pos++;
        let val = '';
        while (pos < raw.length && raw[pos] !== ch) {
          if (raw[pos] === '\\' && pos + 1 < raw.length) {
            const esc = raw[++pos];
            val += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
          } else {
            val += raw[pos];
          }
          pos++;
        }
        if (pos >= raw.length) throw new LexError(`String não terminada`, lineNum);
        pos++; // consume closing quote
        tokens.push({ type: 'STRING', value: val, line: lineNum });
        continue;
      }

      // Number (int or float)
      if (ch >= '0' && ch <= '9') {
        let s = '';
        while (pos < raw.length && ((raw[pos] >= '0' && raw[pos] <= '9') || raw[pos] === '.')) {
          s += raw[pos++];
        }
        const isFloat = s.includes('.');
        tokens.push({ type: 'NUMBER', value: isFloat ? parseFloat(s) : parseInt(s, 10), isFloat, line: lineNum });
        continue;
      }

      // Identifier, keyword, True, False
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
        let s = '';
        while (pos < raw.length && ((raw[pos] >= 'a' && raw[pos] <= 'z') || (raw[pos] >= 'A' && raw[pos] <= 'Z') || (raw[pos] >= '0' && raw[pos] <= '9') || raw[pos] === '_')) {
          s += raw[pos++];
        }
        if (s === 'True')  { tokens.push({ type: 'BOOL', value: true,  line: lineNum }); continue; }
        if (s === 'False') { tokens.push({ type: 'BOOL', value: false, line: lineNum }); continue; }
        if (KEYWORDS.has(s)) { tokens.push({ type: 'KW', value: s, line: lineNum }); continue; }
        tokens.push({ type: 'IDENT', value: s, line: lineNum });
        continue;
      }

      // Two-character operators (check before single-char)
      const two = raw.slice(pos, pos + 2);
      if (['**', '==', '!=', '<=', '>='].includes(two)) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        pos += 2;
        continue;
      }

      // Single-character tokens
      if (ch === '(') { tokens.push({ type: 'LPAREN', line: lineNum }); pos++; continue; }
      if (ch === ')') { tokens.push({ type: 'RPAREN', line: lineNum }); pos++; continue; }
      if (ch === ':') { tokens.push({ type: 'COLON',  line: lineNum }); pos++; continue; }
      if (ch === ',') { tokens.push({ type: 'COMMA',  line: lineNum }); pos++; continue; }
      if ('+-*/=<>'.includes(ch)) { tokens.push({ type: 'OP', value: ch, line: lineNum }); pos++; continue; }

      throw new LexError(`Caractere inválido '${ch}'`, lineNum);
    }

    tokens.push({ type: 'NEWLINE', line: lineNum });
    i++;
  }

  // Emit remaining DEDENTs
  while (indentStack.length > 1) {
    indentStack.pop();
    tokens.push({ type: 'DEDENT', line: rawLines.length });
  }
  tokens.push({ type: 'EOF', line: rawLines.length + 1 });

  return tokens;
}
```

- [ ] **Step 4: Reload `http://localhost:8000/test/test-lexer.html` — expect all ✓**

---

### Task 3: Parser

**Files:**
- Create: `js/parser.js`
- Create: `test/test-parser.html`

**Interfaces:**
- Consumes: `tokenize` from `js/lexer.js`
- Produces: `parse(tokens: Token[]): ASTNode` — exported from `js/parser.js`
- Produces: `class ParseError extends Error { line: number }`
- AST node shapes (all have `line: number`):
  - `Program { type:'Program', body: Stmt[] }`
  - `Block { type:'Block', stmts: Stmt[] }`
  - `Assign { type:'Assign', name: string, value: Expr }`
  - `If { type:'If', cond: Expr, then: Block, elifs: {cond,body,line}[], else: Block|null, elseLine: number|null }`
  - `While { type:'While', cond: Expr, body: Block }`
  - `ExprStmt { type:'ExprStmt', expr: Expr }`
  - `Call { type:'Call', name: string, args: Expr[] }` — covers print, input, int, float, str
  - `BinOp { type:'BinOp', op: string, left: Expr, right: Expr }`
  - `UnaryOp { type:'UnaryOp', op: string, operand: Expr }`
  - `Num { type:'Num', value: number, isFloat: boolean }`
  - `Str { type:'Str', value: string }`
  - `Bool { type:'Bool', value: boolean }`
  - `Ident { type:'Ident', name: string }`

- [ ] **Step 1: Write failing test `test/test-parser.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Parser Tests</title>
<style>body{font-family:monospace;padding:16px}.ok{color:green}.err{color:red}pre{white-space:pre-wrap}</style>
</head>
<body><pre id="output">Carregando...</pre>
<script type="module">
import { runTests, assertEqual, assert } from './runner.js';
import { tokenize } from '../js/lexer.js';
import { parse, ParseError } from '../js/parser.js';

function p(src) { return parse(tokenize(src)); }

runTests([
  ['parse atribuição simples', () => {
    const ast = p('x = 5');
    assertEqual(ast.body[0].type, 'Assign');
    assertEqual(ast.body[0].name, 'x');
    assertEqual(ast.body[0].value.type, 'Num');
    assertEqual(ast.body[0].value.value, 5);
  }],
  ['parse expressão binária +', () => {
    const ast = p('x = a + b');
    const v = ast.body[0].value;
    assertEqual(v.type, 'BinOp'); assertEqual(v.op, '+');
    assertEqual(v.left.type, 'Ident'); assertEqual(v.left.name, 'a');
  }],
  ['parse precedência * antes de +', () => {
    const ast = p('x = 2 + 3 * 4');
    const v = ast.body[0].value;
    // Should be BinOp(+, 2, BinOp(*, 3, 4))
    assertEqual(v.op, '+');
    assertEqual(v.right.op, '*');
  }],
  ['parse ** associa à direita', () => {
    const ast = p('x = 2 ** 3 ** 2');
    const v = ast.body[0].value;
    assertEqual(v.op, '**');
    assertEqual(v.right.op, '**'); // 2 ** (3 ** 2)
  }],
  ['parse if sem else', () => {
    const src = 'if x:\n    y = 1';
    const ast = p(src);
    assertEqual(ast.body[0].type, 'If');
    assertEqual(ast.body[0].else, null);
  }],
  ['parse if com else', () => {
    const src = 'if x:\n    y = 1\nelse:\n    y = 2';
    const ast = p(src);
    assertEqual(ast.body[0].type, 'If');
    assert(ast.body[0].else !== null, 'else ausente');
  }],
  ['parse if com elif', () => {
    const src = 'if x:\n    y = 1\nelif z:\n    y = 2';
    const ast = p(src);
    assertEqual(ast.body[0].elifs.length, 1);
    assertEqual(ast.body[0].elifs[0].cond.type, 'Ident');
  }],
  ['parse while', () => {
    const src = 'while x > 0:\n    x = x - 1';
    const ast = p(src);
    assertEqual(ast.body[0].type, 'While');
    assertEqual(ast.body[0].cond.op, '>');
  }],
  ['parse chamada print', () => {
    const ast = p('print(x)');
    assertEqual(ast.body[0].type, 'ExprStmt');
    assertEqual(ast.body[0].expr.type, 'Call');
    assertEqual(ast.body[0].expr.name, 'print');
  }],
  ['parse chamada input', () => {
    const ast = p('x = input()');
    assertEqual(ast.body[0].value.type, 'Call');
    assertEqual(ast.body[0].value.name, 'input');
  }],
  ['parse conversão int()', () => {
    const ast = p('x = int("42")');
    assertEqual(ast.body[0].value.name, 'int');
    assertEqual(ast.body[0].value.args[0].type, 'Str');
  }],
  ['parse operador not', () => {
    const ast = p('x = not y');
    assertEqual(ast.body[0].value.type, 'UnaryOp');
    assertEqual(ast.body[0].value.op, 'not');
  }],
  ['parse operadores and/or', () => {
    const ast = p('x = a and b or c');
    // a and b or c  →  (a and b) or c
    assertEqual(ast.body[0].value.op, 'or');
    assertEqual(ast.body[0].value.left.op, 'and');
  }],
  ['parse parênteses alteram precedência', () => {
    const ast = p('x = (2 + 3) * 4');
    assertEqual(ast.body[0].value.op, '*');
    assertEqual(ast.body[0].value.left.op, '+');
  }],
  ['parse literal True', () => {
    const ast = p('x = True');
    assertEqual(ast.body[0].value.type, 'Bool');
    assertEqual(ast.body[0].value.value, true);
  }],
  ['lança ParseError em sintaxe inválida', () => {
    let threw = false;
    try { p('if\n'); } catch(e) { threw = true; assert(e instanceof ParseError); }
    assert(threw, 'deveria lançar ParseError');
  }],
]);
</script>
</body></html>
```

- [ ] **Step 2: Open `http://localhost:8000/test/test-parser.html` — expect module-not-found errors**

- [ ] **Step 3: Create `js/parser.js`**

```js
// js/parser.js

export class ParseError extends Error {
  constructor(msg, line) {
    super(msg);
    this.name = 'ParseError';
    this.line = line;
  }
}

const BUILTINS = new Set(['print', 'input', 'int', 'float', 'str']);

export function parse(tokens) {
  let pos = 0;

  function peek()          { return tokens[pos]; }
  function advance()       { return tokens[pos++]; }
  function check(type, value) {
    const t = peek();
    return t.type === type && (value === undefined || t.value === value);
  }
  function expect(type, value) {
    if (!check(type, value)) {
      const t = peek();
      const got = t.value !== undefined ? `"${t.value}"` : t.type;
      const exp = value !== undefined ? `"${value}"` : type;
      throw new ParseError(`Esperado ${exp}, encontrado ${got}`, t.line);
    }
    return advance();
  }
  function match(type, value) {
    if (check(type, value)) { advance(); return true; }
    return false;
  }
  function skipNewlines() { while (check('NEWLINE')) advance(); }

  function parseProgram() {
    const body = [];
    skipNewlines();
    while (!check('EOF')) {
      body.push(parseStmt());
      skipNewlines();
    }
    return { type: 'Program', body };
  }

  function parseBlock() {
    const stmts = [];
    skipNewlines();
    while (!check('DEDENT') && !check('EOF')) {
      stmts.push(parseStmt());
      skipNewlines();
    }
    return { type: 'Block', stmts };
  }

  function parseStmt() {
    const t = peek();

    if (t.type === 'KW' && t.value === 'if')    return parseIf();
    if (t.type === 'KW' && t.value === 'while') return parseWhile();

    return parseAssignOrExpr();
  }

  function parseIf() {
    const line = peek().line;
    expect('KW', 'if');
    const cond = parseExpr();
    expect('COLON');
    expect('NEWLINE');
    expect('INDENT');
    const then = parseBlock();
    expect('DEDENT');

    const elifs = [];
    while (check('KW', 'elif')) {
      const elifLine = peek().line;
      advance();
      const elifCond = parseExpr();
      expect('COLON');
      expect('NEWLINE');
      expect('INDENT');
      const elifBody = parseBlock();
      expect('DEDENT');
      elifs.push({ cond: elifCond, body: elifBody, line: elifLine });
    }

    let elseBody = null, elseLine = null;
    if (check('KW', 'else')) {
      elseLine = peek().line;
      advance();
      expect('COLON');
      expect('NEWLINE');
      expect('INDENT');
      elseBody = parseBlock();
      expect('DEDENT');
    }

    return { type: 'If', cond, then, elifs, else: elseBody, elseLine, line };
  }

  function parseWhile() {
    const line = peek().line;
    expect('KW', 'while');
    const cond = parseExpr();
    expect('COLON');
    expect('NEWLINE');
    expect('INDENT');
    const body = parseBlock();
    expect('DEDENT');
    return { type: 'While', cond, body, line };
  }

  function parseAssignOrExpr() {
    const line = peek().line;
    // Look-ahead: IDENT followed by '='
    if (check('IDENT') && tokens[pos + 1] && tokens[pos + 1].type === 'OP' && tokens[pos + 1].value === '=') {
      const name = advance().value;
      advance(); // consume '='
      const value = parseExpr();
      match('NEWLINE');
      return { type: 'Assign', name, value, line };
    }
    const expr = parseExpr();
    match('NEWLINE');
    return { type: 'ExprStmt', expr, line };
  }

  function parseExpr()  { return parseOr(); }

  function parseOr() {
    let left = parseAnd();
    while (check('KW', 'or')) {
      const line = peek().line;
      advance();
      left = { type: 'BinOp', op: 'or', left, right: parseAnd(), line };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (check('KW', 'and')) {
      const line = peek().line;
      advance();
      left = { type: 'BinOp', op: 'and', left, right: parseNot(), line };
    }
    return left;
  }

  function parseNot() {
    if (check('KW', 'not')) {
      const line = peek().line;
      advance();
      return { type: 'UnaryOp', op: 'not', operand: parseNot(), line };
    }
    return parseCmp();
  }

  function parseCmp() {
    let left = parseAdd();
    const CMP_OPS = ['==', '!=', '<', '>', '<=', '>='];
    while (check('OP') && CMP_OPS.includes(peek().value)) {
      const { value: op, line } = advance();
      left = { type: 'BinOp', op, left, right: parseAdd(), line };
    }
    return left;
  }

  function parseAdd() {
    let left = parseMul();
    while (check('OP') && (peek().value === '+' || peek().value === '-')) {
      const { value: op, line } = advance();
      left = { type: 'BinOp', op, left, right: parseMul(), line };
    }
    return left;
  }

  function parseMul() {
    let left = parsePow();
    while (check('OP') && (peek().value === '*' || peek().value === '/')) {
      const { value: op, line } = advance();
      left = { type: 'BinOp', op, left, right: parsePow(), line };
    }
    return left;
  }

  function parsePow() {
    const base = parseUnary();
    if (check('OP', '**')) {
      const line = advance().line;
      return { type: 'BinOp', op: '**', left: base, right: parsePow(), line }; // right-assoc
    }
    return base;
  }

  function parseUnary() {
    if (check('OP', '-')) {
      const line = advance().line;
      return { type: 'UnaryOp', op: '-', operand: parseUnary(), line };
    }
    return parsePrimary();
  }

  function parsePrimary() {
    const t = peek();

    if (t.type === 'NUMBER') { advance(); return { type: 'Num', value: t.value, isFloat: t.isFloat, line: t.line }; }
    if (t.type === 'STRING') { advance(); return { type: 'Str', value: t.value, line: t.line }; }
    if (t.type === 'BOOL')   { advance(); return { type: 'Bool', value: t.value, line: t.line }; }

    if (t.type === 'LPAREN') {
      advance();
      const expr = parseExpr();
      expect('RPAREN');
      return expr;
    }

    if (t.type === 'IDENT') {
      const name = t.value;
      const line = t.line;
      advance();

      // Builtin call
      if (BUILTINS.has(name) && check('LPAREN')) {
        advance(); // consume '('
        const args = [];
        if (!check('RPAREN')) {
          args.push(parseExpr());
          while (match('COMMA')) {
            if (check('RPAREN')) break;
            args.push(parseExpr());
          }
        }
        expect('RPAREN');
        return { type: 'Call', name, args, line };
      }

      return { type: 'Ident', name, line };
    }

    throw new ParseError(`Expressão inválida: "${t.value !== undefined ? t.value : t.type}"`, t.line);
  }

  return parseProgram();
}
```

- [ ] **Step 4: Reload `http://localhost:8000/test/test-parser.html` — expect all ✓**

---

### Task 4: Executor

**Files:**
- Create: `js/executor.js`
- Create: `test/test-executor.html`

**Interfaces:**
- Consumes: `parse` from `js/parser.js`, `tokenize` from `js/lexer.js`
- Produces: `execute(ast, inputs: string[]): Step[]`
- Produces: `class RuntimeError extends Error { line: number }`
- Step shape:
  ```js
  {
    line: number,          // line executed (1-based)
    variables: Object,     // snapshot { name: value } — Linha always present
    changedVars: string[], // vars that changed in this step
    inputsConsumed: number,
    screenOutput: string,  // accumulated print() output
    explanation: string,
    error: boolean,
    errorMessage: string
  }
  ```
- Invariant: `Linha` always in `variables`. `Linha` excluded from infinite-loop state check.
- `input()` always returns `string` (even if the box contains a number).
- `print()` joins all args with space, appends `\n`.
- `str()` of a number that is an integer should show without decimal: `str(5)` → `"5"` not `"5.0"`.

- [ ] **Step 1: Write failing test `test/test-executor.html`**

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head><meta charset="UTF-8"><title>Executor Tests</title>
<style>body{font-family:monospace;padding:16px}.ok{color:green}.err{color:red}pre{white-space:pre-wrap}</style>
</head>
<body><pre id="output">Carregando...</pre>
<script type="module">
import { runTests, assertEqual, assert } from './runner.js';
import { tokenize } from '../js/lexer.js';
import { parse } from '../js/parser.js';
import { execute } from '../js/executor.js';

function run(src, inputs=[]) { return execute(parse(tokenize(src)), inputs); }

runTests([
  ['atribuição gera step com variável', () => {
    const steps = run('x = 5');
    assert(steps.length > 0, 'sem steps');
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, 5);
    assert(last.changedVars.includes('x'), 'x não em changedVars');
  }],
  ['Linha sempre presente', () => {
    const steps = run('x = 1');
    assert('Linha' in steps[0].variables, 'Linha ausente');
    assertEqual(steps[0].variables.Linha, 1);
  }],
  ['print gera step e atualiza screenOutput', () => {
    const steps = run('print("ola")');
    const printStep = steps.find(s => s.screenOutput.includes('ola'));
    assert(printStep, 'step de print não encontrado');
  }],
  ['input consome do array', () => {
    const steps = run('x = input()', ['42']);
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, '42'); // always string
    assertEqual(last.inputsConsumed, 1);
  }],
  ['int() converte string para inteiro', () => {
    const steps = run('x = int("5")', []);
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, 5);
  }],
  ['float() converte string para float', () => {
    const steps = run('x = float("3.14")', []);
    const last = steps[steps.length - 1];
    assert(Math.abs(last.variables.x - 3.14) < 0.001, 'float incorreto');
  }],
  ['str() de inteiro sem ponto decimal', () => {
    const steps = run('x = str(5)');
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, '5');
  }],
  ['if verdadeiro executa then', () => {
    const steps = run('x = 1\nif x > 0:\n    y = 2');
    const last = steps[steps.length - 1];
    assertEqual(last.variables.y, 2);
  }],
  ['if falso não executa then', () => {
    const steps = run('x = 0\nif x > 0:\n    y = 2');
    const last = steps[steps.length - 1];
    assert(!('y' in last.variables), 'y não deveria existir');
  }],
  ['if falso executa else', () => {
    const steps = run('x = 0\nif x > 0:\n    y = 1\nelse:\n    y = 2');
    const last = steps[steps.length - 1];
    assertEqual(last.variables.y, 2);
  }],
  ['while executa até condição falsa', () => {
    const steps = run('x = 3\nwhile x > 0:\n    x = x - 1');
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, 0);
  }],
  ['divisão por zero gera step de erro', () => {
    const steps = run('x = 1 / 0');
    const err = steps.find(s => s.error);
    assert(err, 'step de erro não encontrado');
    assert(err.errorMessage.includes('zero'), 'mensagem incorreta');
  }],
  ['loop infinito detectado', () => {
    const steps = run('x = 1\nwhile x > 0:\n    y = 2');
    const err = steps.find(s => s.error);
    assert(err, 'step de erro não encontrado');
    assert(err.errorMessage.includes('Loop infinito'), 'mensagem incorreta');
  }],
  ['print com múltiplos args usa espaço', () => {
    const steps = run('print("a", "b", "c")');
    const printStep = steps.find(s => s.screenOutput.includes('a b c'));
    assert(printStep, 'saída incorreta');
  }],
  ['operador ** direita-associativo', () => {
    const steps = run('x = 2 ** 3 ** 2'); // 2**(3**2) = 2**9 = 512
    const last = steps[steps.length - 1];
    assertEqual(last.variables.x, 512);
  }],
  ['variável não definida gera erro', () => {
    const steps = run('x = y + 1');
    const err = steps.find(s => s.error);
    assert(err, 'step de erro não encontrado');
  }],
]);
</script>
</body></html>
```

- [ ] **Step 2: Open `http://localhost:8000/test/test-executor.html` — expect module-not-found**

- [ ] **Step 3: Create `js/executor.js`**

```js
// js/executor.js

export class RuntimeError extends Error {
  constructor(msg, line) {
    super(msg);
    this.name = 'RuntimeError';
    this.line = line;
  }
}

export function execute(ast, inputs) {
  const steps = [];
  const vars = {};   // { name: value }
  let inputIdx = 0;
  let screen = '';
  let stopped = false;

  function snap() { return JSON.parse(JSON.stringify(vars)); }

  function stateKey() {
    // Exclude Linha from infinite-loop detection
    const copy = snap();
    delete copy.Linha;
    return JSON.stringify(copy);
  }

  function addStep(line, changedVars, explanation, errorMsg = null) {
    vars.Linha = line;
    steps.push({
      line,
      variables: snap(),
      changedVars: Array.from(new Set(['Linha', ...changedVars])),
      inputsConsumed: inputIdx,
      screenOutput: screen,
      explanation,
      error: errorMsg !== null,
      errorMessage: errorMsg || ''
    });
    if (errorMsg) stopped = true;
  }

  // Display value for explanation text (strings get quotes)
  function fmt(v) {
    if (typeof v === 'string') return `"${v}"`;
    if (v === null) return 'None';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    return String(v);
  }

  // Value for print() output (strings without quotes)
  function printFmt(v) {
    if (v === null) return 'None';
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    return String(v);
  }

  // str() conversion: ints shown without decimal
  function toStr(v) {
    if (typeof v === 'number' && Number.isInteger(v)) return String(Math.trunc(v));
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (v === null) return 'None';
    return String(v);
  }

  function evalExpr(node, stmtLine) {
    if (stopped) return null;
    const ln = node.line || stmtLine;

    switch (node.type) {
      case 'Num':   return node.value;
      case 'Str':   return node.value;
      case 'Bool':  return node.value;

      case 'Ident': {
        if (!(node.name in vars)) throw new RuntimeError(`Variável '${node.name}' não foi definida`, ln);
        return vars[node.name];
      }

      case 'UnaryOp': {
        const v = evalExpr(node.operand, stmtLine);
        if (node.op === '-') {
          if (typeof v !== 'number') throw new RuntimeError(`Operador '-' requer número, recebeu ${typeof v}`, ln);
          return -v;
        }
        if (node.op === 'not') return !v;
        break;
      }

      case 'BinOp': {
        if (node.op === 'and') {
          const l = evalExpr(node.left, stmtLine);
          return l ? evalExpr(node.right, stmtLine) : l;
        }
        if (node.op === 'or') {
          const l = evalExpr(node.left, stmtLine);
          return l ? l : evalExpr(node.right, stmtLine);
        }
        const l = evalExpr(node.left, stmtLine);
        const r = evalExpr(node.right, stmtLine);
        switch (node.op) {
          case '+': {
            if (typeof l === 'number' && typeof r === 'number') return l + r;
            if (typeof l === 'string' && typeof r === 'string') return l + r;
            throw new RuntimeError(`Operador '+' não suportado entre ${typeof l} e ${typeof r}`, ln);
          }
          case '-': return l - r;
          case '*': return l * r;
          case '/': {
            if (r === 0) throw new RuntimeError('Divisão por zero', ln);
            return l / r;
          }
          case '**': return Math.pow(l, r);
          case '==': return l === r;
          case '!=': return l !== r;
          case '<':  return l < r;
          case '>':  return l > r;
          case '<=': return l <= r;
          case '>=': return l >= r;
        }
        break;
      }

      case 'Call': {
        const args = node.args.map(a => evalExpr(a, stmtLine));
        if (stopped) return null;
        switch (node.name) {
          case 'print': {
            const out = args.map(printFmt).join(' ');
            screen += out + '\n';
            addStep(ln, [], `Linha ${ln}: print exibe: ${out}`);
            return null;
          }
          case 'input': {
            if (inputIdx >= inputs.length) throw new RuntimeError('Faltam valores no teclado.', ln);
            const val = inputs[inputIdx++];
            addStep(ln, [], `Linha ${ln}: input lê o valor ${fmt(val)} do teclado`);
            return val;
          }
          case 'int': {
            const n = parseInt(String(args[0]), 10);
            if (isNaN(n)) throw new RuntimeError(`int() não consegue converter ${fmt(args[0])} para inteiro`, ln);
            return n;
          }
          case 'float': {
            const f = parseFloat(String(args[0]));
            if (isNaN(f)) throw new RuntimeError(`float() não consegue converter ${fmt(args[0])} para decimal`, ln);
            return f;
          }
          case 'str': return toStr(args[0]);
        }
        break;
      }
    }
    return null;
  }

  function execBlock(block) {
    for (const stmt of block.stmts) {
      if (stopped) return;
      execStmt(stmt);
    }
  }

  function execStmt(stmt) {
    if (stopped) return;

    switch (stmt.type) {
      case 'Assign': {
        let val;
        try { val = evalExpr(stmt.value, stmt.line); }
        catch(e) { addStep(stmt.line, [], e.message, e.message); return; }
        if (stopped) return;

        const prevVal = JSON.stringify(vars[stmt.name]);
        vars[stmt.name] = val;
        const changed = JSON.stringify(val) !== prevVal ? [stmt.name] : [];
        addStep(stmt.line, changed, `Linha ${stmt.line}: ${stmt.name} recebe ${fmt(val)}`);
        break;
      }

      case 'ExprStmt': {
        try { evalExpr(stmt.expr, stmt.line); }
        catch(e) { addStep(stmt.line, [], e.message, e.message); }
        break;
      }

      case 'If': {
        let condVal;
        try { condVal = evalExpr(stmt.cond, stmt.line); }
        catch(e) { addStep(stmt.line, [], e.message, e.message); return; }

        if (condVal) {
          addStep(stmt.line, [], `Linha ${stmt.line}: condição if é verdadeira, entra no bloco`);
          execBlock(stmt.then);
        } else {
          let entered = false;
          for (const elif of stmt.elifs) {
            if (stopped) return;
            let elifVal;
            try { elifVal = evalExpr(elif.cond, elif.line); }
            catch(e) { addStep(elif.line, [], e.message, e.message); return; }
            if (elifVal) {
              addStep(elif.line, [], `Linha ${elif.line}: condição elif é verdadeira, entra no bloco`);
              execBlock(elif.body);
              entered = true;
              break;
            } else {
              addStep(elif.line, [], `Linha ${elif.line}: condição elif é falsa`);
            }
          }
          if (!entered) {
            if (stmt.else) {
              const el = stmt.elseLine || stmt.line;
              addStep(el, [], `Linha ${el}: condição if é falsa, entra no else`);
              execBlock(stmt.else);
            } else {
              addStep(stmt.line, [], `Linha ${stmt.line}: condição if é falsa, nenhum bloco executado`);
            }
          }
        }
        break;
      }

      case 'While': {
        while (true) {
          if (stopped) return;
          const stateBefore = stateKey();
          const inputsBefore = inputIdx;

          let condVal;
          try { condVal = evalExpr(stmt.cond, stmt.line); }
          catch(e) { addStep(stmt.line, [], e.message, e.message); return; }

          if (!condVal) {
            addStep(stmt.line, [], `Linha ${stmt.line}: condição while é falsa, sai do laço`);
            break;
          }

          addStep(stmt.line, [], `Linha ${stmt.line}: condição while é verdadeira, entra no laço`);
          execBlock(stmt.body);
          if (stopped) return;

          const stateAfter = stateKey();
          if (stateAfter === stateBefore && inputIdx === inputsBefore) {
            addStep(stmt.line, [], '', 'Erro: Loop infinito.');
            return;
          }
        }
        break;
      }
    }
  }

  vars.Linha = 0;
  // ast is Program with body array
  const programBlock = { type: 'Block', stmts: ast.body };
  execBlock(programBlock);

  return steps;
}
```

- [ ] **Step 4: Reload `http://localhost:8000/test/test-executor.html` — expect all ✓**

---

### Task 5: Editor Component

**Files:**
- Create: `js/editor.js`

**Interfaces:**
- Consumes: CodeMirror 6 via importmap (`@codemirror/state`, `@codemirror/view`, `@codemirror/lang-python`)
- Consumes: `tokenize` + `LexError` from `js/lexer.js`; `parse` + `ParseError` from `js/parser.js`
- Produces: `class Editor` with methods:
  - `constructor(parentEl: HTMLElement)` — mounts CodeMirror into parentEl
  - `getCode(): string`
  - `setCode(src: string)`
  - `setReadOnly(flag: boolean)`
  - `setErrorLines(lines: number[])` — highlights lines with `.cm-error-line` bg
  - `highlightExecLine(line: number)` — highlights current execution line with `.cm-exec-line` bg
  - `clearExecHighlight()`
  - `onUpdate(cb: (code: string, hasErrors: boolean) => void)` — called on each edit (debounced 300ms)

- [ ] **Step 1: Create `js/editor.js`**

```js
// js/editor.js
import { EditorState, StateField, StateEffect, Compartment } from '@codemirror/state';
import { EditorView, lineNumbers, Decoration } from '@codemirror/view';
import { python } from '@codemirror/lang-python';
import { tokenize, LexError } from './lexer.js';
import { parse, ParseError } from './parser.js';

// Effects to update decoration sets
const setErrorDeco = StateEffect.define();
const setExecDeco  = StateEffect.define();

function makeLineField(effect) {
  return StateField.define({
    create: () => Decoration.none,
    update(deco, tr) {
      for (const e of tr.effects) if (e.is(effect)) return e.value;
      return deco.map(tr.changes);
    },
    provide: f => EditorView.decorations.from(f),
  });
}

const errorLineField = makeLineField(setErrorDeco);
const execLineField  = makeLineField(setExecDeco);

const readonlyComp = new Compartment();

function lineDecoration(view, lineNumbers, cls) {
  if (!lineNumbers.length) return Decoration.none;
  const doc = view.state.doc;
  const ranges = lineNumbers
    .filter(n => n >= 1 && n <= doc.lines)
    .map(n => Decoration.line({ class: cls }).range(doc.line(n).from));
  ranges.sort((a, b) => a.from - b.from);
  return Decoration.set(ranges);
}

function debounce(fn, ms) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), ms); };
}

function validateCode(code) {
  try {
    const tokens = tokenize(code);
    parse(tokens);
    return [];
  } catch(e) {
    if (e instanceof LexError || e instanceof ParseError) return [e.line];
    return [];
  }
}

export class Editor {
  #view;
  #errorLines = [];
  #updateCb = null;

  constructor(parentEl) {
    const self = this;
    const debouncedValidate = debounce((code) => {
      const errLines = validateCode(code);
      self.#errorLines = errLines;
      self.setErrorLines(errLines);
      if (self.#updateCb) self.#updateCb(code, errLines.length > 0);
    }, 300);

    const updateListener = EditorView.updateListener.of(update => {
      if (update.docChanged) debouncedValidate(update.state.doc.toString());
    });

    this.#view = new EditorView({
      state: EditorState.create({
        doc: '',
        extensions: [
          lineNumbers(),
          python(),
          errorLineField,
          execLineField,
          readonlyComp.of(EditorState.readOnly.of(false)),
          updateListener,
          EditorView.theme({
            '&': { height: '100%', fontSize: '13px' },
            '.cm-scroller': { overflow: 'auto', height: '100%', fontFamily: 'monospace' },
          }),
        ],
      }),
      parent: parentEl,
    });
  }

  getCode() { return this.#view.state.doc.toString(); }

  setCode(src) {
    this.#view.dispatch({
      changes: { from: 0, to: this.#view.state.doc.length, insert: src },
    });
  }

  setReadOnly(flag) {
    this.#view.dispatch({
      effects: readonlyComp.reconfigure(EditorState.readOnly.of(flag)),
    });
  }

  setErrorLines(lines) {
    this.#view.dispatch({
      effects: setErrorDeco.of(lineDecoration(this.#view, lines, 'cm-error-line')),
    });
  }

  highlightExecLine(line) {
    this.#view.dispatch({
      effects: setExecDeco.of(lineDecoration(this.#view, [line], 'cm-exec-line')),
    });
    // Scroll line into view
    const pos = this.#view.state.doc.line(Math.min(line, this.#view.state.doc.lines)).from;
    this.#view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
  }

  clearExecHighlight() {
    this.#view.dispatch({ effects: setExecDeco.of(Decoration.none) });
  }

  onUpdate(cb) { this.#updateCb = cb; }

  hasErrors() { return this.#errorLines.length > 0; }
}
```

- [ ] **Step 2: Manual test — verify editor mounts**

Open `http://localhost:8000`, type Python code in editor area.
Expected: syntax highlighting, line numbers visible, error lines turn red after 300ms.

---

### Task 6: Teclado Component

**Files:**
- Create: `js/teclado.js`

**Interfaces:**
- Produces: `class Teclado` with methods:
  - `constructor(listEl: HTMLElement)` — manages the list container
  - `addItem()` — adds an empty input row (edit mode)
  - `getValues(): string[]` — returns array of input values (order = consumption order)
  - `renderExecMode(values: string[], consumedUpTo: number, currentIdx: number|null)` — renders read-only list in exec mode
  - `clearExecMode()` — restores edit mode markup

- [ ] **Step 1: Create `js/teclado.js`**

```js
// js/teclado.js

export class Teclado {
  #listEl;
  #items = []; // array of { input: HTMLInputElement, wrapper: HTMLElement }

  constructor(listEl) {
    this.#listEl = listEl;
  }

  addItem() {
    const wrapper = document.createElement('div');
    wrapper.className = 'teclado-item';

    const input = document.createElement('input');
    input.type = 'text';
    input.placeholder = 'valor';

    const btnRemove = document.createElement('button');
    btnRemove.className = 'btn-remove';
    btnRemove.textContent = '×';
    btnRemove.addEventListener('click', () => {
      this.#items = this.#items.filter(item => item.wrapper !== wrapper);
      wrapper.remove();
    });

    wrapper.appendChild(input);
    wrapper.appendChild(btnRemove);
    this.#listEl.appendChild(wrapper);
    this.#items.push({ input, wrapper });
    input.focus();
  }

  getValues() {
    return this.#items.map(item => item.input.value);
  }

  // execTecladoEl: the exec-mode teclado list element
  renderExecMode(execListEl, values, consumedUpTo, currentIdx) {
    execListEl.innerHTML = '';
    values.forEach((val, i) => {
      const div = document.createElement('div');
      div.className = 'exec-teclado-item';
      div.textContent = val;
      if (i < consumedUpTo) div.classList.add('consumed');
      if (i === currentIdx) div.classList.add('current');
      execListEl.appendChild(div);
    });
  }
}
```

- [ ] **Step 2: Manual test**

Open `http://localhost:8000`, click "+ Adicionar entrada" multiple times.
Expected: input rows appear, "×" button removes them.

---

### Task 7: Memória Component

**Files:**
- Create: `js/memoria.js`

**Interfaces:**
- Consumes: `steps` array from executor
- Produces: `class Memoria` with methods:
  - `constructor(variavelEl: HTMLElement, telaEl: HTMLElement)`
  - `render(steps: Step[], currentIdx: number)` — renders variable columns and tela at step N
- Logic:
  - Variable column order: `Linha` first, then all others in first-appearance order across steps 0..N
  - For each variable, show history of distinct values up to step N (only when value actually changes)
  - Most recent value: no strikethrough; earlier: strikethrough + gray
  - If current step's `changedVars` includes the variable: most recent value gets yellow bg
  - `Linha` value displayed as number; string values shown as `"value"` with quotes
  - Boolean displayed as `True` / `False`
  - `null` displayed as `None`

- [ ] **Step 1: Create `js/memoria.js`**

```js
// js/memoria.js

export class Memoria {
  #varEl;
  #telaEl;

  constructor(varEl, telaEl) {
    this.#varEl = varEl;
    this.#telaEl = telaEl;
  }

  render(steps, idx) {
    this.#renderVars(steps, idx);
    this.#renderTela(steps, idx);
  }

  #renderVars(steps, idx) {
    const el = this.#varEl;
    el.innerHTML = '';
    if (steps.length === 0 || idx < 0) return;

    const currentStep = steps[idx];
    const changedNow = new Set(currentStep.changedVars);

    // Collect all variable names in order of first appearance up to idx
    const seen = new Set();
    const orderedNames = [];
    // Linha always first
    seen.add('Linha');
    orderedNames.push('Linha');
    for (let si = 0; si <= idx; si++) {
      for (const name of steps[si].changedVars) {
        if (!seen.has(name)) { seen.add(name); orderedNames.push(name); }
      }
    }

    for (const name of orderedNames) {
      // Build history: list of distinct values for this var up to idx
      const history = [];
      let prevVal = undefined;
      for (let si = 0; si <= idx; si++) {
        const v = steps[si].variables[name];
        if (v === undefined) continue;
        const vs = JSON.stringify(v);
        if (history.length === 0 || JSON.stringify(history[history.length - 1].value) !== vs) {
          history.push({ value: v, si });
        }
      }
      if (history.length === 0) continue;

      const col = document.createElement('div');
      col.className = 'var-column';

      const header = document.createElement('div');
      header.className = 'var-column-header';
      header.textContent = name;
      col.appendChild(header);

      history.forEach((entry, hi) => {
        const isLast = hi === history.length - 1;
        const div = document.createElement('div');
        div.className = 'var-value';
        div.textContent = this.#displayVal(entry.value);
        if (!isLast) {
          div.classList.add('past');
        } else if (changedNow.has(name)) {
          div.classList.add('current-changed');
        }
        col.appendChild(div);
      });

      el.appendChild(col);
    }
  }

  #renderTela(steps, idx) {
    if (idx < 0 || steps.length === 0) { this.#telaEl.textContent = ''; return; }
    this.#telaEl.textContent = steps[idx].screenOutput;
    this.#telaEl.scrollTop = this.#telaEl.scrollHeight;
  }

  #displayVal(v) {
    if (typeof v === 'string') return `"${v}"`;
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (v === null) return 'None';
    return String(v);
  }
}
```

- [ ] **Step 2: Manual test (after main.js is wired) — verify variable columns render correctly**

---

### Task 8: Controls Component

**Files:**
- Create: `js/controls.js`

**Interfaces:**
- Produces: `class Controls` with methods:
  - `constructor(sliderEl, prevBtn, nextBtn, explicacaoEl)`
  - `setSteps(steps: Step[])` — configures slider max and resets to 0
  - `onStep(cb: (idx: number) => void)` — callback fired on each step change
  - `getCurrentIdx(): number`
  - `setIdx(n: number)` — programmatically set slider position

- [ ] **Step 1: Create `js/controls.js`**

```js
// js/controls.js

export class Controls {
  #slider;
  #prevBtn;
  #nextBtn;
  #explicacaoEl;
  #stepCb = null;
  #steps = [];

  constructor(sliderEl, prevBtn, nextBtn, explicacaoEl) {
    this.#slider = sliderEl;
    this.#prevBtn = prevBtn;
    this.#nextBtn = nextBtn;
    this.#explicacaoEl = explicacaoEl;

    sliderEl.addEventListener('input', () => this.#fire(parseInt(sliderEl.value, 10)));
    prevBtn.addEventListener('click', () => {
      const v = Math.max(0, parseInt(this.#slider.value, 10) - 1);
      this.setIdx(v);
    });
    nextBtn.addEventListener('click', () => {
      const v = Math.min(this.#steps.length - 1, parseInt(this.#slider.value, 10) + 1);
      this.setIdx(v);
    });
  }

  setSteps(steps) {
    this.#steps = steps;
    this.#slider.min = 0;
    this.#slider.max = Math.max(0, steps.length - 1);
    this.#slider.value = 0;
    this.#updateExplicacao(0);
  }

  onStep(cb) { this.#stepCb = cb; }

  getCurrentIdx() { return parseInt(this.#slider.value, 10); }

  setIdx(n) {
    this.#slider.value = n;
    this.#fire(n);
  }

  #fire(idx) {
    this.#updateExplicacao(idx);
    if (this.#stepCb) this.#stepCb(idx);
  }

  #updateExplicacao(idx) {
    if (this.#steps.length === 0) { this.#explicacaoEl.textContent = ''; return; }
    const step = this.#steps[idx];
    const total = this.#steps.length;
    const prefix = `Passo ${idx + 1} de ${total}: `;
    if (step.error) {
      this.#explicacaoEl.textContent = prefix + step.errorMessage;
      this.#explicacaoEl.style.color = '#dc2626';
    } else {
      this.#explicacaoEl.textContent = prefix + step.explanation;
      this.#explicacaoEl.style.color = '';
    }
  }
}
```

---

### Task 9: Main Bootstrap

**Files:**
- Create: `js/main.js`

**Interfaces:**
- Consumes: `Editor` from `./editor.js`
- Consumes: `Teclado` from `./teclado.js`
- Consumes: `Memoria` from `./memoria.js`
- Consumes: `Controls` from `./controls.js`
- Consumes: `tokenize` from `./lexer.js`; `parse` from `./parser.js`; `execute` from `./executor.js`
- Wires: all components together; manages edit ↔ execution mode toggle

- [ ] **Step 1: Create `js/main.js`**

```js
// js/main.js
import { Editor }   from './editor.js';
import { Teclado }  from './teclado.js';
import { Memoria }  from './memoria.js';
import { Controls } from './controls.js';
import { tokenize, LexError } from './lexer.js';
import { parse, ParseError }  from './parser.js';
import { execute } from './executor.js';

// DOM refs
const modoEdicao    = document.getElementById('modo-edicao');
const modoExecucao  = document.getElementById('modo-execucao');
const controlesExec = document.getElementById('controles-execucao');
const bannerError   = document.getElementById('banner-error');
const btnExecutar   = document.getElementById('btn-executar');
const btnEditar     = document.getElementById('btn-editar');
const btnAddEntrada = document.getElementById('btn-add-entrada');

// Editor (edit mode)
const editor = new Editor(document.getElementById('editor-container'));

// Exec-mode editor (read-only clone — same CodeMirror instance, re-mounted)
// We use a second Editor instance in exec mode for simplicity
let execEditor = null;

// Teclado
const teclado = new Teclado(document.getElementById('teclado-lista'));

// Memória
const memoria = new Memoria(
  document.getElementById('memoria-variaveis'),
  document.getElementById('tela-output')
);

// Controls
const controls = new Controls(
  document.getElementById('slider-steps'),
  document.getElementById('btn-prev'),
  document.getElementById('btn-next'),
  document.getElementById('explicacao-texto')
);

// State
let currentSteps = [];
let currentInputValues = [];

// ── Edit mode wiring ──────────────────────────────────

editor.onUpdate((code, hasErrors) => {
  btnExecutar.disabled = hasErrors;
});

btnAddEntrada.addEventListener('click', () => teclado.addItem());

// ── Execute ───────────────────────────────────────────

btnExecutar.addEventListener('click', () => {
  if (editor.hasErrors()) return;

  const code = editor.getCode().trim();
  if (!code) return;

  const inputs = teclado.getValues();

  // Pre-check: count how many input() calls exist
  // Run the executor to detect "Faltam valores no teclado."
  let ast;
  try {
    ast = parse(tokenize(code));
  } catch(e) {
    showBanner(e.message);
    return;
  }

  const steps = execute(ast, inputs);

  // Check if first error step is "Faltam valores no teclado."
  const missingInput = steps.find(s => s.error && s.errorMessage === 'Faltam valores no teclado.');
  if (missingInput) {
    showBanner('Faltam valores no teclado.');
    return;
  }

  currentSteps = steps;
  currentInputValues = inputs;

  enterExecMode(code);
});

function enterExecMode(code) {
  hideBanner();

  // Switch DOM layout
  modoEdicao.classList.add('hidden');
  modoExecucao.classList.remove('hidden');
  controlesExec.classList.remove('hidden');
  btnExecutar.classList.add('hidden');
  btnEditar.classList.remove('hidden');

  // Mount read-only editor in exec container
  const execEditorEl = document.getElementById('exec-editor-container');
  execEditorEl.innerHTML = '';
  execEditor = new Editor(execEditorEl);
  execEditor.setCode(code);
  execEditor.setReadOnly(true);

  // Set up controls
  controls.setSteps(currentSteps);
  controls.onStep(idx => renderStep(idx));

  // Render step 0
  renderStep(0);
}

function renderStep(idx) {
  if (currentSteps.length === 0) return;
  const step = currentSteps[idx];

  // Highlight current line in exec editor
  if (execEditor && step.line >= 1) {
    execEditor.highlightExecLine(step.line);
  }

  // Highlight error lines if step has error
  if (execEditor && step.error) {
    execEditor.setErrorLines([step.line]);
  } else if (execEditor) {
    execEditor.setErrorLines([]);
  }

  // Render teclado
  const execTecladoLista = document.getElementById('exec-teclado-lista');
  // Find the NEXT input that will be consumed (for current step highlight)
  const nextInputIdx = step.inputsConsumed < currentInputValues.length ? step.inputsConsumed : null;
  teclado.renderExecMode(
    execTecladoLista,
    currentInputValues,
    step.inputsConsumed,
    null // highlight isn't strictly needed per consumed count
  );

  // Render memoria
  memoria.render(currentSteps, idx);
}

// ── Edit mode return ──────────────────────────────────

btnEditar.addEventListener('click', () => {
  modoEdicao.classList.remove('hidden');
  modoExecucao.classList.add('hidden');
  controlesExec.classList.add('hidden');
  btnExecutar.classList.remove('hidden');
  btnEditar.classList.add('hidden');

  // Destroy exec editor
  const execEditorEl = document.getElementById('exec-editor-container');
  execEditorEl.innerHTML = '';
  execEditor = null;

  currentSteps = [];
});

// ── Banner helpers ────────────────────────────────────

function showBanner(msg) {
  bannerError.textContent = msg;
  bannerError.classList.remove('hidden');
}
function hideBanner() {
  bannerError.classList.add('hidden');
  bannerError.textContent = '';
}
```

- [ ] **Step 2: Full manual test — edit mode**

Open `http://localhost:8000`.
Type code:
```python
x = int(input())
while x > 0:
    print(x)
    x = x - 1
```
Add 1 entry in Teclado: `3`.
Expected: "Executar" button enabled. No red lines.

- [ ] **Step 3: Full manual test — execution mode**

Click "Executar".
Expected:
- Layout switches to 3-column: editor (left, read-only), Teclado (middle, read-only list), Memória (right)
- Step 0 shows first line highlighted yellow
- Explicação box shows "Passo 1 de N: ..."
- Slider appears at bottom

- [ ] **Step 4: Test slider navigation**

Click ▶ repeatedly.
Expected:
- Highlighted line moves through execution
- Memória columns grow: `Linha` first, then `x`
- Past values get strikethrough
- Changed values get yellow background
- Tela shows `3`, `2`, `1` after print steps
- At end, `x = 0`

- [ ] **Step 5: Test "Editar" return**

Click "Editar". Expected: returns to edit mode, editor is editable again.

- [ ] **Step 6: Test missing input banner**

Remove entries from Teclado. Click "Executar".
Expected: banner "Faltam valores no teclado." appears, does NOT enter execution mode.

- [ ] **Step 7: Test loop infinite detection**

Enter code:
```python
x = 1
while x > 0:
    y = 2
```
No inputs needed. Click "Executar", advance to last step.
Expected: line with `while` turns red, explicação shows "Erro: Loop infinito."

---

## Self-Review Checklist

After implementing all tasks, verify:

- [ ] All lexer tests pass (`/test/test-lexer.html`)
- [ ] All parser tests pass (`/test/test-parser.html`)
- [ ] All executor tests pass (`/test/test-executor.html`)
- [ ] Syntax error highlights red lines in editor (test with `x = `)
- [ ] `"""` multiline comments are skipped in execution
- [ ] `str(5)` displays `5` not `5.0` in memory
- [ ] `2 ** 3 ** 2` evaluates to `512` (right-associative)
- [ ] String concatenation: `"a" + "b"` works; `1 + "a"` gives runtime error
- [ ] `Linha` column always first; always updates every step
- [ ] Boolean values show as `True`/`False` (not `true`/`false`)
- [ ] Strings show with double quotes in memory panel
- [ ] Slider ◀ ▶ keyboard arrows work (slider is a native `<input type=range>`)
- [ ] "Editar" clears exec state completely
