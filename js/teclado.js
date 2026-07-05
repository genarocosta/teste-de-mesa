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

    input.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' || input.value.trim() === '') return;
      const idx = this.#items.findIndex(item => item.input === input);
      const next = this.#items[idx + 1];
      if (next) next.input.focus();
      else this.addItem();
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

  // execListEl: the exec-mode teclado list element
  // newlyConsumedFrom: index where consumption started this step (for yellow highlight)
  setItems(values) {
    this.#items = [];
    this.#listEl.innerHTML = '';
    for (const val of values) {
      this.addItem();
      this.#items[this.#items.length - 1].input.value = val;
    }
  }

  renderExecMode(execListEl, values, consumedUpTo, newlyConsumedFrom) {
    execListEl.innerHTML = '';
    values.forEach((val, i) => {
      const div = document.createElement('div');
      div.className = 'exec-teclado-item';
      div.textContent = val;
      if (i < consumedUpTo) {
        div.classList.add('consumed');
        if (i >= newlyConsumedFrom) div.classList.add('newly-consumed');
      }
      execListEl.appendChild(div);
    });
  }
}
