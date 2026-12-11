// js/passos.js — painel "Próximos passos" do modo edição

const TIPOS = [
  { valor: 'int', rotulo: 'inteiro (int)' },
  { valor: 'float', rotulo: 'decimal (float)' },
  { valor: 'str', rotulo: 'texto (str)' },
];

const ACOES = [
  {
    id: 'ler',
    rotulo: 'Ler um valor do teclado e atribuir a uma variável',
    campos: [
      { nome: 'var', rotulo: 'Variável', tipo: 'varOuNova' },
      { nome: 'prompt', rotulo: 'Texto exibido antes de ler (opcional)', tipo: 'texto', placeholder: 'Ex.: Nota 1: ' },
    ],
    gerar: d => `${d.var} = input(${d.prompt ? JSON.stringify(d.prompt) : ''})`,
  },
  {
    id: 'converter',
    rotulo: 'Converter uma variável para um tipo diferente',
    campos: [
      { nome: 'var', rotulo: 'Variável', tipo: 'var' },
      { nome: 'tipo', rotulo: 'Novo tipo', tipo: 'tipo' },
    ],
    gerar: d => `${d.var} = ${d.tipo}(${d.var})`,
  },
  {
    id: 'criar',
    rotulo: 'Criar uma variável que receba o resultado de uma expressão aritmética',
    campos: [
      { nome: 'nome', rotulo: 'Nome da nova variável', tipo: 'texto', placeholder: 'Ex.: media' },
      { nome: 'expr', rotulo: 'Expressão', tipo: 'texto', placeholder: 'Ex.: (n1 + n2) / 2' },
    ],
    gerar: d => `${d.nome} = ${d.expr}`,
  },
  {
    id: 'atualizar',
    rotulo: 'Atualizar o valor de uma variável com o resultado de uma expressão aritmética',
    campos: [
      { nome: 'var', rotulo: 'Variável', tipo: 'var' },
      { nome: 'expr', rotulo: 'Expressão', tipo: 'texto', placeholder: 'Ex.: soma + n' },
    ],
    gerar: d => `${d.var} = ${d.expr}`,
  },
  {
    id: 'incrementar',
    rotulo: 'Somar o valor 1 ao valor associado a uma variável',
    campos: [
      { nome: 'var', rotulo: 'Variável', tipo: 'var' },
    ],
    gerar: d => `${d.var} = ${d.var} + 1`,
  },
  {
    id: 'acumular',
    rotulo: 'Acumular o valor de uma variável em outra existente',
    campos: [
      { nome: 'origem', rotulo: 'Variável com o valor a acumular', tipo: 'var' },
      { nome: 'destino', rotulo: 'Variável acumuladora', tipo: 'var' },
    ],
    gerar: d => `${d.destino} = ${d.destino} + ${d.origem}`,
  },
  {
    id: 'condicionar',
    rotulo: 'Condicionar a execução de um bloco de comandos se uma expressão é verdadeira',
    campos: [
      { nome: 'cond', rotulo: 'Condição', tipo: 'texto', placeholder: 'Ex.: media >= 7' },
    ],
    gerar: d => `if ${d.cond}:`,
    nextIndent: 4,
  },
  {
    id: 'senao',
    rotulo: 'Caso contrário à condição anterior, realizar alguma operação',
    campos: [],
    gerar: () => 'else:',
    nextIndent: 4,
    dedent: 4,
  },
  {
    id: 'repetir',
    rotulo: 'Repetir enquanto uma condição for verdadeira',
    campos: [
      { nome: 'cond', rotulo: 'Condição', tipo: 'texto', placeholder: 'Ex.: i <= 10' },
    ],
    gerar: d => `while ${d.cond}:`,
    nextIndent: 4,
  },
  {
    id: 'fechar',
    rotulo: 'Fechar o bloco de comandos atual',
    campos: [],
    executar: editor => editor.closeBlock(),
  },
];

export class ProximosPassos {
  #editor;
  #listaEl;
  #formEl;
  #btnSenao = null;
  #btnFechar = null;

  constructor(listaEl, formEl, editor) {
    this.#editor = editor;
    this.#listaEl = listaEl;
    this.#formEl = formEl;

    for (const acao of ACOES) {
      const btn = document.createElement('button');
      btn.className = 'passo-item';
      btn.textContent = acao.rotulo;
      btn.addEventListener('click', () => this.#abrirForm(acao));
      listaEl.appendChild(btn);
      if (acao.id === 'senao') this.#btnSenao = btn;
      if (acao.id === 'fechar') this.#btnFechar = btn;
    }

    editor.onCursorChange(() => this.#atualizarVisibilidade());
    this.#atualizarVisibilidade();
  }

  #cursorIndent() {
    const lines = this.#editor.getCode().split('\n');
    const cur = lines[this.#editor.getCursorLine() - 1] || '';
    return cur.match(/^\s*/)[0].length;
  }

  #atualizarVisibilidade() {
    if (this.#btnSenao) {
      this.#btnSenao.classList.toggle('hidden', !this.#temCondicionalAlinhada());
    }
    if (this.#btnFechar) {
      this.#btnFechar.classList.toggle('hidden', this.#cursorIndent() < 4);
    }
  }

  // True when inserting else: at the current position would pair with a
  // preceding if/elif at the target indent level
  #temCondicionalAlinhada() {
    const lines = this.#editor.getCode().split('\n');
    const curIdx = this.#editor.getCursorLine() - 1;
    const curIndent = (lines[curIdx] || '').match(/^\s*/)[0].length;
    const alvo = Math.max(0, curIndent - 4);
    for (let i = curIdx - 1; i >= 0; i--) {
      const t = lines[i];
      if (t.trim() === '') continue;
      const ind = t.match(/^\s*/)[0].length;
      if (ind < alvo) return false;
      if (ind === alvo) {
        const s = t.trim();
        return s.startsWith('if ') || s.startsWith('elif ');
      }
    }
    return false;
  }

  // Variable names assigned in the code, in order of first assignment
  #variaveis() {
    const nomes = [];
    const vistos = new Set();
    for (const linha of this.#editor.getCode().split('\n')) {
      const m = linha.match(/^\s*([a-zA-Z_]\w*)\s*=[^=]/);
      if (m && !vistos.has(m[1])) { vistos.add(m[1]); nomes.push(m[1]); }
    }
    return nomes;
  }

  #abrirForm(acao) {
    // Actions with custom behavior (no code line generated)
    if (acao.executar) {
      acao.executar(this.#editor);
      return;
    }
    // Actions with no fields insert straight away
    if (acao.campos.length === 0) {
      this.#editor.insertLine(acao.gerar({}), acao.nextIndent || 0, acao.dedent || 0);
      return;
    }
    const form = this.#formEl;
    form.innerHTML = '';
    form.classList.remove('hidden');
    this.#listaEl.classList.add('hidden');

    const titulo = document.createElement('div');
    titulo.className = 'passo-form-titulo';
    titulo.textContent = acao.rotulo;
    form.appendChild(titulo);

    const inputs = {};
    for (const campo of acao.campos) {
      const label = document.createElement('label');
      label.className = 'passo-campo';
      label.appendChild(Object.assign(document.createElement('span'), { textContent: campo.rotulo }));

      let input;
      if (campo.tipo === 'var') {
        input = document.createElement('select');
        for (const nome of this.#variaveis()) {
          input.appendChild(new Option(nome, nome));
        }
        if (input.options.length === 0) {
          input.appendChild(new Option('— nenhuma variável no código —', ''));
        }
      } else if (campo.tipo === 'varOuNova') {
        // Existing variable from the select, or a new name typed in the text box
        const sel = document.createElement('select');
        for (const nome of this.#variaveis()) sel.appendChild(new Option(nome, nome));
        sel.appendChild(new Option('➕ Nova variável…', ''));
        const txt = document.createElement('input');
        txt.type = 'text';
        txt.placeholder = 'Nome da nova variável (ex.: nota)';
        const sync = () => txt.classList.toggle('hidden', sel.value !== '');
        sel.addEventListener('change', () => { sync(); if (sel.value === '') txt.focus(); });
        sync();
        if (sel.options.length === 1) sel.classList.add('hidden');  // no variables yet: just ask the name
        label.appendChild(sel);
        label.appendChild(txt);
        form.appendChild(label);
        inputs[campo.nome] = {
          // invalid identifier counts as empty, so Inserir refocuses the text box
          get value() { return sel.value || (/^[a-zA-Z_]\w*$/.test(txt.value.trim()) ? txt.value : ''); },
          focus() { (sel.value === '' ? txt : sel).focus(); },
        };
        continue;
      } else if (campo.tipo === 'tipo') {
        input = document.createElement('select');
        for (const t of TIPOS) input.appendChild(new Option(t.rotulo, t.valor));
      } else {
        input = document.createElement('input');
        input.type = 'text';
        if (campo.placeholder) input.placeholder = campo.placeholder;
      }
      inputs[campo.nome] = input;
      label.appendChild(input);
      form.appendChild(label);
    }

    const botoes = document.createElement('div');
    botoes.className = 'passo-form-botoes';

    const btnInserir = document.createElement('button');
    btnInserir.className = 'passo-btn-inserir';
    btnInserir.textContent = 'Inserir';
    btnInserir.addEventListener('click', () => {
      const dados = {};
      for (const campo of acao.campos) {
        const raw = inputs[campo.nome].value;
        const obrigatorio = campo.nome !== 'prompt';
        if (obrigatorio && !raw.trim()) { inputs[campo.nome].focus(); return; }
        // prompt keeps trailing spaces ("Nota 1: "); other fields are trimmed
        dados[campo.nome] = campo.nome === 'prompt' ? raw : raw.trim();
      }
      this.#editor.insertLine(acao.gerar(dados), acao.nextIndent || 0, acao.dedent || 0);
      this.#fecharForm();
    });

    const btnCancelar = document.createElement('button');
    btnCancelar.className = 'passo-btn-cancelar';
    btnCancelar.textContent = 'Cancelar';
    btnCancelar.addEventListener('click', () => this.#fecharForm());

    botoes.appendChild(btnInserir);
    botoes.appendChild(btnCancelar);
    form.appendChild(botoes);

    const first = form.querySelector('input:not(.hidden), select:not(.hidden)');
    if (first) first.focus();
  }

  #fecharForm() {
    this.#formEl.classList.add('hidden');
    this.#formEl.innerHTML = '';
    this.#listaEl.classList.remove('hidden');
  }
}
