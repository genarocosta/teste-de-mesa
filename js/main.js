// js/main.js
import { Editor }   from './editor.js';
import { Teclado }  from './teclado.js';
import { Memoria }  from './memoria.js';
import { Controls } from './controls.js';
import { tokenize } from './lexer.js';
import { parse }  from './parser.js';
import { execute } from './executor.js';
import { EXEMPLOS } from './exemplos.js';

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
let execTecladoLista = null;  // cached DOM element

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

  // Render step 0
  renderStep(0);
}

function renderStep(idx) {
  if (currentSteps.length === 0) return;
  const step = currentSteps[idx];

  // Highlight current line in exec editor
  if (execEditor && step.line >= 1) {
    execEditor.highlightExecLine(step.line);
  } else if (execEditor) {
    execEditor.clearExecHighlight();
  }

  // Highlight error lines if step has error
  if (execEditor && step.error) {
    execEditor.setErrorLines([step.line]);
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
