# Python do absoluto zero — Aula 01
## O que é programação e como criar seu primeiro programa

**Nível:** iniciante absoluto  
**Pré-requisitos:** nenhum  
**Objetivo:** compreender o que é programação e executar o primeiro programa em Python 3.

## 1. O que é programação?
Programar é escrever instruções claras e organizadas para que um computador realize uma tarefa. Pense em uma receita: ela tem passos e uma ordem. Um programa funciona de maneira parecida, mas as instruções são escritas numa linguagem que o computador consegue interpretar.

O computador não adivinha o que você quis dizer. Ele segue as instruções escritas. Por isso, precisamos ser claros e testar o resultado.

## 2. O que é Python?
Python é uma linguagem de programação. É uma forma organizada de escrever instruções para criar programas. Nesta trilha usaremos Python 3. Você não precisa decorar tudo agora: aprender programação é praticar, observar o resultado e corrigir quando algo não sai como esperado.

## 3. Como o código vira resultado?
Você escreve o código; o interpretador Python lê as instruções e executa o que foi escrito. O resultado pode aparecer no terminal, numa janela ou em outra parte do aplicativo, dependendo do programa.

**Analogia:** o código é a receita escrita; o Python é quem lê e segue a receita; o resultado é o que aparece depois da execução.

## 4. Seu primeiro comando: `print()`
A função `print()` mostra uma informação na saída do programa.

```python
print("Olá, mundo!")
```

- `print` é o nome da função.
- Os parênteses delimitam o conteúdo.
- As aspas indicam que o conteúdo é um texto.
- As aspas não aparecem na mensagem exibida.

Saída:
```text
Olá, mundo!
```

## 5. Experimente
```python
print("Estou aprendendo Python")
print("Meu primeiro programa")
```
Cada chamada de `print()` mostra uma linha.

## 6. Texto ou conta?
```python
print("2 + 3")
print(2 + 3)
```
A primeira linha mostra o texto `2 + 3`. A segunda calcula a soma e mostra `5`. As aspas mudam a interpretação.

## 7. Erros fazem parte
Exemplo com erro: `print("Olá, mundo!)`  
Corrigido: `print("Olá, mundo!")`

Confira se abriu e fechou as aspas e os parênteses. Errar faz parte de aprender.

## 8. Prática guiada
1. Escreva uma saudação com seu nome.
2. Mostre a frase “Estou aprendendo programação”.
3. Antes de executar `print(10 + 5)`, tente prever o resultado.
4. Explique a diferença entre `print("8 + 2")` e `print(8 + 2)`.

## 9. Exercícios
1. Com suas palavras, o que é programar?
2. Qual função mostra uma mensagem na tela?
3. O que aparece ao executar `print(4 + 6)`?
4. Qual a diferença entre `print("8 + 2")` e `print(8 + 2)`?
5. Escreva duas linhas: uma que mostre seu nome e outra que mostre “Estou aprendendo programação”.

### Gabarito comentado
1. Programar é escrever instruções para o computador executar.
2. `print()`.
3. `10`.
4. Com aspas, aparece o texto 8 + 2; sem aspas, o Python calcula e mostra 10.
5. Uma possibilidade:
```python
print("Meu nome é Michel")
print("Estou aprendendo programação")
```

## Resumo
- Programar é escrever instruções.
- Python é uma linguagem de programação.
- O interpretador executa o código Python.
- `print()` mostra informações.
- Textos ficam entre aspas.
- O computador segue as instruções na ordem em que foram escritas.

## Videoaula complementar
[Aula 001 — Primeiro programa .py (Trilha Dev, Governo de Minas Gerais)](https://trilhadev.planejamento.mg.gov.br/main/python/aulas/001_primeiro_programa_py/)

**Missão final:** crie três mensagens diferentes usando `print()`. Leia o código em voz alta, tente prever o resultado e depois confira.
