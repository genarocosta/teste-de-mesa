// js/controls.js

export class Controls {
  #slider;
  #prevBtn;
  #nextBtn;
  #explicacaoEl;
  #stepCb = null;
  #steps = [];

  constructor(sliderEl, prevBtn, nextBtn, explicacaoEl, firstBtn, lastBtn) {
    this.#slider = sliderEl;
    this.#prevBtn = prevBtn;
    this.#nextBtn = nextBtn;
    this.#explicacaoEl = explicacaoEl;

    sliderEl.addEventListener('input', () => this.#fire(parseInt(sliderEl.value, 10)));
    prevBtn.addEventListener('click', () => {
      const v = Math.max(0, parseInt(this.#slider.value, 10) - 1);
      this.setIdx(v);
    });
    nextBtn.addEventListener('click', () => {
      const v = Math.min(this.#steps.length - 1, parseInt(this.#slider.value, 10) + 1);
      this.setIdx(v);
    });
    if (firstBtn) firstBtn.addEventListener('click', () => this.setIdx(0));
    if (lastBtn)  lastBtn.addEventListener('click', () => this.setIdx(Math.max(0, this.#steps.length - 1)));
  }

  setSteps(steps) {
    this.#steps = steps;
    this.#slider.min = 0;
    this.#slider.max = Math.max(0, steps.length - 1);
    this.#slider.value = 0;
    this.#updateExplicacao(0);
  }

  onStep(cb) { this.#stepCb = cb; }

  getCurrentIdx() { return parseInt(this.#slider.value, 10); }

  setIdx(n) {
    this.#slider.value = n;
    this.#fire(n);
  }

  #fire(idx) {
    this.#updateExplicacao(idx);
    if (this.#stepCb) this.#stepCb(idx);
  }

  #updateExplicacao(idx) {
    if (this.#steps.length === 0) { this.#explicacaoEl.textContent = ''; return; }
    const step = this.#steps[idx];
    const total = this.#steps.length;
    const linha = step.line != null ? `, linha ${step.line}` : '';
    const prefix = `Passo ${idx + 1} de ${total}${linha}: `;
    if (step.error) {
      this.#explicacaoEl.textContent = prefix + step.errorMessage;
      this.#explicacaoEl.style.color = '#dc2626';
    } else if (step.explanationHtml) {
      this.#explicacaoEl.textContent = prefix;
      const span = document.createElement('span');
      span.innerHTML = step.explanationHtml;  // built with escaped values in the executor
      this.#explicacaoEl.appendChild(span);
      this.#explicacaoEl.style.color = '';
    } else {
      this.#explicacaoEl.textContent = prefix + step.explanation;
      this.#explicacaoEl.style.color = '';
    }
  }
}
