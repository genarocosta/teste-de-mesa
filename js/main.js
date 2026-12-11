// js/main.js
import { Editor }   from './editor.js';
import { Teclado }  from './teclado.js';
import { Memoria }  from './memoria.js';
import { Controls } from './controls.js';
import { tokenize } from './lexer.js';
import { parse }  from './parser.js';
import { execute } from './executor.js';
import { EXEMPLOS } from './exemplos.js';
import { VERSION } from './version.js';
import { ProximosPassos } from './passos.js';

document.getElementById('app-version').textContent = VERSION;

// DOM refs
const modoEdicao    = document.getElementById('modo-edicao');
const modoExecucao  = document.getElementById('modo-execucao');
const controlesExec = document.getElementById('controles-execucao');
const bannerError   = document.getElementById('banner-error');
const btnExecutar   = document.getElementById('btn-executar');
const btnEditar     = document.getElementById('btn-editar');
const btnAddEntrada = document.getElementById('btn-add-entrada');
const btnExemplos        = document.getElementById('btn-exemplos');
const overlayExemplos    = document.getElementById('overlay-exemplos');
const exemplosList       = document.getElementById('exemplos-lista');
const btnFecharExemplos  = document.getElementById('btn-fechar-exemplos');
const btnAjuda           = document.getElementById('btn-ajuda');
const overlayAjuda       = document.getElementById('overlay-ajuda');
const btnFecharAjuda     = document.getElementById('btn-fechar-ajuda');
const btnCompartilhar    = document.getElementById('btn-compartilhar');
const btnImprimir        = document.getElementById('btn-imprimir');
const printView          = document.getElementById('print-view');

// Editor (edit mode)
const editor = new Editor(document.getElementById('editor-container'));

// Próximos passos (edit mode helper)
new ProximosPassos(
  document.getElementById('passos-lista'),
  document.getElementById('passo-form'),
  editor
);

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
  document.getElementById('explicacao-texto'),
  document.getElementById('btn-first'),
  document.getElementById('btn-last')
);

// State
let currentSteps = [];
let currentInputValues = [];
let currentStepIdx = 0;
let execTecladoLista = null;  // cached DOM element

// ── Edit mode wiring ──────────────────────────────────

editor.onUpdate((code, hasErrors) => {
  btnExecutar.disabled = hasErrors;
});

btnAddEntrada.addEventListener('click', () => teclado.addItem());

// ── Execute ───────────────────────────────────────────

btnExecutar.addEventListener('click', () => {
  if (editor.validate().length > 0) return;  // error marks now visible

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

  if (steps.every(s => s.isInitial || s.isFinal)) {
    showBanner('Nenhuma instrução executável encontrada.');
    return;
  }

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

function enterExecMode(code, initialStep = 0) {
  hideBanner();

  // Switch DOM layout
  modoEdicao.classList.add('hidden');
  modoExecucao.classList.remove('hidden');
  controlesExec.classList.remove('hidden');
  btnExecutar.classList.add('hidden');
  btnEditar.classList.remove('hidden');
  btnImprimir.classList.remove('hidden');

  // Mount read-only editor in exec container
  const execEditorEl = document.getElementById('exec-editor-container');
  if (execEditor) { execEditor.destroy(); execEditor = null; }
  execEditorEl.innerHTML = '';
  execEditor = new Editor(execEditorEl);
  execEditor.setCode(code);
  execEditor.setReadOnly(true);

  // Cache exec-teclado-lista element
  execTecladoLista = document.getElementById('exec-teclado-lista');

  // Set up controls
  controls.setSteps(currentSteps);
  controls.onStep(idx => renderStep(idx));

  const startIdx = Math.min(Math.max(0, initialStep), currentSteps.length - 1);
  if (startIdx > 0) {
    controls.setIdx(startIdx);
  } else {
    renderStep(0);
  }
}

function renderStep(idx) {
  if (currentSteps.length === 0) return;
  currentStepIdx = idx;
  const step = currentSteps[idx];

  // Highlight current line in exec editor
  if (execEditor && step.line >= 1) {
    execEditor.highlightExecLine(step.line);
  } else if (execEditor) {
    execEditor.clearExecHighlight();
  }

  // Highlight error lines if step has error
  if (execEditor && step.error) {
    execEditor.setErrorLines([{ line: step.line, message: step.errorMessage }]);
  } else if (execEditor) {
    execEditor.setErrorLines([]);
  }

  // Render teclado — yellow on items consumed in this step
  const prevConsumed = idx > 0 ? currentSteps[idx - 1].inputsConsumed : 0;
  teclado.renderExecMode(
    execTecladoLista,
    currentInputValues,
    step.inputsConsumed,
    prevConsumed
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
  btnImprimir.classList.add('hidden');

  // Destroy exec editor
  const execEditorEl = document.getElementById('exec-editor-container');
  if (execEditor) { execEditor.destroy(); }
  execEditorEl.innerHTML = '';
  execEditor = null;

  currentSteps = [];
  currentInputValues = [];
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

// ── Exemplos ──────────────────────────────────────────

buildExemploCards();

function buildExemploCards() {
  const secoes = {};
  for (const ex of EXEMPLOS) {
    if (!secoes[ex.secao]) secoes[ex.secao] = [];
    secoes[ex.secao].push(ex);
  }

  for (const [secao, lista] of Object.entries(secoes)) {
    const group = document.createElement('div');
    group.className = 'exemplos-secao';

    const titulo = document.createElement('div');
    titulo.className = 'exemplos-secao-titulo';
    titulo.textContent = secao;
    group.appendChild(titulo);

    const cards = document.createElement('div');
    cards.className = 'exemplos-cards';

    for (const ex of lista) {
      const card = document.createElement('button');
      card.className = 'exemplo-card';

      const tituloEl = document.createElement('div');
      tituloEl.className = 'exemplo-card-titulo';
      tituloEl.textContent = ex.titulo;
      card.appendChild(tituloEl);

      if (ex.entradas.length > 0) {
        const entEl = document.createElement('div');
        entEl.className = 'exemplo-card-entradas';
        entEl.textContent = 'Entradas: ' + ex.entradas.join(', ');
        card.appendChild(entEl);
      }

      card.addEventListener('click', () => loadExemplo(ex));
      cards.appendChild(card);
    }

    group.appendChild(cards);
    exemplosList.appendChild(group);
  }
}

function loadExemplo(ex) {
  overlayExemplos.classList.add('hidden');

  // Return to edit mode if currently in exec mode
  if (modoEdicao.classList.contains('hidden')) {
    const execEditorEl = document.getElementById('exec-editor-container');
    if (execEditor) { execEditor.destroy(); execEditor = null; }
    execEditorEl.innerHTML = '';
    modoEdicao.classList.remove('hidden');
    modoExecucao.classList.add('hidden');
    controlesExec.classList.add('hidden');
    btnExecutar.classList.remove('hidden');
    btnEditar.classList.add('hidden');
    btnImprimir.classList.add('hidden');
    currentSteps = [];
    currentInputValues = [];
  }

  editor.setCode(ex.codigo);
  teclado.setItems(ex.entradas);
  hideBanner();
}

btnExemplos.addEventListener('click', () => overlayExemplos.classList.remove('hidden'));
btnFecharExemplos.addEventListener('click', () => overlayExemplos.classList.add('hidden'));
overlayExemplos.addEventListener('click', e => {
  if (e.target === overlayExemplos) overlayExemplos.classList.add('hidden');
});

document.getElementById('btn-sobre').addEventListener('click', () => document.getElementById('dialog-sobre').showModal());
btnAjuda.addEventListener('click', () => overlayAjuda.classList.remove('hidden'));
btnFecharAjuda.addEventListener('click', () => overlayAjuda.classList.add('hidden'));
overlayAjuda.addEventListener('click', e => {
  if (e.target === overlayAjuda) overlayAjuda.classList.add('hidden');
});

// ── Imprimir ──────────────────────────────────────────

function printDisplayVal(v) {
  if (typeof v === 'string') return `"${v}"`;
  if (typeof v === 'boolean') return v ? 'True' : 'False';
  if (v === null) return 'None';
  return String(v);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

function buildPrintView() {
  printView.innerHTML = '';
  const lastIdx = currentSteps.length - 1;

  const header = el('div', 'print-header');
  header.appendChild(el('h1', null, 'Teste de Mesa'));
  header.appendChild(el('span', 'print-versao', VERSION));
  printView.appendChild(header);

  // Código
  printView.appendChild(el('h2', null, 'Código'));
  const code = editor.getCode();
  const pre = el('pre', 'print-codigo');
  code.split('\n').forEach((lineText, i) => {
    pre.appendChild(el('div', null, `${String(i + 1).padStart(2)} | ${lineText}`));
  });
  printView.appendChild(pre);

  // Teclado e execução lado a lado
  const lado = el('div', 'print-lado-a-lado');

  const colTeclado = el('div', 'print-col-teclado');
  colTeclado.appendChild(el('h2', null, 'Teclado'));
  for (const val of currentInputValues) {
    colTeclado.appendChild(el('div', 'print-teclado-item', val));
  }
  lado.appendChild(colTeclado);

  const colExec = el('div', 'print-col-exec');
  colExec.appendChild(el('h2', null, 'Execução'));
  const table = el('table', 'print-tabela');
  const thead = el('thead');
  const headRow = el('tr');
  headRow.appendChild(el('th', null, 'Linha'));
  headRow.appendChild(el('th', 'print-col-explicacao', 'Explicação'));
  thead.appendChild(headRow);
  table.appendChild(thead);
  const tbody = el('tbody');
  for (const step of currentSteps) {
    if (step.isInitial) continue;
    const tr = el('tr');
    tr.appendChild(el('td', 'print-col-linha', step.line != null ? String(step.line) : '-'));
    const tdExp = el('td', 'print-col-explicacao');
    if (step.explanationHtml) tdExp.innerHTML = step.explanationHtml;  // escaped in the executor
    else tdExp.textContent = step.explanation || '';
    tr.appendChild(tdExp);
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  colExec.appendChild(table);
  lado.appendChild(colExec);

  printView.appendChild(lado);

  // Variáveis: mesma lógica da interface — colunas, valores empilhados, antigos riscados
  printView.appendChild(el('h2', null, 'Variáveis'));
  const varsWrap = el('div', 'print-variaveis');

  const varNames = [];
  const seen = new Set();
  for (const step of currentSteps) {
    for (const name of Object.keys(step.variables)) {
      if (name !== 'Linha' && !seen.has(name)) { seen.add(name); varNames.push(name); }
    }
  }

  for (const name of varNames) {
    const history = [];
    for (const step of currentSteps) {
      const v = step.variables[name];
      if (v === undefined) continue;
      const vs = JSON.stringify(v);
      if (history.length === 0 || JSON.stringify(history[history.length - 1]) !== vs) {
        history.push(v);
      }
    }
    if (history.length === 0) continue;

    const col = el('div', 'print-var-column');
    col.appendChild(el('div', 'print-var-header', name));
    history.forEach((v, hi) => {
      const item = el('div', 'print-var-value', printDisplayVal(v));
      if (hi < history.length - 1) item.classList.add('print-var-past');
      col.appendChild(item);
    });
    varsWrap.appendChild(col);
  }
  printView.appendChild(varsWrap);

  // Tela (estado do último passo)
  printView.appendChild(el('h2', null, 'Tela'));
  printView.appendChild(el('pre', 'print-tela', currentSteps[lastIdx].screenOutput || ''));
}

btnImprimir.addEventListener('click', () => {
  if (currentSteps.length === 0) return;
  buildPrintView();
  window.print();
});

// ── Compartilhar ──────────────────────────────────────

function encodeShare(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
}

function decodeShare(encoded) {
  const b64 = encoded.replace(/-/g, '+').replace(/_/g, '/');
  const pad = (4 - b64.length % 4) % 4;
  const bin = atob(b64 + '='.repeat(pad));
  const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// Restore state from URL hash on load
const initHash = window.location.hash;
if (initHash.startsWith('#v1:')) {
  try {
    const { c, i, s } = decodeShare(initHash.slice(4));
    const code = c || '';
    const inputs = i || [];
    if (code) editor.setCode(code);
    if (inputs.length) teclado.setItems(inputs);
    if (s != null) {
      const ast = parse(tokenize(code));
      const steps = execute(ast, inputs);
      if (steps.length > 0) {
        currentSteps = steps;
        currentInputValues = inputs;
        enterExecMode(code, s);
      }
    }
  } catch(_) {}
}

btnCompartilhar.addEventListener('click', async () => {
  const inExec = !modoExecucao.classList.contains('hidden');
  const code = editor.getCode();
  const inputs = inExec ? currentInputValues : teclado.getValues();
  const obj = { c: code, i: inputs };
  if (inExec) obj.s = currentStepIdx;
  const encoded = encodeShare(obj);
  window.location.hash = '#v1:' + encoded;
  try {
    await navigator.clipboard.writeText(window.location.href);
    btnCompartilhar.textContent = 'Copiado!';
    setTimeout(() => { btnCompartilhar.textContent = 'Compartilhar'; }, 2000);
  } catch(_) {}
});
