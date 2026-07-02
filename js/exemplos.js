export const EXEMPLOS = [
  // ── Seção 1: Sequencial ──────────────────────────────────────────────────
  {
    titulo: 'Saudar usuário',
    secao: 'Sequencial',
    entradas: ['Carlos'],
    codigo: `# Leia o nome do usuário e exiba uma mensagem de boas-vindas.
nome = input("Seu nome: ")
print(f"Olá, {nome}! Bem-vindo(a) ao curso de Python.")`,
  },
  {
    titulo: 'Operações entre dois números',
    secao: 'Sequencial',
    entradas: ['10', '3'],
    codigo: `# Leia dois números inteiros e exiba a soma, a diferença,
# o produto e o quociente (divisão real) entre eles.
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
print(f"Soma: {a + b}")
print(f"Diferença: {a - b}")
print(f"Produto: {a * b}")
print(f"Quociente: {a / b}")`,
  },
  {
    titulo: 'Média aritmética de três notas',
    secao: 'Sequencial',
    entradas: ['7', '8', '9'],
    codigo: `# Leia três notas de um aluno e exiba a média aritmética.
n1 = float(input("Nota 1: "))
n2 = float(input("Nota 2: "))
n3 = float(input("Nota 3: "))
media = (n1 + n2 + n3) / 3
print("Média: %.2f" % media)`,
  },
  {
    titulo: 'Celsius para Fahrenheit',
    secao: 'Sequencial',
    entradas: ['100'],
    codigo: `# Leia uma temperatura em graus Celsius e converta para Fahrenheit.
# Fórmula: F = C * 9/5 + 32
c = float(input("Temperatura em Celsius: "))
f = c * 9 / 5 + 32
print(f"{c}°C = {f}°F")`,
  },
  {
    titulo: 'Converter segundos',
    secao: 'Sequencial',
    entradas: ['3661'],
    codigo: `# Leia um total de segundos e exiba em horas, minutos e segundos.
total = int(input("Segundos: "))
h = int(total / 3600)
m = int((total % 3600) / 60)
s = total % 60
print(f"{h}h {m}min {s}s")`,
  },
  {
    titulo: 'Aumento de salário (15%)',
    secao: 'Sequencial',
    entradas: ['2000'],
    codigo: `# Leia o salário de um funcionário e exiba o novo salário
# após um aumento de 15%.
salario = float(input("Salário atual: "))
novo = salario * 1.15
print("Novo salário: R$ %.2f" % novo)`,
  },
  {
    titulo: 'Hipotenusa (Pitágoras)',
    secao: 'Sequencial',
    entradas: ['3', '4'],
    codigo: `# Leia os catetos de um triângulo retângulo e exiba a hipotenusa.
# Teorema de Pitágoras: h = sqrt(a² + b²)
a = float(input("Cateto a: "))
b = float(input("Cateto b: "))
h = (a ** 2 + b ** 2) ** 0.5
print("Hipotenusa: %.4f" % h)`,
  },
  {
    titulo: 'IMC',
    secao: 'Sequencial',
    entradas: ['70', '1.75'],
    codigo: `# Leia o peso e a altura de uma pessoa e exiba o IMC.
# IMC = peso / altura²
peso = float(input("Peso (kg): "))
altura = float(input("Altura (m): "))
imc = peso / altura ** 2
print("IMC: %.2f" % imc)`,
  },

  // ── Seção 2: Seleção ─────────────────────────────────────────────────────
  {
    titulo: 'Par ou ímpar',
    secao: 'Seleção',
    entradas: ['7'],
    codigo: `# Leia um número inteiro e informe se ele é par ou ímpar.
n = int(input("Digite um número: "))
if n % 2 == 0:
    print(f"{n} é par")
else:
    print(f"{n} é ímpar")`,
  },
  {
    titulo: 'Maior de dois números',
    secao: 'Seleção',
    entradas: ['15', '8'],
    codigo: `# Leia dois números diferentes e exiba o maior deles.
a = int(input("Primeiro número: "))
b = int(input("Segundo número: "))
if a > b:
    print(f"Maior: {a}")
else:
    print(f"Maior: {b}")`,
  },
  {
    titulo: 'Maior de três números',
    secao: 'Seleção',
    entradas: ['15', '8', '23'],
    codigo: `# Leia três números e exiba o maior deles.
a = int(input("A: "))
b = int(input("B: "))
c = int(input("C: "))
if a >= b and a >= c:
    print(f"Maior: {a}")
elif b >= c:
    print(f"Maior: {b}")
else:
    print(f"Maior: {c}")`,
  },
  {
    titulo: 'Aprovação escolar',
    secao: 'Seleção',
    entradas: ['6', '8'],
    codigo: `# Leia duas notas, calcule a média e informe o resultado.
# Aprovado: média >= 7 | Recuperação: 4 a 6.9 | Reprovado: < 4
n1 = float(input("Nota 1: "))
n2 = float(input("Nota 2: "))
media = (n1 + n2) / 2
print("Média: %.1f" % media)
if media >= 7:
    print("Aprovado")
elif media >= 4:
    print("Recuperação")
else:
    print("Reprovado")`,
  },
  {
    titulo: 'Equação do 2° grau',
    secao: 'Seleção',
    entradas: ['1', '-5', '6'],
    codigo: `# Resolva a equação ax² + bx + c = 0.
# Δ = b² - 4ac
a = float(input("a: "))
b = float(input("b: "))
c = float(input("c: "))
delta = b ** 2 - 4 * a * c
if delta < 0:
    print("Sem raízes reais")
elif delta == 0:
    x = -b / (2 * a)
    print(f"Raiz única: {x}")
else:
    x1 = (-b + delta ** 0.5) / (2 * a)
    x2 = (-b - delta ** 0.5) / (2 * a)
    print(f"x1 = {x1}")
    print(f"x2 = {x2}")`,
  },
  {
    titulo: 'Ano bissexto',
    secao: 'Seleção',
    entradas: ['2024'],
    codigo: `# Leia um ano e informe se ele é bissexto.
# Bissexto: divisível por 4 e não por 100, ou divisível por 400.
ano = int(input("Ano: "))
if (ano % 4 == 0 and ano % 100 != 0) or ano % 400 == 0:
    print(f"{ano} é bissexto")
else:
    print(f"{ano} não é bissexto")`,
  },
  {
    titulo: 'Classificação do IMC',
    secao: 'Seleção',
    entradas: ['85', '1.70'],
    codigo: `# Leia peso e altura, calcule o IMC e classifique.
# < 18.5: abaixo do peso | 18.5-24.9: normal
# 25-29.9: sobrepeso     | >= 30: obesidade
peso = float(input("Peso (kg): "))
altura = float(input("Altura (m): "))
imc = peso / altura ** 2
print("IMC: %.2f" % imc)
if imc < 18.5:
    print("Abaixo do peso")
elif imc < 25:
    print("Peso normal")
elif imc < 30:
    print("Sobrepeso")
else:
    print("Obesidade")`,
  },
  {
    titulo: 'Saudação por hora do dia',
    secao: 'Seleção',
    entradas: ['14'],
    codigo: `# Leia a hora do dia (0 a 23) e exiba a saudação adequada.
# Bom dia: 5-11 | Boa tarde: 12-17 | Boa noite: demais
hora = int(input("Hora (0-23): "))
if hora >= 5 and hora <= 11:
    print("Bom dia!")
elif hora >= 12 and hora <= 17:
    print("Boa tarde!")
else:
    print("Boa noite!")`,
  },
  {
    titulo: 'Velocidade e multa',
    secao: 'Seleção',
    entradas: ['80', '60'],
    codigo: `# Leia a velocidade de um veículo e o limite da via.
# Excesso <= 20% do limite: R$ 100 | > 20%: R$ 250
velocidade = float(input("Velocidade (km/h): "))
limite = float(input("Limite da via (km/h): "))
if velocidade <= limite:
    print("Dentro do limite")
else:
    excesso = velocidade - limite
    if excesso <= limite * 0.20:
        print("Multa: R$ 100,00")
    else:
        print("Multa: R$ 250,00")`,
  },

  // ── Seção 3: Repetição ───────────────────────────────────────────────────
  {
    titulo: 'Tabuada',
    secao: 'Repetição',
    entradas: ['7'],
    codigo: `# Leia um número inteiro e exiba a sua tabuada (de 1 a 10).
n = int(input("Número: "))
i = 1
while i <= 10:
    print(f"{n} x {i} = {n * i}")
    i = i + 1`,
  },
  {
    titulo: 'Fatorial',
    secao: 'Repetição',
    entradas: ['5'],
    codigo: `# Leia um número inteiro positivo e calcule o seu fatorial.
n = int(input("Número: "))
fat = 1
i = 1
while i <= n:
    fat = fat * i
    i = i + 1
print(f"{n}! = {fat}")`,
  },
  {
    titulo: 'Fibonacci',
    secao: 'Repetição',
    entradas: ['7'],
    codigo: `# Leia n e exiba os n primeiros termos da sequência de Fibonacci.
n = int(input("Quantos termos: "))
a = 0
b = 1
i = 1
while i <= n:
    print(f"Termo {i}: {a}")
    temp = a + b
    a = b
    b = temp
    i = i + 1`,
  },
  {
    titulo: 'Soma até digitar zero',
    secao: 'Repetição',
    entradas: ['5', '3', '2', '0'],
    codigo: `# Leia números até que o usuário digite 0 e exiba a soma.
soma = 0
n = int(input("Número (0 para parar): "))
while n != 0:
    soma = soma + n
    n = int(input("Número (0 para parar): "))
print(f"Soma: {soma}")`,
  },
  {
    titulo: 'Verificar número primo',
    secao: 'Repetição',
    entradas: ['17'],
    codigo: `# Leia um número inteiro positivo e informe se ele é primo.
n = int(input("Número: "))
if n < 2:
    print("Não é primo")
else:
    i = 2
    primo = 1
    while i * i <= n:
        if n % i == 0:
            primo = 0
        i = i + 1
    if primo == 1:
        print(f"{n} é primo")
    else:
        print(f"{n} não é primo")`,
  },
  {
    titulo: 'MDC (Algoritmo de Euclides)',
    secao: 'Repetição',
    entradas: ['48', '18'],
    codigo: `# Leia dois números inteiros positivos e calcule o MDC
# usando o algoritmo de Euclides com while.
a = int(input("Número a: "))
b = int(input("Número b: "))
while b != 0:
    resto = a % b
    a = b
    b = resto
print(f"MDC: {a}")`,
  },
  {
    titulo: 'Crescimento populacional',
    secao: 'Repetição',
    entradas: [],
    codigo: `# Cidade A: 80.000 hab, cresce 3% ao ano.
# Cidade B: 200.000 hab, cresce 1,5% ao ano.
# Em quantos anos A ultrapassa B?
pop_a = 80000
pop_b = 200000
anos = 0
while pop_a <= pop_b:
    pop_a = pop_a * 1.03
    pop_b = pop_b * 1.015
    anos = anos + 1
print(f"A ultrapassa B em {anos} anos")`,
  },
  {
    titulo: 'Jogo de adivinhação',
    secao: 'Repetição',
    entradas: ['20', '60', '42'],
    codigo: `# Jogo de adivinhação: o número secreto é 42.
# O jogador tenta adivinhar até acertar.
secreto = 42
tentativas = 0
palpite = int(input("Seu palpite (1-100): "))
while palpite != secreto:
    tentativas = tentativas + 1
    if palpite < secreto:
        print("Maior! Tente de novo.")
    else:
        print("Menor! Tente de novo.")
    palpite = int(input("Seu palpite (1-100): "))
tentativas = tentativas + 1
print(f"Acertou em {tentativas} tentativas!")`,
  },
  {
    titulo: 'Contagem regressiva',
    secao: 'Repetição',
    entradas: ['5'],
    codigo: `# Leia um número inteiro positivo n e exiba
# a contagem regressiva de n até 0.
n = int(input("Início da contagem: "))
while n >= 0:
    print(n)
    n = n - 1
print("Fim!")`,
  },
];
