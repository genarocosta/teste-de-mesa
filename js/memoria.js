// js/memoria.js

export class Memoria {
  #varEl;
  #telaEl;

  constructor(varEl, telaEl) {
    this.#varEl = varEl;
    this.#telaEl = telaEl;
  }

  render(steps, currentIdx) {
    this.#renderVars(steps, currentIdx);
    this.#renderTela(steps, currentIdx);
  }

  #renderVars(steps, currentIdx) {
    const el = this.#varEl;
    el.innerHTML = '';
    if (steps.length === 0 || currentIdx < 0) return;

    const currentStep = steps[currentIdx];
    const changedNow = new Set(currentStep.changedVars);
    const readNow = new Set(currentStep.readVars || []);

    // Collect all variable names in order of first appearance up to currentIdx
    const seen = new Set();
    const orderedNames = [];
    // Linha always first
    seen.add('Linha');
    orderedNames.push('Linha');
    for (let si = 0; si <= currentIdx; si++) {
      // variables (not changedVars): literal assignments don't highlight but must still appear
      for (const name of Object.keys(steps[si].variables)) {
        if (!seen.has(name)) { seen.add(name); orderedNames.push(name); }
      }
    }

    for (const name of orderedNames) {
      // Build history: list of distinct values for this var up to currentIdx
      const history = [];
      for (let si = 0; si <= currentIdx; si++) {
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
        div.textContent = this.#displayVal(entry.value, name);
        if (!isLast) {
          div.classList.add('past');
        } else if (changedNow.has(name)) {
          div.classList.add('current-changed');
        } else if (readNow.has(name)) {
          div.classList.add('current-read');
        }
        col.appendChild(div);
      });

      el.appendChild(col);
    }
  }

  #renderTela(steps, currentIdx) {
    const el = this.#telaEl;
    if (currentIdx < 0 || steps.length === 0) {
      el.textContent = '';
      el.className = '';
      return;
    }
    const step = steps[currentIdx];
    const prevOutput = currentIdx > 0 ? steps[currentIdx - 1].screenOutput : '';
    const current = step.screenOutput;

    el.innerHTML = '';
    if (step.isFinal) {
      el.className = 'tela-final';
      el.textContent = current;
    } else if (current !== prevOutput) {
      el.className = '';
      const oldSpan = document.createElement('span');
      oldSpan.textContent = prevOutput;
      const newSpan = document.createElement('span');
      newSpan.className = 'tela-new';
      newSpan.textContent = current.slice(prevOutput.length);
      el.appendChild(oldSpan);
      el.appendChild(newSpan);
    } else {
      el.className = '';
      el.textContent = current;
    }
    el.scrollTop = el.scrollHeight;
  }

  #displayVal(v, varName) {
    if (varName === 'Linha') {
      if (v === null) return '';
      if (v === '-') return '-';
      return String(v);
    }
    if (typeof v === 'string') return `"${v}"`;
    if (typeof v === 'boolean') return v ? 'True' : 'False';
    if (v === null) return 'None';
    return String(v);
  }
}
