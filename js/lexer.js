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

      // Identifier, keyword, True, False, f-string
      if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
        let s = '';
        while (pos < raw.length && ((raw[pos] >= 'a' && raw[pos] <= 'z') || (raw[pos] >= 'A' && raw[pos] <= 'Z') || (raw[pos] >= '0' && raw[pos] <= '9') || raw[pos] === '_')) {
          s += raw[pos++];
        }

        // F-string: f"..." or f'...'
        if ((s === 'f' || s === 'F') && pos < raw.length && (raw[pos] === '"' || raw[pos] === "'")) {
          const quote = raw[pos++];
          const parts = [];
          let lit = '';
          while (pos < raw.length && raw[pos] !== quote) {
            if (raw[pos] === '{') {
              if (raw[pos + 1] === '{') { lit += '{'; pos += 2; continue; }
              if (lit) { parts.push({ kind: 'lit', value: lit }); lit = ''; }
              pos++; // skip {
              let depth = 1, exprSrc = '', spec = null;
              while (pos < raw.length) {
                if (raw[pos] === '{') depth++;
                else if (raw[pos] === '}') { if (!--depth) break; }
                else if (raw[pos] === ':' && depth === 1 && spec === null) {
                  // Format spec: {expr:spec} — e.g. {media:.2f}
                  spec = ''; pos++;
                  continue;
                }
                if (spec !== null) spec += raw[pos++];
                else exprSrc += raw[pos++];
              }
              if (raw[pos] !== '}') throw new LexError('F-string: expressão não fechada com }', lineNum);
              pos++; // skip }
              parts.push({ kind: 'expr', src: exprSrc, spec });
            } else if (raw[pos] === '}' && raw[pos + 1] === '}') {
              lit += '}'; pos += 2;
            } else if (raw[pos] === '\\' && pos + 1 < raw.length) {
              const esc = raw[++pos];
              lit += esc === 'n' ? '\n' : esc === 't' ? '\t' : esc;
              pos++;
            } else {
              lit += raw[pos++];
            }
          }
          if (pos >= raw.length) throw new LexError('F-string não terminada', lineNum);
          pos++; // closing quote
          if (lit) parts.push({ kind: 'lit', value: lit });
          tokens.push({ type: 'FSTRING', parts, line: lineNum });
          continue;
        }

        if (s === 'True')  { tokens.push({ type: 'BOOL', value: true,  line: lineNum }); continue; }
        if (s === 'False') { tokens.push({ type: 'BOOL', value: false, line: lineNum }); continue; }
        if (KEYWORDS.has(s)) { tokens.push({ type: 'KW', value: s, line: lineNum }); continue; }
        tokens.push({ type: 'IDENT', value: s, line: lineNum });
        continue;
      }

      // Two-character operators (check before single-char)
      const two = raw.slice(pos, pos + 2);
      if (['**', '//', '==', '!=', '<=', '>='].includes(two)) {
        tokens.push({ type: 'OP', value: two, line: lineNum });
        pos += 2;
        continue;
      }

      // Single-character tokens
      if (ch === '(') { tokens.push({ type: 'LPAREN', line: lineNum }); pos++; continue; }
      if (ch === ')') { tokens.push({ type: 'RPAREN', line: lineNum }); pos++; continue; }
      if (ch === ':') { tokens.push({ type: 'COLON',  line: lineNum }); pos++; continue; }
      if (ch === ',') { tokens.push({ type: 'COMMA',  line: lineNum }); pos++; continue; }
      if ('+-*/=<>%'.includes(ch)) { tokens.push({ type: 'OP', value: ch, line: lineNum }); pos++; continue; }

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
