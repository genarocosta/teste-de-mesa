// js/parser.js
import { tokenize } from './lexer.js';

export class ParseError extends Error {
  constructor(msg, line) {
    super(msg);
    this.name = 'ParseError';
    this.line = line;
  }
}

const BUILTINS = new Set(['print', 'input', 'int', 'float', 'str']);

// Rewrite line numbers of a sub-parsed AST (f-string exprs restart at line 1)
function fixLines(node, line) {
  if (!node || typeof node !== 'object') return;
  if (Array.isArray(node)) { node.forEach(n => fixLines(n, line)); return; }
  if ('line' in node) node.line = line;
  for (const v of Object.values(node)) fixLines(v, line);
}

function createParser(tokens) {
  let pos = 0;

  function peek()    { return tokens[pos] || { type: 'EOF' }; }
  function advance() { return tokens[pos++]; }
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

  function expectEndOfStmt() {
    if (match('NEWLINE') || check('EOF') || check('DEDENT')) return;
    const t = peek();
    const shown = t.value !== undefined ? t.value : t.type;
    throw new ParseError(`Conteúdo inesperado após o comando: "${shown}"`, t.line);
  }

  function parseAssignOrExpr() {
    const line = peek().line;
    if (check('IDENT') && tokens[pos + 1] && tokens[pos + 1].type === 'OP' && tokens[pos + 1].value === '=') {
      const name = advance().value;
      advance(); // consume '='
      const value = parseExpr();
      expectEndOfStmt();
      return { type: 'Assign', name, value, line };
    }
    const expr = parseExpr();
    expectEndOfStmt();
    return { type: 'ExprStmt', expr, line };
  }

  function parseExpr() { return parseOr(); }

  function parseOr() {
    let left = parseAnd();
    while (check('KW', 'or')) {
      const line = peek().line; advance();
      left = { type: 'BinOp', op: 'or', left, right: parseAnd(), line };
    }
    return left;
  }

  function parseAnd() {
    let left = parseNot();
    while (check('KW', 'and')) {
      const line = peek().line; advance();
      left = { type: 'BinOp', op: 'and', left, right: parseNot(), line };
    }
    return left;
  }

  function parseNot() {
    if (check('KW', 'not')) {
      const line = peek().line; advance();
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
    while (check('OP') && (peek().value === '*' || peek().value === '/' || peek().value === '//' || peek().value === '%')) {
      const { value: op, line } = advance();
      left = { type: 'BinOp', op, left, right: parsePow(), line };
    }
    return left;
  }

  function parsePow() {
    const base = parseUnary();
    if (check('OP', '**')) {
      const line = advance().line;
      return { type: 'BinOp', op: '**', left: base, right: parsePow(), line };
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

    if (t.type === 'NUMBER') { advance(); return { type: 'Num',  value: t.value, isFloat: t.isFloat, line: t.line }; }
    if (t.type === 'STRING') { advance(); return { type: 'Str',  value: t.value, line: t.line }; }
    if (t.type === 'BOOL')   { advance(); return { type: 'Bool', value: t.value, line: t.line }; }

    // F-string: parse each expression part with a sub-parser
    if (t.type === 'FSTRING') {
      advance();
      const parts = t.parts.map(p => {
        if (p.kind === 'lit') return { kind: 'lit', value: p.value };
        // Sub-parse restarts line counting at 1 — re-attribute errors to the f-string's line
        try {
          const subToks = tokenize(p.src.trim());
          const ast = createParser(subToks).parseExpr();
          fixLines(ast, t.line);
          return { kind: 'expr', ast, spec: p.spec || null };
        } catch (e) {
          throw new ParseError(`F-string: ${e.message}`, t.line);
        }
      });
      return { type: 'FString', parts, line: t.line };
    }

    // Parenthesised expression or tuple
    if (t.type === 'LPAREN') {
      const line = t.line;
      advance();
      if (check('RPAREN')) { advance(); return { type: 'Tuple', items: [], line }; }
      const first = parseExpr();
      if (check('COMMA')) {
        const items = [first];
        while (match('COMMA')) {
          if (check('RPAREN')) break;
          items.push(parseExpr());
        }
        expect('RPAREN');
        return { type: 'Tuple', items, line };
      }
      expect('RPAREN');
      return first;
    }

    if (t.type === 'IDENT') {
      const name = t.value;
      const line = t.line;
      advance();

      if (BUILTINS.has(name) && check('LPAREN')) {
        advance();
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

  return { parseProgram, parseExpr };
}

export function parse(tokens) {
  return createParser(tokens).parseProgram();
}
