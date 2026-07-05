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

  // "fmt %s %d" % (a, b)  —  Python-style string formatting
  function pythonStringFormat(fmt, args, ln) {
    let i = 0;
    return fmt.replace(/%(?:\.(\d+))?([sdif%])/g, (_, prec, spec) => {
      if (spec === '%') return '%';
      if (i >= args.length) throw new RuntimeError('Poucos argumentos para formatação de string', ln);
      const arg = args[i++];
      if (spec === 'd' || spec === 'i') return String(Math.trunc(Number(arg)));
      if (spec === 'f') {
        const dec = prec != null ? parseInt(prec, 10) : 6;
        return Number(arg).toFixed(dec);
      }
      return toStr(arg); // %s
    });
  }

  // f-string format spec: {x:.2f} {x:d} {x:>8} etc.
  function applyFormatSpec(val, spec, ln) {
    const m = spec.match(/^([<>^]?)(\d*)(?:\.(\d+))?([dfs]?)$/);
    if (!m) throw new RuntimeError(`Formato '{:${spec}}' não suportado`, ln);
    const [, align, width, prec, type] = m;
    let s;
    if (type === 'f') {
      if (typeof val !== 'number') throw new RuntimeError(`Formato 'f' requer número, recebeu ${typeof val}`, ln);
      s = val.toFixed(prec != null ? parseInt(prec, 10) : 6);
    } else if (type === 'd') {
      if (typeof val !== 'number' || !Number.isInteger(val)) throw new RuntimeError(`Formato 'd' requer inteiro`, ln);
      s = String(val);
    } else {
      if (prec != null && typeof val === 'number') s = val.toFixed(parseInt(prec, 10));
      else s = toStr(val);
    }
    const w = width ? parseInt(width, 10) : 0;
    if (s.length < w) {
      const pad = ' '.repeat(w - s.length);
      if (align === '<') s = s + pad;
      else if (align === '^') { const half = Math.floor((w - s.length) / 2); s = ' '.repeat(half) + s + ' '.repeat(w - s.length - half); }
      else if (align === '>') s = pad + s;
      else s = typeof val === 'number' ? pad + s : s + pad; // Python default: numbers right, strings left
    }
    return s;
  }

  const CONV_NAME = { int: 'número inteiro', float: 'decimal', str: 'texto' };
  let suppressInputStep = false;
  let lastReads = [];  // input() reads during the current assignment: { prompt, val }

  function describeRead(read) {
    return read.prompt
      ? `A função input escreve o texto ${fmt(read.prompt)} na tela e lê o valor texto ${fmt(read.val)} do teclado.`
      : `A função input lê o valor texto ${fmt(read.val)} do teclado.`;
  }

  // True when describeAssign will narrate the input() read itself,
  // making a separate input step redundant
  function assignDescribesInput(node) {
    if (node.type === 'Call' && node.name === 'input') return true;
    if (node.type === 'Call' && CONV_NAME[node.name]) {
      const a = node.args[0];
      return !!(a && a.type === 'Call' && a.name === 'input');
    }
    return false;
  }

  // Rich explanation for an assignment, describing the right-hand side
  function describeAssign(name, node, val, reads) {
    const assoc = `é associado à variável com nome "${name}"`;
    if (node.type === 'Call' && node.name === 'input') {
      return `${describeRead(reads[0])} Esse valor ${assoc}.`;
    }
    if (node.type === 'Call' && CONV_NAME[node.name]) {
      const arg = node.args[0];
      if (arg && arg.type === 'Call' && arg.name === 'input' && reads.length > 0) {
        return `${describeRead(reads[0])} ` +
          `Esse valor é convertido em ${CONV_NAME[node.name]} pela função ${node.name} ` +
          `e o resultado dessa conversão ${assoc}.`;
      }
      return `O valor é convertido em ${CONV_NAME[node.name]} pela função ${node.name}, ` +
        `resultando em ${fmt(val)}, que ${assoc}.`;
    }
    if (node.type === 'Num' || node.type === 'Str' || node.type === 'Bool') {
      return `O valor ${fmt(val)} ${assoc}.`;
    }
    if (node.type === 'Ident') {
      return `O valor da variável ${node.name} (${fmt(val)}) ${assoc}.`;
    }
    return `A expressão é avaliada resultando em ${fmt(val)}. Esse valor ${assoc}.`;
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

      case 'Tuple': return node.items.map(item => evalExpr(item, stmtLine));

      case 'FString': {
        let result = '';
        for (const part of node.parts) {
          if (part.kind === 'lit') { result += part.value; continue; }
          const val = evalExpr(part.ast, stmtLine);
          if (stopped) return null;
          result += part.spec ? applyFormatSpec(val, part.spec, ln) : toStr(val);
        }
        return result;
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

        // String % formatting must be checked before numeric type guard
        if (node.op === '%' && typeof l === 'string') {
          return pythonStringFormat(l, Array.isArray(r) ? r : [r], ln);
        }

        const numOps = ['-', '*', '/', '%', '//', '**', '<', '>', '<=', '>='];
        if (numOps.includes(node.op) && (typeof l !== 'number' || typeof r !== 'number')) {
          throw new RuntimeError(
            `Operador '${node.op}' requer números, recebeu ${typeof l} e ${typeof r}`, ln
          );
        }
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
          case '//': {
            if (r === 0) throw new RuntimeError('Divisão inteira por zero', ln);
            return Math.floor(l / r);
          }
          case '%': {
            if (r === 0) throw new RuntimeError('Módulo por zero', ln);
            return ((l % r) + r) % r;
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
            addStep(ln, [], `A função print exibe na tela: ${out}`);
            return null;
          }
          case 'input': {
            if (inputIdx >= inputs.length) throw new RuntimeError('Faltam valores no teclado.', ln);
            const prompt = args[0] !== undefined ? printFmt(args[0]) : '';
            if (prompt) screen += prompt;
            const val = inputs[inputIdx++];
            screen += val + '\n';
            lastReads.push({ prompt, val });
            if (!suppressInputStep) addStep(ln, [], describeRead({ prompt, val }));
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
        suppressInputStep = assignDescribesInput(stmt.value);
        lastReads = [];
        try { val = evalExpr(stmt.value, stmt.line); }
        catch(e) { addStep(stmt.line, [], e.message, e.message); return; }
        finally { suppressInputStep = false; }
        if (stopped) return;

        const prevVal = JSON.stringify(vars[stmt.name]);
        vars[stmt.name] = val;
        const changed = JSON.stringify(val) !== prevVal ? [stmt.name] : [];
        addStep(stmt.line, changed, describeAssign(stmt.name, stmt.value, val, lastReads));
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
          addStep(stmt.line, [], 'Condição do if é verdadeira, entra no bloco.');
          execBlock(stmt.then);
        } else {
          let entered = false;
          for (const elif of stmt.elifs) {
            if (stopped) return;
            let elifVal;
            try { elifVal = evalExpr(elif.cond, elif.line); }
            catch(e) { addStep(elif.line, [], e.message, e.message); return; }
            if (elifVal) {
              addStep(elif.line, [], 'Condição do elif é verdadeira, entra no bloco.');
              execBlock(elif.body);
              entered = true;
              break;
            } else {
              addStep(elif.line, [], 'Condição do elif é falsa.');
            }
          }
          if (!entered) {
            if (stmt.else) {
              const el = stmt.elseLine || stmt.line;
              addStep(el, [], 'Condição do if é falsa, entra no else.');
              execBlock(stmt.else);
            } else {
              addStep(stmt.line, [], 'Condição do if é falsa, nenhum bloco executado.');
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
            addStep(stmt.line, [], 'Condição do while é falsa, sai do laço.');
            break;
          }

          addStep(stmt.line, [], 'Condição do while é verdadeira, entra no laço.');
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

  // Step inicial: antes de executar qualquer linha
  vars.Linha = null;
  steps.push({
    line: null,
    variables: snap(),
    changedVars: ['Linha'],
    inputsConsumed: 0,
    screenOutput: '',
    explanation: 'Início: nenhuma linha executada ainda.',
    error: false,
    errorMessage: '',
    isInitial: true,
    isFinal: false,
  });

  // ast is Program with body array (not .stmts)
  const programBlock = { type: 'Block', stmts: ast.body };
  execBlock(programBlock);

  // Step final: após última linha (somente se sem erro)
  if (!stopped) {
    vars.Linha = '-';
    steps.push({
      line: null,
      variables: snap(),
      changedVars: ['Linha'],
      inputsConsumed: inputIdx,
      screenOutput: screen,
      explanation: 'Fim da execução.',
      error: false,
      errorMessage: '',
      isInitial: false,
      isFinal: true,
    });
  }

  return steps;
}
