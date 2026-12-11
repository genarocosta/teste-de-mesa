# Gabarito — Lista de Exercícios de Algoritmos em Python

**Material de apoio para teste de mesa.**
Para cada questão há: o **código-fonte** da solução e um bloco **Entradas de teste** com os valores que devem ser digitados (em ordem), seguidos do resultado esperado.

> Como usar no teste de mesa: monte uma tabela com as variáveis do programa, "digite" mentalmente as entradas indicadas, execute o código linha a linha anotando o valor de cada variável e confira se a saída bate com o **Esperado**.

---

## Seção 1 — Algoritmos Sequenciais

### 1.1 — Saudação
```python
nome = input("Digite seu nome: ")
print(f"Olá, {nome}! Bem-vindo(a) ao curso de Python.")
```
**Entradas de teste:** `Ana`
**Esperado:** `Olá, Ana! Bem-vindo(a) ao curso de Python.`

---

### 1.2 — Quatro operações
```python
a = int(input("1º número: "))
b = int(input("2º número: "))
print("Soma:", a + b)
print("Diferença:", a - b)
print("Produto:", a * b)
print("Quociente:", a / b)
```
**Entradas de teste:** `10` e `4`
**Esperado:** Soma: 14 | Diferença: 6 | Produto: 40 | Quociente: 2.5

---

### 1.3 — Antecessor e sucessor
```python
n = int(input("Número: "))
print("Antecessor:", n - 1)
print("Sucessor:", n + 1)
```
**Entradas de teste:** `7`
**Esperado:** Antecessor: 6 | Sucessor: 8

---

### 1.4 — Média de três notas
```python
n1 = float(input("Nota 1: "))
n2 = float(input("Nota 2: "))
n3 = float(input("Nota 3: "))
media = (n1 + n2 + n3) / 3
print(f"Média: {media:.2f}")
```
**Entradas de teste:** `7`, `8` e `9`
**Esperado:** Média: 8.00

---

### 1.5 — Média ponderada
```python
n1 = float(input("Nota 1: "))
p1 = float(input("Peso 1: "))
n2 = float(input("Nota 2: "))
p2 = float(input("Peso 2: "))
n3 = float(input("Nota 3: "))
p3 = float(input("Peso 3: "))
n4 = float(input("Nota 4: "))
p4 = float(input("Peso 4: "))
media = (n1*p1 + n2*p2 + n3*p3 + n4*p4) / (p1 + p2 + p3 + p4)
print(f"Média ponderada: {media:.2f}")
```
**Entradas de teste:** `8` peso `1`, `6` peso `2`, `7` peso `3`, `9` peso `4`
**Esperado:** Média ponderada: 7.70

---

### 1.6 — Área e perímetro do círculo
```python
raio = float(input("Raio: "))
area = 3.14159 * raio ** 2
perimetro = 2 * 3.14159 * raio
print(f"Área: {area:.2f}")
print(f"Perímetro: {perimetro:.2f}")
```
**Entradas de teste:** `5`
**Esperado:** Área: 78.54 | Perímetro: 31.42

---

### 1.7 — Área do triângulo
```python
base = float(input("Base: "))
altura = float(input("Altura: "))
print(f"Área: {base * altura / 2:.2f}")
```
**Entradas de teste:** `6` e `4`
**Esperado:** Área: 12.00

---

### 1.8 — Perímetro e área do quadrado
```python
lado = float(input("Lado: "))
print("Perímetro:", 4 * lado)
print("Área:", lado ** 2)
```
**Entradas de teste:** `5`
**Esperado:** Perímetro: 20.0 | Área: 25.0

---

### 1.9 — Celsius para Fahrenheit
```python
c = float(input("Temperatura em °C: "))
f = c * 9/5 + 32
print(f"{c}°C = {f}°F")
```
**Entradas de teste:** `30`
**Esperado:** 30.0°C = 86.0°F

---

### 1.10 — Fahrenheit para Celsius
```python
f = float(input("Temperatura em °F: "))
c = (f - 32) * 5/9
print(f"{f}°F = {c:.2f}°C")
```
**Entradas de teste:** `86`
**Esperado:** 86.0°F = 30.00°C

---

### 1.11 — Conversão reais para dólares
```python
reais = float(input("Valor em reais: "))
cotacao = float(input("Cotação do dólar: "))
print(f"Você pode comprar US$ {reais / cotacao:.2f}")
```
**Entradas de teste:** `1000` e `5`
**Esperado:** Você pode comprar US$ 200.00

---

### 1.12 — Aumento de salário (15%)
```python
salario = float(input("Salário: "))
print(f"Novo salário: {salario * 1.15:.2f}")
```
**Entradas de teste:** `2000`
**Esperado:** Novo salário: 2300.00

---

### 1.13 — Desconto de 12%
```python
preco = float(input("Preço: "))
print(f"Com desconto: {preco * 0.88:.2f}")
```
**Entradas de teste:** `250`
**Esperado:** Com desconto: 220.00

---

### 1.14 — Dias em anos, meses e dias
```python
dias = int(input("Quantidade de dias: "))
anos = dias // 365
resto = dias % 365
meses = resto // 30
dias_rest = resto % 30
print(f"{anos} ano(s), {meses} mês(es) e {dias_rest} dia(s)")
```
**Entradas de teste:** `400`
**Esperado:** 1 ano(s), 1 mês(es) e 5 dia(s)

---

### 1.15 — Segundos em horas, minutos e segundos
```python
total = int(input("Total de segundos: "))
h = total // 3600
m = (total % 3600) // 60
s = total % 60
print(f"{h}h {m}min {s}s")
```
**Entradas de teste:** `3661`
**Esperado:** 1h 1min 1s

---

### 1.16 — Quociente e resto
```python
a = int(input("Dividendo: "))
b = int(input("Divisor: "))
print("Quociente inteiro:", a // b)
print("Resto:", a % b)
```
**Entradas de teste:** `17` e `5`
**Esperado:** Quociente inteiro: 3 | Resto: 2

---

### 1.17 — Soma dos dígitos (3 dígitos)
```python
n = int(input("Número de 3 dígitos: "))
c = n // 100
d = (n // 10) % 10
u = n % 10
print("Soma dos dígitos:", c + d + u)
```
**Entradas de teste:** `123`
**Esperado:** Soma dos dígitos: 6

---

### 1.18 — Inverter número de 2 dígitos
```python
n = int(input("Número de 2 dígitos: "))
d = n // 10
u = n % 10
print("Invertido:", u * 10 + d)
```
**Entradas de teste:** `47`
**Esperado:** Invertido: 74

---

### 1.19 — Consumo médio
```python
km = float(input("Distância (km): "))
litros = float(input("Combustível (litros): "))
print(f"Consumo: {km / litros:.2f} km/l")
```
**Entradas de teste:** `300` e `25`
**Esperado:** Consumo: 12.00 km/l

---

### 1.20 — Salário bruto
```python
valor_hora = float(input("Valor da hora: "))
horas = float(input("Horas trabalhadas: "))
print(f"Salário bruto: {valor_hora * horas:.2f}")
```
**Entradas de teste:** `25` e `160`
**Esperado:** Salário bruto: 4000.00

---

### 1.21 — Descontos sobre o salário
```python
bruto = float(input("Salário bruto: "))
inss = bruto * 0.11
imposto = bruto * 0.08
liquido = bruto - inss - imposto
print(f"INSS: {inss:.2f}")
print(f"Imposto: {imposto:.2f}")
print(f"Salário líquido: {liquido:.2f}")
```
**Entradas de teste:** `3000`
**Esperado:** INSS: 330.00 | Imposto: 240.00 | Salário líquido: 2430.00

---

### 1.22 — Peso ideal
```python
altura = float(input("Altura (m): "))
print(f"Peso ideal: {72.7 * altura - 58:.2f}")
```
**Entradas de teste:** `1.70`
**Esperado:** Peso ideal: 65.59

---

### 1.23 — IMC
```python
peso = float(input("Peso (kg): "))
altura = float(input("Altura (m): "))
print(f"IMC: {peso / altura ** 2:.2f}")
```
**Entradas de teste:** `70` e `1.75`
**Esperado:** IMC: 22.86

---

### 1.24 — Média geométrica
```python
a = float(input("1º número: "))
b = float(input("2º número: "))
print(f"Média geométrica: {(a * b) ** 0.5:.2f}")
```
**Entradas de teste:** `4` e `9`
**Esperado:** Média geométrica: 6.00

---

### 1.25 — Hipotenusa
```python
cat1 = float(input("Cateto 1: "))
cat2 = float(input("Cateto 2: "))
print(f"Hipotenusa: {(cat1**2 + cat2**2) ** 0.5:.2f}")
```
**Entradas de teste:** `3` e `4`
**Esperado:** Hipotenusa: 5.00

---

### 1.26 — Manipulação de frase
```python
frase = input("Digite uma frase: ")
print("Maiúsculas:", frase.upper())
print("Minúsculas:", frase.lower())
print("Caracteres:", len(frase))
```
**Entradas de teste:** `Olá Mundo`
**Esperado:** Maiúsculas: OLÁ MUNDO | Minúsculas: olá mundo | Caracteres: 9

---

### 1.27 — Abreviação do nome
```python
nome = input("Nome completo: ")
inicial = nome[0].upper()
pos_espaco = nome.find(" ")
sobrenome = nome[pos_espaco + 1:]
print(f"{inicial}. {sobrenome}")
```
**Entradas de teste:** `Maria Silva`
**Esperado:** M. Silva

---

### 1.28 — Palavra invertida (fatiamento)
```python
palavra = input("Digite uma palavra: ")
print("Invertida:", palavra[::-1])
```
**Entradas de teste:** `python`
**Esperado:** Invertida: nohtyp

---

### 1.29 — Idade no ano atual
```python
nascimento = int(input("Ano de nascimento: "))
atual = int(input("Ano atual: "))
print("Idade:", atual - nascimento)
```
**Entradas de teste:** `2000` e `2026`
**Esperado:** Idade: 26

---

### 1.30 — Valor da parcela
```python
total = float(input("Valor total: "))
print(f"5x de {total / 5:.2f}")
```
**Entradas de teste:** `1000`
**Esperado:** 5x de 200.00

---

## Seção 2 — Algoritmos com Seleção

### 2.1 — Par ou ímpar
```python
n = int(input("Número: "))
if n % 2 == 0:
    print("Par")
else:
    print("Ímpar")
```
**Entradas de teste:** `7` → `Ímpar` | `10` → `Par`

---

### 2.2 — Positivo, negativo ou zero
```python
n = float(input("Número: "))
if n > 0:
    print("Positivo")
elif n < 0:
    print("Negativo")
else:
    print("Zero")
```
**Entradas de teste:** `-3` → `Negativo` | `0` → `Zero` | `5` → `Positivo`

---

### 2.3 — Maior de dois
```python
a = int(input("1º número: "))
b = int(input("2º número: "))
if a > b:
    print("Maior:", a)
else:
    print("Maior:", b)
```
**Entradas de teste:** `8` e `12`
**Esperado:** Maior: 12

---

### 2.4 — Maior e menor de três
```python
a = int(input("1º: "))
b = int(input("2º: "))
c = int(input("3º: "))
maior = a
if b > maior:
    maior = b
if c > maior:
    maior = c
menor = a
if b < menor:
    menor = b
if c < menor:
    menor = c
print("Maior:", maior, "Menor:", menor)
```
**Entradas de teste:** `5`, `9`, `2`
**Esperado:** Maior: 9 Menor: 2

---

### 2.5 — Maior ou menor de idade
```python
idade = int(input("Idade: "))
if idade >= 18:
    print("Maior de idade")
else:
    print("Menor de idade")
```
**Entradas de teste:** `16` → `Menor de idade` | `21` → `Maior de idade`

---

### 2.6 — Situação do aluno
```python
n1 = float(input("Nota 1: "))
n2 = float(input("Nota 2: "))
media = (n1 + n2) / 2
if media >= 7:
    print("Aprovado")
elif media >= 4:
    print("Recuperação")
else:
    print("Reprovado")
```
**Entradas de teste:** `8` e `6` → `Aprovado` | `5` e `4` → `Recuperação` | `2` e `3` → `Reprovado`

---

### 2.7 — Divisível por 3 e por 5
```python
n = int(input("Número: "))
if n % 3 == 0 and n % 5 == 0:
    print("Divisível por 3 e por 5")
else:
    print("Não é divisível por ambos")
```
**Entradas de teste:** `30` → divisível | `12` → não

---

### 2.8 — Ano bissexto
```python
ano = int(input("Ano: "))
if (ano % 4 == 0 and ano % 100 != 0) or (ano % 400 == 0):
    print("Bissexto")
else:
    print("Não é bissexto")
```
**Entradas de teste:** `2024` → Bissexto | `1900` → Não | `2000` → Bissexto

---

### 2.9 — Classificação de triângulo
```python
a = float(input("Lado a: "))
b = float(input("Lado b: "))
c = float(input("Lado c: "))
if a < b + c and b < a + c and c < a + b:
    if a == b and b == c:
        print("Equilátero")
    elif a == b or b == c or a == c:
        print("Isósceles")
    else:
        print("Escaleno")
else:
    print("Não forma triângulo")
```
**Entradas de teste:** `3,3,3` → Equilátero | `5,5,8` → Isósceles | `3,4,5` → Escaleno | `1,2,10` → Não forma

---

### 2.10 — Aumento por faixa salarial
```python
salario = float(input("Salário: "))
if salario <= 1500:
    novo = salario * 1.20
elif salario <= 3000:
    novo = salario * 1.15
else:
    novo = salario * 1.10
print(f"Novo salário: {novo:.2f}")
```
**Entradas de teste:** `1000` → 1200.00 | `2000` → 2300.00 | `5000` → 5500.00

---

### 2.11 — Vogal ou consoante
```python
letra = input("Digite uma letra: ")
if letra in "aeiou":
    print("Vogal")
else:
    print("Consoante")
```
**Entradas de teste:** `a` → Vogal | `b` → Consoante

---

### 2.12 — Dia da semana
```python
n = int(input("Número (1 a 7): "))
if n == 1:
    print("Domingo")
elif n == 2:
    print("Segunda-feira")
elif n == 3:
    print("Terça-feira")
elif n == 4:
    print("Quarta-feira")
elif n == 5:
    print("Quinta-feira")
elif n == 6:
    print("Sexta-feira")
elif n == 7:
    print("Sábado")
else:
    print("Número inválido")
```
**Entradas de teste:** `1` → Domingo | `7` → Sábado | `9` → Número inválido

---

### 2.13 — Nome do mês
```python
n = int(input("Número do mês (1 a 12): "))
if n == 1:
    print("Janeiro")
elif n == 2:
    print("Fevereiro")
elif n == 3:
    print("Março")
elif n == 4:
    print("Abril")
elif n == 5:
    print("Maio")
elif n == 6:
    print("Junho")
elif n == 7:
    print("Julho")
elif n == 8:
    print("Agosto")
elif n == 9:
    print("Setembro")
elif n == 10:
    print("Outubro")
elif n == 11:
    print("Novembro")
elif n == 12:
    print("Dezembro")
else:
    print("Mês inválido")
```
**Entradas de teste:** `3` → Março | `12` → Dezembro | `13` → Mês inválido

---

### 2.14 — Calculadora
```python
a = float(input("1º número: "))
b = float(input("2º número: "))
op = input("Operador (+ - * /): ")
if op == "+":
    print(a + b)
elif op == "-":
    print(a - b)
elif op == "*":
    print(a * b)
elif op == "/":
    if b != 0:
        print(a / b)
    else:
        print("Divisão por zero!")
else:
    print("Operador inválido")
```
**Entradas de teste:** `6`, `2`, `/` → 3.0 | `6`, `0`, `/` → Divisão por zero! | `6`, `2`, `%` → Operador inválido

---

### 2.15 — Classificação por IMC
```python
peso = float(input("Peso: "))
altura = float(input("Altura: "))
imc = peso / altura ** 2
if imc < 18.5:
    print("Abaixo do peso")
elif imc < 25:
    print("Peso normal")
elif imc < 30:
    print("Sobrepeso")
else:
    print("Obesidade")
```
**Entradas de teste:** `70` e `1.75` → Peso normal | `100` e `1.70` → Obesidade

---

### 2.16 — Saudação por horário
```python
hora = int(input("Hora (0 a 23): "))
if 5 <= hora <= 11:
    print("Bom dia")
elif 12 <= hora <= 17:
    print("Boa tarde")
else:
    print("Boa noite")
```
**Entradas de teste:** `8` → Bom dia | `14` → Boa tarde | `22` → Boa noite

---

### 2.17 — Forma de pagamento
```python
valor = float(input("Valor da compra: "))
if valor <= 100:
    print("Somente à vista")
elif valor <= 500:
    print(f"Até 3x sem juros de {valor / 3:.2f}")
else:
    print(f"Até 10x sem juros de {valor / 10:.2f}")
```
**Entradas de teste:** `80` → à vista | `300` → 3x de 100.00 | `1000` → 10x de 100.00

---

### 2.18 — Ordem crescente de três
```python
a = float(input("1º: "))
b = float(input("2º: "))
c = float(input("3º: "))
if a > b:
    a, b = b, a
if b > c:
    b, c = c, b
if a > b:
    a, b = b, a
print(a, b, c)
```
**Entradas de teste:** `5`, `2`, `8`
**Esperado:** 2.0 5.0 8.0

---

### 2.19 — Dias do mês
```python
mes = int(input("Mês (1 a 12): "))
if mes == 2:
    print("28 dias")
elif mes in (4, 6, 9, 11):
    print("30 dias")
elif 1 <= mes <= 12:
    print("31 dias")
else:
    print("Mês inválido")
```
**Entradas de teste:** `2` → 28 | `4` → 30 | `1` → 31 | `15` → inválido

---

### 2.20 — Aluguel de carro
```python
km = float(input("Km percorridos: "))
dias = int(input("Dias de aluguel: "))
total = dias * 60 + km * 0.15
if total > 400:
    total = total * 0.90
print(f"Total a pagar: {total:.2f}")
```
**Entradas de teste:** `100` e `2` → 135.00 | `1000` e `5` → (300+150)=450 → 405.00

---

### 2.21 — Categoria do nadador
```python
idade = int(input("Idade: "))
if 5 <= idade <= 7:
    print("Infantil A")
elif idade <= 10:
    print("Infantil B")
elif idade <= 13:
    print("Juvenil A")
elif idade <= 17:
    print("Juvenil B")
else:
    print("Adulto")
```
**Entradas de teste:** `6` → Infantil A | `9` → Infantil B | `12` → Juvenil A | `16` → Juvenil B | `25` → Adulto

---

### 2.22 — Múltiplo
```python
a = int(input("1º número: "))
b = int(input("2º número: "))
if a % b == 0:
    print(f"{a} é múltiplo de {b}")
else:
    print(f"{a} não é múltiplo de {b}")
```
**Entradas de teste:** `12` e `3` → é múltiplo | `10` e `3` → não é

---

### 2.23 — Possui 3 dígitos
```python
n = int(input("Número: "))
if 100 <= abs(n) <= 999:
    print("Possui 3 dígitos")
else:
    print("Não possui 3 dígitos")
```
**Entradas de teste:** `345` → sim | `-678` → sim | `42` → não

---

### 2.24 — Conta de energia
```python
kwh = float(input("Consumo (kWh): "))
if kwh <= 100:
    total = kwh * 0.60
elif kwh <= 300:
    total = kwh * 0.75
else:
    total = kwh * 0.90
print(f"Valor da conta: {total:.2f}")
```
**Entradas de teste:** `80` → 48.00 | `200` → 150.00 | `400` → 360.00

---

### 2.25 — Peso ideal por sexo
```python
sexo = input("Sexo (M/F): ").upper()
altura = float(input("Altura (m): "))
if sexo == "M":
    print(f"Peso ideal: {72.7 * altura - 58:.2f}")
elif sexo == "F":
    print(f"Peso ideal: {62.1 * altura - 44.7:.2f}")
else:
    print("Sexo inválido")
```
**Entradas de teste:** `M` e `1.75` → 69.23 | `F` e `1.65` → 57.77 | `X` e `1.70` → Sexo inválido

---

### 2.26 — Validação de saque
```python
valor = int(input("Valor do saque: "))
if 10 <= valor <= 600 and valor % 10 == 0:
    print("Saque válido")
else:
    print("Saque inválido")
```
**Entradas de teste:** `100` → válido | `55` → inválido | `700` → inválido

---

### 2.27 — Palíndromo (fatiamento)
```python
palavra = input("Digite uma palavra: ")
if palavra == palavra[::-1]:
    print("É palíndromo")
else:
    print("Não é palíndromo")
```
**Entradas de teste:** `arara` → É palíndromo | `python` → Não é

---

### 2.28 — Quadrante do ponto
```python
x = float(input("x: "))
y = float(input("y: "))
if x == 0 and y == 0:
    print("Origem")
elif x == 0:
    print("Sobre o eixo Y")
elif y == 0:
    print("Sobre o eixo X")
elif x > 0 and y > 0:
    print("1º quadrante")
elif x < 0 and y > 0:
    print("2º quadrante")
elif x < 0 and y < 0:
    print("3º quadrante")
else:
    print("4º quadrante")
```
**Entradas de teste:** `2,3` → 1º | `-2,3` → 2º | `-2,-3` → 3º | `2,-3` → 4º | `0,0` → Origem

---

### 2.29 — Multa por velocidade
```python
vel = float(input("Velocidade: "))
limite = float(input("Limite da via: "))
if vel <= limite:
    print("Dentro do limite")
elif vel <= limite * 1.20:
    print("Multa: R$ 100,00")
else:
    print("Multa: R$ 250,00")
```
**Entradas de teste:** `60` lim `60` → dentro | `65` lim `60` → 100 | `90` lim `60` → 250

---

### 2.30 — Carro antigo ou novo
```python
fab = int(input("Ano de fabricação: "))
atual = int(input("Ano atual: "))
idade = atual - fab
if idade > 20:
    print(f"Antigo ({idade} anos)")
else:
    print(f"Novo ({idade} anos)")
```
**Entradas de teste:** `2000` e `2026` → Antigo (26 anos) | `2015` e `2026` → Novo (11 anos)

---

## Seção 3 — Algoritmos com Repetição

### 3.1 — Números de 1 a 100
```python
for i in range(1, 101):
    print(i)
```
**Entradas de teste:** (nenhuma)
**Esperado:** imprime 1, 2, 3, ..., 100 (um por linha)

---

### 3.2 — Pares de 0 a 50
```python
for i in range(0, 51, 2):
    print(i)
```
**Entradas de teste:** (nenhuma)
**Esperado:** 0, 2, 4, ..., 50

---

### 3.3 — Contagem regressiva
```python
n = int(input("Número: "))
for i in range(n, -1, -1):
    print(i)
```
**Entradas de teste:** `5`
**Esperado:** 5, 4, 3, 2, 1, 0

---

### 3.4 — Soma e média de 10 números
```python
soma = 0
for i in range(10):
    n = float(input(f"Número {i+1}: "))
    soma += n
print("Soma:", soma)
print("Média:", soma / 10)
```
**Entradas de teste:** `1 2 3 4 5 6 7 8 9 10`
**Esperado:** Soma: 55.0 | Média: 5.5

---

### 3.5 — Tabuada
```python
n = int(input("Número: "))
for i in range(1, 11):
    print(f"{n} x {i} = {n * i}")
```
**Entradas de teste:** `7`
**Esperado:** 7 x 1 = 7 ... 7 x 10 = 70

---

### 3.6 — Fatorial
```python
n = int(input("Número: "))
fat = 1
for i in range(2, n + 1):
    fat *= i
print(f"{n}! = {fat}")
```
**Entradas de teste:** `5` → 120 | `0` → 1

---

### 3.7 — Contar pares e ímpares
```python
pares = 0
impares = 0
for i in range(8):
    n = int(input(f"Número {i+1}: "))
    if n % 2 == 0:
        pares += 1
    else:
        impares += 1
print("Pares:", pares, "Ímpares:", impares)
```
**Entradas de teste:** `1 2 3 4 5 6 7 8`
**Esperado:** Pares: 4 Ímpares: 4

---

### 3.8 — Maior e menor de 6 números
```python
maior = None
menor = None
for i in range(6):
    n = float(input(f"Número {i+1}: "))
    if maior is None or n > maior:
        maior = n
    if menor is None or n < menor:
        menor = n
print("Maior:", maior, "Menor:", menor)
```
**Entradas de teste:** `5 9 2 7 1 8`
**Esperado:** Maior: 9.0 Menor: 1.0

---

### 3.9 — Soma até digitar 0
```python
soma = 0
n = float(input("Número (0 para parar): "))
while n != 0:
    soma += n
    n = float(input("Número (0 para parar): "))
print("Soma:", soma)
```
**Entradas de teste:** `10 20 30 0`
**Esperado:** Soma: 60.0

---

### 3.10 — Média de idades (sentinela negativa)
```python
soma = 0
qtd = 0
idade = int(input("Idade (negativo para parar): "))
while idade >= 0:
    soma += idade
    qtd += 1
    idade = int(input("Idade (negativo para parar): "))
if qtd > 0:
    print("Pessoas:", qtd, "Média:", soma / qtd)
else:
    print("Nenhuma idade informada")
```
**Entradas de teste:** `20 30 40 -1`
**Esperado:** Pessoas: 3 Média: 30.0

---

### 3.11 — Soma de múltiplos de 3 ou 5
```python
soma = 0
for i in range(1, 1001):
    if i % 3 == 0 or i % 5 == 0:
        soma += i
print("Soma:", soma)
```
**Entradas de teste:** (nenhuma)
**Esperado:** Soma: 234168

---

### 3.12 — É primo?
```python
n = int(input("Número: "))
if n < 2:
    print("Não é primo")
else:
    primo = True
    i = 2
    while i * i <= n:
        if n % i == 0:
            primo = False
        i += 1
    if primo:
        print("É primo")
    else:
        print("Não é primo")
```
**Entradas de teste:** `7` → É primo | `12` → Não é primo | `1` → Não é primo

---

### 3.13 — Primos entre 2 e 100
```python
for n in range(2, 101):
    primo = True
    i = 2
    while i * i <= n:
        if n % i == 0:
            primo = False
        i += 1
    if primo:
        print(n, end=" ")
print()
```
**Entradas de teste:** (nenhuma)
**Esperado:** 2 3 5 7 11 13 ... 97

---

### 3.14 — Fibonacci com n termos
```python
n = int(input("Quantos termos? "))
a, b = 0, 1
for _ in range(n):
    print(a, end=" ")
    a, b = b, a + b
print()
```
**Entradas de teste:** `7`
**Esperado:** 0 1 1 2 3 5 8

---

### 3.15 — Soma dos dígitos (laço)
```python
n = int(input("Número: "))
soma = 0
while n > 0:
    soma += n % 10
    n //= 10
print("Soma dos dígitos:", soma)
```
**Entradas de teste:** `1234`
**Esperado:** Soma dos dígitos: 10

---

### 3.16 — Inverter número (sem string)
```python
n = int(input("Número: "))
invertido = 0
while n > 0:
    invertido = invertido * 10 + n % 10
    n //= 10
print("Invertido:", invertido)
```
**Entradas de teste:** `1234`
**Esperado:** Invertido: 4321

---

### 3.17 — Contar vogais
```python
frase = input("Frase: ")
vogais = 0
for letra in frase.lower():
    if letra in "aeiou":
        vogais += 1
print("Vogais:", vogais)
```
**Entradas de teste:** `Algoritmos em Python`
**Esperado:** Vogais: 6

---

### 3.18 — Palíndromo (laço, caractere a caractere)
```python
palavra = input("Palavra: ")
tam = len(palavra)
ehpalindromo = True
for i in range(tam // 2):
    if palavra[i] != palavra[tam - 1 - i]:
        ehpalindromo = False
if ehpalindromo:
    print("É palíndromo")
else:
    print("Não é palíndromo")
```
**Entradas de teste:** `arara` → É palíndromo | `casa` → Não é

---

### 3.19 — Intervalo entre dois números
```python
a = int(input("1º número: "))
b = int(input("2º número: "))
if a > b:
    a, b = b, a
for i in range(a, b + 1):
    print(i, end=" ")
print()
```
**Entradas de teste:** `8` e `3`
**Esperado:** 3 4 5 6 7 8

---

### 3.20 — Juros compostos em 12 meses
```python
saldo = float(input("Investimento inicial: "))
taxa = float(input("Taxa mensal (%): ")) / 100
for mes in range(1, 13):
    saldo += saldo * taxa
    print(f"Mês {mes}: {saldo:.2f}")
```
**Entradas de teste:** `1000` e `1`
**Esperado:** Mês 1: 1010.00 ... Mês 12: 1126.83

---

### 3.21 — Crescimento populacional
```python
pa = 80000
pb = 200000
anos = 0
while pa <= pb:
    pa = pa * 1.03
    pb = pb * 1.015
    anos += 1
print(f"A população de A ultrapassa B em {anos} anos")
```
**Entradas de teste:** (nenhuma)
**Esperado:** A população de A ultrapassa B em 63 anos

---

### 3.22 — Total de itens vendidos
```python
total = 0
for i in range(5):
    codigo = int(input("Código do produto: "))
    qtd = int(input("Quantidade vendida: "))
    total += qtd
print("Total de itens vendidos:", total)
```
**Entradas de teste:** `(101) 10  (102) 5  (103) 8  (104) 2  (105) 7`
**Esperado:** Total de itens vendidos: 32

---

### 3.23 — Caixa eletrônico (notas)
```python
valor = int(input("Valor do saque (0 para sair): "))
while valor != 0:
    n100 = valor // 100
    valor %= 100
    n50 = valor // 50
    valor %= 50
    n10 = valor // 10
    valor %= 10
    n1 = valor
    print(f"Notas de 100: {n100}")
    print(f"Notas de 50: {n50}")
    print(f"Notas de 10: {n10}")
    print(f"Notas de 1: {n1}")
    valor = int(input("Valor do saque (0 para sair): "))
```
**Entradas de teste:** `287 0`
**Esperado:** 2 notas de 100, 1 de 50, 3 de 10, 7 de 1

---

### 3.24 — Jogo de adivinhação
```python
secreto = 42
tentativas = 0
palpite = int(input("Adivinhe o número: "))
tentativas += 1
while palpite != secreto:
    if palpite < secreto:
        print("Maior!")
    else:
        print("Menor!")
    palpite = int(input("Adivinhe o número: "))
    tentativas += 1
print(f"Acertou em {tentativas} tentativa(s)!")
```
**Entradas de teste:** `50 30 42`
**Esperado:** Menor! → Maior! → Acertou em 3 tentativa(s)!

---

### 3.25 — Estatísticas da turma
```python
notas = []
nota = float(input("Nota (negativo para parar): "))
while nota >= 0:
    notas.append(nota)
    nota = float(input("Nota (negativo para parar): "))

if len(notas) > 0:
    maior = notas[0]
    menor = notas[0]
    soma = 0
    for n in notas:
        if n > maior:
            maior = n
        if n < menor:
            menor = n
        soma += n
    media = soma / len(notas)
    acima = 0
    for n in notas:
        if n > media:
            acima += 1
    print(f"Maior: {maior}  Menor: {menor}")
    print(f"Média: {media:.2f}")
    print(f"Acima da média: {acima}")
else:
    print("Nenhuma nota informada")
```
**Entradas de teste:** `5 7 9 6 -1`
**Esperado:** Maior: 9.0 Menor: 5.0 | Média: 6.75 | Acima da média: 2

---

### 3.26 — MDC (algoritmo de Euclides)
```python
a = int(input("1º número: "))
b = int(input("2º número: "))
while b != 0:
    a, b = b, a % b
print("MDC:", a)
```
**Entradas de teste:** `48` e `36` → 12 | `17` e `5` → 1

---

### 3.27 — Aproximação de π (série de Leibniz)
```python
soma = 0
sinal = 1
den = 1
for _ in range(1000):
    soma += sinal * (1 / den)
    sinal = -sinal
    den += 2
print(f"π ≈ {4 * soma:.5f}")
```
**Entradas de teste:** (nenhuma)
**Esperado:** π ≈ 3.14059

---

### 3.28 — Divisores e número perfeito
```python
n = int(input("Número: "))
soma = 0
for d in range(1, n):
    if n % d == 0:
        print(d, end=" ")
        soma += d
print()
if soma == n:
    print("É número perfeito")
else:
    print("Não é número perfeito")
```
**Entradas de teste:** `6` → 1 2 3 / perfeito | `28` → 1 2 4 7 14 / perfeito | `10` → 1 2 5 / não

---

### 3.29 — Contar palavras (sem split)
```python
frase = input("Frase: ").strip()
if frase == "":
    palavras = 0
else:
    palavras = 1
    for i in range(1, len(frase)):
        if frase[i] == " " and frase[i-1] != " ":
            palavras += 1
print("Palavras:", palavras)
```
**Entradas de teste:** `Eu amo programar`
**Esperado:** Palavras: 3

---

### 3.30 — Menu interativo
```python
opcao = -1
while opcao != 0:
    print("\n--- MENU ---")
    print("1 - Somar dois números")
    print("2 - Verificar se é par")
    print("3 - Fatorial")
    print("0 - Sair")
    opcao = int(input("Escolha: "))
    if opcao == 1:
        a = int(input("1º: "))
        b = int(input("2º: "))
        print("Soma:", a + b)
    elif opcao == 2:
        n = int(input("Número: "))
        if n % 2 == 0:
            print("Par")
        else:
            print("Ímpar")
    elif opcao == 3:
        n = int(input("Número: "))
        fat = 1
        for i in range(2, n + 1):
            fat *= i
        print("Fatorial:", fat)
    elif opcao == 0:
        print("Saindo...")
    else:
        print("Opção inválida")
```
**Entradas de teste:** `1 → 4 6` (Soma: 10) → `2 → 7` (Ímpar) → `3 → 5` (Fatorial: 120) → `0` (Saindo...)

---

### Observações finais

- Os valores de "Esperado" foram conferidos por execução. Em algumas saídas o Python exibe `.0` em floats (ex.: `5.0`); isso é normal e faz parte do teste de mesa.
- Diversas questões aceitam soluções alternativas igualmente corretas (com `for` em vez de `while`, com `max()`/`min()` quando não proibido etc.). O essencial é que a lógica e a saída coincidam.
- Recomenda-se que o aluno preencha uma **tabela de variáveis** acompanhando cada entrada de teste, anotando o valor de cada variável a cada passo do programa.
