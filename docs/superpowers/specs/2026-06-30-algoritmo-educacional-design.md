# AlgoritmoViz — Design Spec

**Data:** 2026-06-30  
**Stack:** Vanilla JS/HTML/CSS + CodeMirror 6 + interpretador Python subset em JS  
**Idioma da interface:** pt-br  

---

## 1. Visão Geral

SPA educacional que permite escrever, validar e executar passo-a-passo algoritmos num subset de Python. Destinada a estudantes que estão aprendendo lógica de programação.

Sem backend. Tudo no navegador. Pode ser aberto como `index.html` local.

---

## 2. Modos da Aplicação

### Modo Edição

Layout de duas colunas:

```
┌─────────────────────────────┬────────────────┐
│   Editor (CodeMirror 6)     │   Teclado      │
│   - números de linha        │   - título     │
│   - syntax highlight Python │   - inputs add/│
│   - linhas erro: fundo red  │     remover    │
└─────────────────────────────┴────────────────┘
                    [Executar]
```

### Modo Execução

Layout de três colunas:

```
┌──────────────┬──────────────┬──────────────────────┐
│ Editor       │  Teclado     │  Memória             │
│ read-only    │  lista só    │  colunas variáveis   │
│ linha atual  │  leitura     │  + Tela (output)     │
│ destacada    │              │                      │
└──────────────┴──────────────┴──────────────────────┘
[◀]  [────────── slider ──────────]  [▶]
┌─── Explicação do passo ─────────────────────────────┐
│  Passo N de M: descrição em pt-br                   │
└─────────────────────────────────────────────────────┘
```

Botão "Editar" retorna ao modo edição (descarta estado de execução).

---

## 3. Subset de Python Suportado

### Comandos
- `if`, `else`, `elif`
- `while`
- Atribuição: `variavel = expressao`
- `print(expressao)`
- `input(expressao)` — retorna string do Teclado
- `int(expressao)`, `float(expressao)`, `str(expressao)` — conversão de tipo

### Operadores Aritméticos
`+`, `-`, `*`, `/`, `**` (potência)

### Operadores Relacionais
`==`, `!=`, `<`, `>`, `<=`, `>=`

### Operadores Booleanos
`and`, `or`, `not`

### Precedência (menor → maior)
```
or → and → not → ==,!=,<,>,<=,>= → +,- → *,/ → ** → unário - → ()
```

`**` associa à direita: `2**3**2 = 2**(3**2) = 512`

### Literais
- Inteiros: `42`, `-3`
- Floats: `3.14`, `-0.5`
- Strings: `"texto"` ou `'texto'`

### Comentários (ignorados na execução)
- Linha: `# comentário`
- Bloco: `"""texto multilinha"""`

### Indentação
Blocos delimitados por indentação consistente (espaços ou tabs, não misturar).

---

## 4. Arquitetura do Interpretador

### Pipeline
```
código-fonte
    → Lexer        → lista de tokens
    → Parser       → AST (Abstract Syntax Tree)
    → Executor     → lista de Steps
```

### Lexer
Tokeniza o código. Tokens: keywords, identifiers, operators, literals, indent/dedent, newline, EOF.

### Parser
Parser recursivo descendente. Constrói AST com nós:
- `Program`, `Block`
- `Assignment`, `If`, `While`
- `Print`, `Input`, `Call` (int/float/str)
- `BinOp`, `UnaryOp`, `Literal`, `Identifier`

### Executor
Percorre o AST e gera lista de `Step` objects:

```js
{
  line: Number,           // linha do código executada (1-based)
  variables: Object,      // snapshot completo { nome: { value, type } }
  changedVars: String[],  // nomes das variáveis alteradas neste step
  inputsConsumed: Number, // quantos inputs foram consumidos até aqui
  screenOutput: String,   // output acumulado de print()
  explanation: String,    // texto em pt-br
  error: Boolean,         // true se este step tem erro fatal
  errorMessage: String    // mensagem de erro se error=true
}
```

Variável especial `Linha` sempre presente, rastreia última linha executada.

### Detecção de Loop Infinito
Ao final de cada iteração do `while`: se o snapshot de variáveis é idêntico ao início da iteração E nenhum `input()` foi consumido durante a iteração → gera step com `error: true`, mensagem `"Erro: Loop infinito."`.

---

## 5. Componente Editor

- **Biblioteca:** CodeMirror 6 via CDN (ESM)
- **Extensões:** `@codemirror/lang-python`, `@codemirror/view` (lineNumbers, highlightActiveLine), `@codemirror/state`
- **Modo edição:** editável, validação com debounce 300ms
- **Erros de sintaxe:** line decoration com fundo vermelho (`background: #fee2e2`)
- **Modo execução:** `EditorState.readOnly`, linha atual com decoration de fundo amarelo (`background: #fef9c3`)
- **Botão "Executar":** desabilitado enquanto há erros de sintaxe

---

## 6. Componente Teclado

### Modo Edição
- Título: "Teclado"
- Lista de campos de texto (inputs)
- Botões "+ Adicionar entrada" e "× remover" por item
- Ordem dos inputs = ordem de consumo pelo `input()`

### Modo Execução
- Lista read-only mostrando os valores
- Item já consumido: fundo cinza + texto riscado
- Item sendo consumido no step atual: fundo amarelo

---

## 7. Componente Memória

### Colunas de Variáveis
- Primeira coluna sempre: `Linha`
- Demais colunas: variáveis na ordem de criação
- Cada coluna = histórico empilhado verticalmente:
  - Valores passados: `text-decoration: line-through`, cor `#9ca3af`
  - Valor atual: sem riscar
  - Valor alterado no step atual: fundo `#fef9c3` (amarelo)
- Strings exibidas com aspas duplas: `"valor"`

### Scroll
Painel com `overflow-y: auto`; auto-scroll para mostrar último valor ao avançar step.

---

## 8. Componente Tela

Box abaixo das colunas de memória:
- Título: "Tela"
- Fundo escuro, fonte monospace
- Mostra output acumulado de `print()` até o step atual
- Scroll automático para o fim

---

## 9. Controles de Execução

- **Slider** (`<input type="range">`) de 0 a N-1 steps
- **Botões ◀ ▶** avançam/retrocedem 1 step
- **Box Explicação**: `"Passo {n} de {total}: {explanation}"`
- Navegação keyboard: setas ← → quando slider focado

---

## 10. Tratamento de Erros

| Situação | Comportamento |
|---|---|
| Erro de sintaxe | Linha com fundo vermelho no editor; "Executar" desabilitado |
| `input()` sem valor | Banner antes de executar: `"Faltam valores no teclado."` |
| Divisão por zero | Step com erro, linha vermelha no editor, explicação descreve |
| Conversão inválida (`int("abc")`) | Step com erro, linha vermelha, explicação descreve |
| Variável usada antes de atribuição | Step com erro, linha vermelha |
| Loop infinito (sem progresso, sem input) | Step com `"Erro: Loop infinito."` na linha do `while` |

Em todos os erros de runtime: execução para naquele step, slider não avança além dele.

---

## 11. Estrutura de Arquivos

```
testedemesa/
├── index.html
├── style.css
├── js/
│   ├── main.js          # bootstrap, troca de modos, event listeners
│   ├── lexer.js         # tokenizador
│   ├── parser.js        # parser recursivo → AST
│   ├── executor.js      # executa AST → lista de steps
│   ├── editor.js        # wrapper CodeMirror 6
│   ├── teclado.js       # componente Teclado
│   ├── memoria.js       # componente Memória + Tela
│   └── controls.js      # slider + explicação
└── docs/
    └── superpowers/specs/
        └── 2026-06-30-algoritmo-educacional-design.md
```

---

## 12. Não está no escopo

- Funções definidas pelo usuário (`def`)
- Listas, dicionários, tuplas
- Import de módulos
- Recursão
- Formatação de string (`f"..."`)
- `break`, `continue`, `return` standalone
- `for` loops
