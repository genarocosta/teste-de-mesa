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
