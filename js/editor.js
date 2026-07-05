// js/editor.js
import {
  EditorState, StateField, StateEffect, Compartment,
  EditorView, lineNumbers, Decoration, WidgetType,
  syntaxHighlighting, defaultHighlightStyle,
  python,
} from '../vendor/codemirror.js';
import { tokenize, LexError } from './lexer.js';
import { parse, ParseError } from './parser.js';

class ErrorMessageWidget extends WidgetType {
  constructor(msg) { super(); this.msg = msg; }
  toDOM() {
    const span = document.createElement('span');
    span.className = 'cm-error-message';
    span.textContent = '  # ' + this.msg;
    span.setAttribute('aria-hidden', 'true');
    return span;
  }
  eq(other) { return other.msg === this.msg; }
  ignoreEvent() { return true; }
}

function lineDecoration(view, lineNums, cls) {
  if (!lineNums.length) return Decoration.none;
  const doc = view.state.doc;
  const ranges = lineNums
    .filter(n => n >= 1 && n <= doc.lines)
    .map(n => Decoration.line({ class: cls }).range(doc.line(n).from));
  ranges.sort((a, b) => a.from - b.from);
  return Decoration.set(ranges);
}

function errorMsgDeco(view, items) {
  if (!items.length) return Decoration.none;
  const doc = view.state.doc;
  const ranges = [];
  for (const { line: ln, message: msg } of items) {
    if (msg && ln >= 1 && ln <= doc.lines) {
      ranges.push(
        Decoration.widget({ widget: new ErrorMessageWidget(msg), side: 1 })
          .range(doc.line(ln).to)
      );
    }
  }
  if (!ranges.length) return Decoration.none;
  ranges.sort((a, b) => a.from - b.from);
  return Decoration.set(ranges);
}

function validateCode(code) {
  try {
    const tokens = tokenize(code);
    parse(tokens);
    return [];
  } catch(e) {
    if (e instanceof LexError || e instanceof ParseError) return [{ line: e.line, message: e.message }];
    return [];
  }
}

export class Editor {
  #view;
  #errorItems = [];
  #updateCb = null;
  #cursorCb = null;
  #setErrorDeco;
  #setErrorMsgDeco;
  #setExecDeco;
  #readonlyComp;

  constructor(parentEl) {
    const setErrorDeco    = StateEffect.define();
    const setErrorMsgDeco = StateEffect.define();
    const setExecDeco     = StateEffect.define();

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

    const errorMsgField = StateField.define({
      create: () => Decoration.none,
      update(deco, tr) {
        for (const e of tr.effects) if (e.is(setErrorMsgDeco)) return e.value;
        return deco.map(tr.changes);
      },
      provide: f => EditorView.decorations.from(f),
    });

    const readonlyComp = new Compartment();

    this.#setErrorDeco    = setErrorDeco;
    this.#setErrorMsgDeco = setErrorMsgDeco;
    this.#setExecDeco     = setExecDeco;
    this.#readonlyComp    = readonlyComp;

    const self = this;
    // Errors only show when the user clicks Executar (via validate());
    // editing clears any previous error marks
    const updateListener = EditorView.updateListener.of(update => {
      if (update.docChanged) {
        if (self.#errorItems.length) {
          self.#errorItems = [];
          self.setErrorLines([]);
        }
        if (self.#updateCb) self.#updateCb(update.state.doc.toString(), false);
      }
      if ((update.docChanged || update.selectionSet) && self.#cursorCb) self.#cursorCb();
    });

    this.#view = new EditorView({
      state: EditorState.create({
        doc: '',
        extensions: [
          lineNumbers(),
          python(),
          syntaxHighlighting(defaultHighlightStyle),
          errorLineField,
          errorMsgField,
          execLineField,
          readonlyComp.of(EditorState.readOnly.of(false)),
          updateListener,
          EditorView.theme({
            '&': { height: '100%', fontSize: '13px' },
            '.cm-scroller': { overflow: 'auto', height: '100%', fontFamily: 'monospace' },
            '.cm-line': { position: 'relative' },
          }),
        ],
      }),
      parent: parentEl,
    });
  }

  getCode() { return this.#view.state.doc.toString(); }

  // Validate now and show error marks; returns the error items
  validate() {
    const errItems = validateCode(this.getCode());
    this.#errorItems = errItems;
    this.setErrorLines(errItems);
    return errItems;
  }

  getCursorLine() {
    return this.#view.state.doc.lineAt(this.#view.state.selection.main.head).number;
  }

  onCursorChange(cb) { this.#cursorCb = cb; }

  setCode(src) {
    this.#view.dispatch({
      changes: { from: 0, to: this.#view.state.doc.length, insert: src },
    });
  }

  // Insert a code line at the current line (replacing it if blank, or below it
  // otherwise), keeping its indentation minus dedent spaces (for else:).
  // Leaves the cursor on a fresh next line indented by indent + nextIndent.
  insertLine(text, nextIndent = 0, dedent = 0) {
    const state = this.#view.state;
    const cur = state.doc.lineAt(state.selection.main.head);
    let indent = cur.text.match(/^\s*/)[0];
    if (dedent > 0) indent = indent.slice(0, Math.max(0, indent.length - dedent));
    const lineText = indent + text;
    const nextLineText = indent + ' '.repeat(nextIndent);

    let changes, cursorPos;
    if (cur.text.trim() === '') {
      changes = { from: cur.from, to: cur.to, insert: lineText + '\n' + nextLineText };
      cursorPos = cur.from + lineText.length + 1 + nextLineText.length;
    } else {
      changes = { from: cur.to, insert: '\n' + lineText + '\n' + nextLineText };
      cursorPos = cur.to + 1 + lineText.length + 1 + nextLineText.length;
    }
    this.#view.dispatch({ changes, selection: { anchor: cursorPos } });
    this.#view.focus();
  }

  // Close the current block: reduce indentation by one level (4 spaces).
  // On a blank line, dedents it in place; otherwise opens a dedented line below.
  closeBlock() {
    const state = this.#view.state;
    const cur = state.doc.lineAt(state.selection.main.head);
    const indent = cur.text.match(/^\s*/)[0];
    const newIndent = indent.slice(0, Math.max(0, indent.length - 4));

    let changes, cursorPos;
    if (cur.text.trim() === '') {
      changes = { from: cur.from, to: cur.to, insert: newIndent };
      cursorPos = cur.from + newIndent.length;
    } else {
      changes = { from: cur.to, insert: '\n' + newIndent };
      cursorPos = cur.to + 1 + newIndent.length;
    }
    this.#view.dispatch({ changes, selection: { anchor: cursorPos } });
    this.#view.focus();
  }

  setReadOnly(flag) {
    this.#view.dispatch({
      effects: this.#readonlyComp.reconfigure(EditorState.readOnly.of(flag)),
    });
  }

  setErrorLines(items) {
    const lineNums = items.map(it => (typeof it === 'number' ? it : it.line));
    const msgItems = items.filter(it => typeof it === 'object' && it.message);
    this.#view.dispatch({
      effects: [
        this.#setErrorDeco.of(lineDecoration(this.#view, lineNums, 'cm-error-line')),
        this.#setErrorMsgDeco.of(errorMsgDeco(this.#view, msgItems)),
      ],
    });
  }

  highlightExecLine(line) {
    this.#view.dispatch({
      effects: this.#setExecDeco.of(lineDecoration(this.#view, [line], 'cm-exec-line')),
    });
    const pos = this.#view.state.doc.line(Math.min(line, this.#view.state.doc.lines)).from;
    this.#view.dispatch({ effects: EditorView.scrollIntoView(pos, { y: 'center' }) });
  }

  clearExecHighlight() {
    this.#view.dispatch({ effects: this.#setExecDeco.of(Decoration.none) });
  }

  onUpdate(cb) { this.#updateCb = cb; }

  hasErrors() { return this.#errorItems.length > 0; }

  destroy() { this.#view.destroy(); }
}
