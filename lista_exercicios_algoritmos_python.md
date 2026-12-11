# Lista de Exercícios — Algoritmos em Python

**Disciplina:** Introdução à Programação / Algoritmos
**Linguagem:** Python 3
**Observação geral:** Todas as questões devem ser resolvidas **sem o uso de módulos externos** (sem `import`). Utilize apenas comandos básicos da linguagem: `input()`, `print()`, operadores aritméticos, relacionais e lógicos, conversões de tipo (`int()`, `float()`, `str()`), fatiamento de strings e, quando indicado, estruturas de seleção e repetição.

---

## Seção 1 — Algoritmos Sequenciais
*(apenas entrada, processamento e saída — sem seleção e sem repetição)*

1. Leia o nome do usuário e exiba a mensagem `Olá, <nome>! Bem-vindo(a) ao curso de Python.`
2. Leia dois números inteiros e exiba a soma, a diferença, o produto e o quociente (divisão real) entre eles.
3. Leia um número inteiro e exiba o seu antecessor e o seu sucessor.
4. Leia três notas de um aluno e exiba a média aritmética com duas casas decimais.
5. Leia quatro notas e seus respectivos pesos e exiba a média ponderada.
6. Leia o raio de um círculo e calcule a área e o perímetro (use 3.14159 como valor de π).
7. Leia a base e a altura de um triângulo e exiba a sua área.
8. Leia o lado de um quadrado e exiba o perímetro e a área.
9. Leia uma temperatura em graus Celsius e converta para Fahrenheit (`F = C * 9/5 + 32`).
10. Leia uma temperatura em graus Fahrenheit e converta para Celsius.
11. Leia um valor em reais e a cotação do dólar e exiba quantos dólares podem ser comprados.
12. Leia o salário de um funcionário e exiba o novo salário após um aumento de 15%.
13. Leia o preço de um produto e exiba o valor com desconto de 12%.
14. Leia uma quantidade de dias e converta para anos, meses e dias (considere ano = 365 dias e mês = 30 dias). *Dica: use os operadores `//` e `%`.*
15. Leia uma quantidade total de segundos e exiba o equivalente em horas, minutos e segundos.
16. Leia dois números inteiros e exiba o resto e o quociente inteiro da divisão do primeiro pelo segundo.
17. Leia um número inteiro de três dígitos e exiba a soma dos seus dígitos. *Dica: use `//` e `%`.*
18. Leia um número inteiro de dois dígitos e exiba o número invertido (ex.: 47 → 74).
19. Leia a distância percorrida (km) e o combustível gasto (litros) por um carro e exiba o consumo médio (km/l).
20. Leia o valor da hora de trabalho e a quantidade de horas trabalhadas no mês e exiba o salário bruto.
21. A partir do salário bruto lido, calcule e exiba: o desconto de 11% de INSS, o desconto de 8% de imposto e o salário líquido.
22. Leia a altura de uma pessoa e calcule o seu peso ideal usando a fórmula `peso = 72.7 * altura - 58`.
23. Leia o peso e a altura de uma pessoa e exiba o IMC (`peso / altura²`) com duas casas decimais.
24. Leia dois números reais e exiba a média geométrica entre eles. *Dica: raiz quadrada pode ser calculada com `** 0.5`.*
25. Leia os catetos de um triângulo retângulo e exiba o valor da hipotenusa (Teorema de Pitágoras, sem `import math`).
26. Leia uma frase e exiba: a frase em maiúsculas, em minúsculas e a quantidade de caracteres (use `upper()`, `lower()` e `len()`).
27. Leia o nome completo de uma pessoa e exiba apenas a primeira letra do nome em maiúscula, seguida de um ponto, e o restante do nome (ex.: `Maria Silva` → `M. Silva` — use fatiamento de strings).
28. Leia uma palavra e exiba-a de trás para frente usando fatiamento (`[::-1]`).
29. Leia o ano de nascimento de uma pessoa e o ano atual e exiba a idade que ela completará no ano atual.
30. Leia o valor total de uma compra e exiba o valor de cada parcela em uma compra dividida em 5 vezes sem juros, formatado com duas casas decimais.

---

## Seção 2 — Algoritmos com Seleção
*(comandos sequenciais + `if` / `elif` / `else` — sem repetição)*

1. Leia um número inteiro e informe se ele é **par** ou **ímpar**.
2. Leia um número real e informe se ele é **positivo**, **negativo** ou **zero**.
3. Leia dois números diferentes e exiba o **maior** deles (sem usar a função `max()`).
4. Leia três números diferentes e exiba o **maior** e o **menor**.
5. Leia a idade de uma pessoa e informe se ela é **maior de idade** (18 anos ou mais) ou **menor de idade**.
6. Leia duas notas de um aluno, calcule a média e informe: **Aprovado** (média ≥ 7), **Recuperação** (média entre 4 e 6,9) ou **Reprovado** (média < 4).
7. Leia um número e informe se ele é **divisível por 3 e por 5** ao mesmo tempo.
8. Leia um ano e informe se ele é **bissexto** (divisível por 4 e não por 100, ou divisível por 400).
9. Leia três valores e informe se eles podem formar um **triângulo** (cada lado deve ser menor que a soma dos outros dois). Em caso afirmativo, classifique-o em **equilátero**, **isósceles** ou **escaleno**.
10. Leia o salário de um funcionário e calcule o aumento: 20% para salários até R$ 1.500,00; 15% para salários entre R$ 1.500,01 e R$ 3.000,00; e 10% para salários acima de R$ 3.000,00. Exiba o novo salário.
11. Leia uma letra e informe se ela é **vogal** ou **consoante** (considere apenas letras minúsculas).
12. Leia um número de 1 a 7 e exiba o **dia da semana** correspondente (1 = domingo). Caso o número seja inválido, exiba uma mensagem de erro.
13. Leia um número de 1 a 12 e exiba o **nome do mês** correspondente. Caso o número seja inválido, exiba uma mensagem de erro.
14. Leia dois números e um operador (`+`, `-`, `*` ou `/`) e exiba o resultado da operação. Trate a divisão por zero e o operador inválido.
15. Leia o peso e a altura de uma pessoa, calcule o IMC e classifique: abaixo de 18,5 — **abaixo do peso**; de 18,5 a 24,9 — **peso normal**; de 25 a 29,9 — **sobrepeso**; 30 ou mais — **obesidade**.
16. Leia a hora do dia (0 a 23) e exiba a saudação adequada: **Bom dia** (5 a 11), **Boa tarde** (12 a 17) ou **Boa noite** (demais horários).
17. Leia o valor de uma compra e informe a forma de pagamento com base no valor: até R$ 100,00 — somente à vista; de R$ 100,01 a R$ 500,00 — até 3x sem juros; acima de R$ 500,00 — até 10x sem juros. Exiba também o valor da parcela máxima possível.
18. Leia três números e exiba-os em **ordem crescente** (sem usar `sorted()`).
19. Leia o número de um mês e informe **quantos dias** ele possui (considere fevereiro com 28 dias).
20. Leia a quantidade de quilômetros percorridos e a quantidade de dias de aluguel de um carro. Calcule o valor a pagar: R$ 60,00 por dia e R$ 0,15 por km. Se o total ultrapassar R$ 400,00, conceda 10% de desconto.
21. Leia a idade de um nadador e classifique-o: 5 a 7 anos — **infantil A**; 8 a 10 — **infantil B**; 11 a 13 — **juvenil A**; 14 a 17 — **juvenil B**; 18 ou mais — **adulto**.
22. Leia dois números e informe se o primeiro é **múltiplo** do segundo.
23. Leia um número inteiro e informe se ele possui **3 dígitos** (está entre 100 e 999, em módulo).
24. Leia o consumo mensal de energia (kWh) e calcule a conta: até 100 kWh — R$ 0,60 por kWh; de 101 a 300 — R$ 0,75 por kWh sobre o total; acima de 300 — R$ 0,90 por kWh sobre o total.
25. Leia o sexo (`M`/`F`), a altura e calcule o peso ideal: homens — `72.7 * altura - 58`; mulheres — `62.1 * altura - 44.7`. Trate entrada inválida.
26. Leia o valor do saque desejado em um caixa eletrônico (entre R$ 10 e R$ 600) e informe se o valor é válido, sabendo que o caixa só possui notas de R$ 10 (ou seja, o valor deve ser múltiplo de 10).
27. Leia uma palavra e informe se ela é um **palíndromo** (lê-se igual de trás para frente — compare a string com sua versão invertida via fatiamento).
28. Leia as coordenadas `x` e `y` de um ponto e informe em qual **quadrante** do plano cartesiano ele se encontra, ou se está sobre um dos eixos ou na origem.
29. Leia a velocidade de um veículo e o limite da via. Se houver excesso, calcule a multa: R$ 100,00 para excesso de até 20% do limite e R$ 250,00 para excesso superior a 20%. Caso contrário, exiba que o motorista está dentro do limite.
30. Leia o ano de fabricação de um carro e o ano atual. Se o carro tiver mais de 20 anos, informe que ele é **antigo**; caso contrário, informe que é **novo**. Exiba também a idade do carro.

---

## Seção 3 — Algoritmos com Repetição
*(comandos sequenciais + seleção + `for` / `while`)*

1. Exiba os números de 1 a 100 na tela.
2. Exiba todos os números **pares** entre 0 e 50.
3. Leia um número inteiro positivo `n` e exiba a contagem regressiva de `n` até 0.
4. Leia 10 números e exiba a **soma** e a **média** deles.
5. Leia um número inteiro e exiba a sua **tabuada** (de 1 a 10).
6. Leia um número inteiro positivo e calcule o seu **fatorial** (sem usar `math.factorial`).
7. Leia 8 números e informe **quantos são pares** e **quantos são ímpares**.
8. Leia 6 números e exiba o **maior** e o **menor** deles (sem usar `max()` e `min()`).
9. Leia números até que o usuário digite **0** e, ao final, exiba a soma de todos os valores lidos.
10. Leia a idade de várias pessoas até que seja digitada uma idade negativa. Ao final, exiba a quantidade de pessoas e a média das idades.
11. Calcule e exiba a soma dos números de 1 a 1000 que são múltiplos de 3 ou de 5.
12. Leia um número inteiro positivo e informe se ele é **primo**.
13. Exiba todos os números **primos** entre 2 e 100.
14. Leia um número `n` e exiba os `n` primeiros termos da **sequência de Fibonacci**.
15. Leia um número inteiro e exiba a **soma dos seus dígitos** (use `//` e `%` em um laço).
16. Leia um número inteiro e exiba-o **invertido** (ex.: 1234 → 4321), sem converter para string.
17. Leia uma frase e conte **quantas vogais** ela possui (percorra a string com um laço).
18. Leia uma palavra e informe se ela é um **palíndromo**, comparando caractere a caractere com um laço (sem usar `[::-1]`).
19. Leia dois números inteiros e exiba todos os números no intervalo entre eles (em ordem crescente, independentemente da ordem de digitação).
20. Leia o valor de um investimento inicial e a taxa de juros mensal. Exiba o saldo ao final de cada um dos 12 meses (juros compostos calculados em laço).
21. Uma cidade A tem 80.000 habitantes e cresce 3% ao ano; uma cidade B tem 200.000 habitantes e cresce 1,5% ao ano. Calcule em **quantos anos** a população de A ultrapassará a de B.
22. Leia 5 pares de valores (código do produto e quantidade vendida) e, ao final, exiba o total de itens vendidos.
23. Simule um **caixa eletrônico**: leia um valor de saque e exiba a quantidade de notas de R$ 100, R$ 50, R$ 10 e R$ 1 necessárias, usando o menor número possível de notas. *(Pode ser resolvido com laço de subtração ou com `//` e `%` dentro de uma estrutura repetitiva para vários saques até o usuário digitar 0.)*
24. Implemente um **jogo de adivinhação**: defina um número "secreto" fixo no código e peça palpites ao usuário até que ele acerte, informando a cada tentativa se o palpite é maior ou menor que o número secreto. Ao final, exiba o número de tentativas.
25. Leia as notas de uma turma até que seja digitada uma nota negativa. Exiba: a maior nota, a menor nota, a média da turma e quantos alunos ficaram com nota acima da média. *Dica: armazene as notas em uma lista.*
26. Leia dois números inteiros positivos e calcule o **MDC** (máximo divisor comum) usando o algoritmo de Euclides com `while`.
27. Calcule uma aproximação de π usando os 1000 primeiros termos da série de Leibniz: `π ≈ 4 * (1 - 1/3 + 1/5 - 1/7 + ...)`.
28. Leia um número inteiro positivo e exiba todos os seus **divisores**. Informe ao final se o número é **perfeito** (igual à soma de seus divisores próprios, ex.: 6 = 1 + 2 + 3).
29. Leia uma frase e conte quantas **palavras** ela possui, percorrendo a string e contando os espaços (sem usar `split()`).
30. Implemente um **menu interativo** que se repete até o usuário escolher a opção de sair. Opções: (1) somar dois números, (2) verificar se um número é par, (3) calcular o fatorial de um número, (0) sair. Use `while` para o menu e seleção para as opções.

---

### Orientações para resolução

- Teste cada programa com pelo menos **três entradas diferentes**, incluindo casos extremos (zero, negativos, valores no limite das faixas).
- Utilize nomes de variáveis **significativos** (ex.: `media`, `salario_liquido`, em vez de `x`, `y`).
- Formate valores monetários e médias com duas casas decimais usando f-strings: `f"{valor:.2f}"`.
- Lembre-se: **nenhuma questão requer `import`** — raiz quadrada pode ser feita com `** 0.5` e arredondamentos com `round()`.
