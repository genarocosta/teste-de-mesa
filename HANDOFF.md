# Handoff: Teste de Mesa — fix de memória, "Sobre", passo de leitura, publicação no GitHub

**Generated**: 2026-12-11
**Branch**: main (em sincronia com `origin/main`)
**Status**: Ready for Review — tudo commitado e enviado; 1 relato do usuário em aberto

## Goal

Manter o app educacional "Teste de Mesa" (executa Python simplificado passo a passo, usado na disciplina HACA09 do IHAC/UFBA). Nesta sessão: corrigir bug da memória, adicionar título "Memória" e botão "Sobre", ampliar o passo de leitura, publicar no GitHub.

## Completed

- [x] Bug: variável criada por atribuição literal (`x = 5`) não aparecia na memória — `827bc46`
- [x] Dois testes desatualizados corrigidos em `test/test-executor.html` — `827bc46`
- [x] Título "Memória" no painel de variáveis + botão "Sobre" com `<dialog>` — `251b402`
- [x] Passo "Ler um valor do teclado e atribuir a uma variável": aceita variável existente ou nova — `b03a4bc`
- [x] Repo público criado: https://github.com/genarocosta/teste-de-mesa
- [x] Histórico reescrito (75 commits) para email noreply do GitHub, force push feito

## Not Yet Done

- [ ] **Usuário relatou "o botão Sobre não está funcionando".** Não reproduzido (ver Current State). Aguardando do usuário: URL usada, navegador, erro no console
- [ ] `test/test-executor.html` nunca rodou até o fim após os ajustes (esperado: `16 passou, 0 falhou`)
- [ ] `test/test-lexer.html` e `test/test-parser.html` não rodados
- [ ] Branch local `backup-pre-email-rewrite` (histórico antigo com `@eviden.com`): apagar só quando o usuário mandar
- [ ] `gabarito_algoritmos_python.md` e `lista_exercicios_algoritmos_python.md` untracked desde antes da sessão; não tocados

## Failed Approaches (Don't Repeat These)

- **Reescrever histórico com `genaro.costa@ufba.br`**: push recusado.
  ```
  ! [remote rejected] main -> main (push declined due to email privacy restrictions)
  ```
  A conta GitHub bloqueia pushes que expõem email cadastrado. Usuário escolheu usar `2650833+genarocosta@users.noreply.github.com`. Não commitar neste repo com `@ufba.br` nem `@eviden.com`: o push falha.
- **Testar no navegador logo após `navigate`**: handlers ainda não estavam ligados (módulos ES carregando) e o resultado pareceu "botão quebrado". Atribuí errado a falha de CDN; o CodeMirror é local (`vendor/codemirror.js`). Esperar o carregamento e usar clique real.
- **Não recolocar literais em `changedVars`** para "consertar" a memória: traz de volta o destaque amarelo em atribuição literal, removido de propósito.

## Key Decisions

| Decision | Rationale |
|----------|-----------|
| Listar variáveis por `Object.keys(step.variables)`, não `changedVars` | `changedVars` = "destacar em amarelo", não "variável existe" |
| `<dialog>` nativo para "Sobre" | Fechar/Esc/backdrop de graça; 1 linha de JS |
| Campo `varOuNova`: `<select>` + opção "➕ Nova variável…" que revela caixa de texto | Mais explícito para iniciantes que `<datalist>` |
| `varOuNova` só no passo `ler` | Foi o pedido; demais passos seguem só com variáveis existentes |
| Email do repo = noreply; global = `genaro.costa@bull.com` | Pedido do usuário + restrição de privacidade do GitHub |
| Commits direto em `main` | Repo só tem `main`; todo o histórico está nela |

## Current State

**Working** (verificado em navegador automatizado com `serve.py`):
- Botão "Sobre": clique real abre dialog centralizado, console sem erros
- Passo de leitura: código vazio + `nota` → `nota = input()`; existente + prompt → `nota = input("N: ")`; nome `2x` não insere; `b` insere
- Faixa "Memória" visível acima das colunas

**Broken / em aberto**: "Sobre" não funciona no navegador do usuário. Hipótese não confirmada: `js/main.js` antigo em cache (HTML novo mostra o botão, handler está no JS novo). Pedido ao usuário: `Cmd+Shift+R` e conferir versão ao lado do título.

**Uncommitted Changes**: nenhuma em arquivos rastreados. Untracked: `HANDOFF.md`, `gabarito_algoritmos_python.md`, `lista_exercicios_algoritmos_python.md`.

## Files to Know

| File | Why It Matters |
|------|----------------|
| `js/executor.js` | Gera `steps`; `changedVars` decidido na linha ~378 |
| `js/memoria.js` | Painel de memória (`#renderVars`) |
| `js/main.js` | Liga tudo; modo impressão duplica lógica de colunas; handler do "Sobre" na linha 295 |
| `js/passos.js` | Painel "Próximos passos": lista `ACOES` + formulário genérico |
| `js/version.js` | Hash curto exibido no cabeçalho |
| `index.html` / `style.css` | Markup e estilos (sem build) |
| `test/*.html` | Testes rodam no navegador |
| `serve.py` | Servidor dev com `Cache-Control: no-cache` |

## Code Context

Step do executor:

```js
{
  line,                 // null nos steps inicial e final
  variables,            // snapshot { Linha, ...vars } em ordem de criação
  changedVars,          // nomes a DESTACAR, não lista de variáveis
  readVars, inputsConsumed, screenOutput,
  explanation, explanationHtml, error, errorMessage,
  isInitial, isFinal
}
```

`steps[0]` é sempre o step inicial (`Linha = null`); primeira linha executada é `steps[1]`.

Ação em `js/passos.js`:

```js
{
  id: 'ler',
  rotulo: 'Ler um valor do teclado e atribuir a uma variável',
  campos: [
    { nome: 'var', rotulo: 'Variável', tipo: 'varOuNova' },   // tipos: 'var' | 'varOuNova' | 'tipo' | 'texto'
    { nome: 'prompt', rotulo: '...', tipo: 'texto', placeholder: '...' },
  ],
  gerar: d => `${d.var} = input(${d.prompt ? JSON.stringify(d.prompt) : ''})`,
  // opcionais: nextIndent, dedent, executar(editor)
}
```

`varOuNova` registra em `inputs[nome]` um objeto com `value` e `focus()` (não um elemento DOM). `value` devolve `''` se o nome novo não casa com `/^[a-zA-Z_]\w*$/`, e o botão Inserir devolve o foco.

Convenção de commit do repo: após cada commit de mudança, um segundo commit atualiza `js/version.js` com o hash curto do anterior:

```bash
H=$(git rev-parse --short HEAD)
echo "export const VERSION = '$H';" > js/version.js
git add js/version.js && git commit -m "chore: atualizar version.js para $H"
```

## Resume Instructions

1. `python3 serve.py` na raiz → `http://localhost:8000` (`file://` não funciona: módulos ES).
2. Conferir versão ao lado do título.
   - Expected: `b03a4bc`
   - Se for outra: cache; `Cmd+Shift+R`
3. Clicar em "Sobre".
   - Expected: dialog com o texto da disciplina HACA09 e botão "Fechar"
   - Se falhar: abrir console, anotar erro; conferir `js/main.js:295` e `#dialog-sobre` em `index.html`
4. Com editor vazio, clicar no primeiro item de "Próximos passos".
   - Expected: só caixa "Nome da nova variável"; digitar `nota` + Inserir → `nota = input()`
5. Abrir `http://localhost:8000/test/test-executor.html`.
   - Expected: `16 passou, 0 falhou`
   - Se falhar: provável teste desatualizado; comparar com o executor antes de mexer no app

## Edge Cases & Error Handling

- Nome novo inválido (`2x`, com espaço) → não insere, foco volta. Sem mensagem visível.
- Palavra reservada (`if`, `while`) como nome novo → passa na validação; não tratado.
- Sem variáveis no código → seletor do `varOuNova` fica oculto, só a caixa de nome.
- Passos com `tipo: 'var'` sem variáveis → mostram "— nenhuma variável no código —" e não inserem.

## Warnings

- Hashes citados nas mensagens `chore: atualizar version.js para <hash>` anteriores a `827bc46` não existem mais (histórico reescrito).
- Force push em `main` já foi feito uma vez com autorização explícita; não repetir sem pedir.
- `genaro.costa@ufba.br` aparece de propósito no dialog "Sobre" (`index.html`), público no repo. Só o autor dos commits usa noreply.
- `.gitignore` ignora `.playwright-mcp/` e `*.png`.
- Usuário prefere respostas curtas (modo caveman) e soluções mínimas (modo ponytail).
