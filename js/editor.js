// js/editor.js
import { EditorState, StateField, StateEffect, Compartment } from '@codemirror/state';
import { EditorView, lineNumbers, Decoration } from '@codemirror/view';
import { syntaxHighlighting, defaultHighlightStyle } from '@codemirror/language';
import { python } from '@codemirror/lang-python';
import { tokenize, LexError } from './lexer.js';
import { parse, ParseError } from './parser.js';

function lineDecoration(view, lineNums, cls) {
  if (!lineNums.length) return Decoration.none;
  const doc = view.state.doc;
  const ranges = lineNums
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
  #setErrorDeco;
  #setExecDeco;
  #readonlyComp;

  constructor(parentEl) {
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
    const readonlyComp   = new Compartment();

    this.#setErrorDeco = setErrorDeco;
    this.#setExecDeco  = setExecDeco;
    this.#readonlyComp = readonlyComp;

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
          syntaxHighlighting(defaultHighlightStyle),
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
      effects: this.#readonlyComp.reconfigure(EditorState.readOnly.of(flag)),
    });
  }

  setErrorLines(lines) {
    this.#view.dispatch({
      effects: this.#setErrorDeco.of(lineDecoration(this.#view, lines, 'cm-error-line')),
    });
  }

  highlightExecLine(line) {
    this.#view.dispatch({
      effects: this.#setExecDeco.of(lineDecoration(this.#view, [line], 'cm-exec-line')),
    });
    // Scroll line into view
    const pos = this.#view.state.doc.line(Math.min(line, this.#view.state.doc.lines)).from;
    this.#view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
  }

  clearExecHighlight() {
    this.#view.dispatch({ effects: this.#setExecDeco.of(Decoration.none) });
  }

  onUpdate(cb) { this.#updateCb = cb; }

  hasErrors() { return this.#errorLines.length > 0; }

  destroy() { this.#view.destroy(); }
}
