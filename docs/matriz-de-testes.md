# Matriz de testes do ParaBank

13 requisitos, 37 critérios, um teste por critério. O ParaBank não publica requisitos: os critérios foram derivados da exploração do sistema em 23/12/2026 e aprovados antes da automação.

**Prioridade:** 1 fumaça, 2 caminho feliz, 3 acesso, 4 validação. Rode uma delas com `npm run local -- --grep @p2`.

**Por que é o esperado** diz de onde vem a certeza sobre o resultado:

- **Afirmação do produto (forte):** a própria tela ou mensagem diz.
- **OpenAPI (forte):** está no contrato publicado da API.
- **Consistência (média):** duas telas precisam mostrar o mesmo dado.
- **Caracterização:** é o que o sistema faz hoje, sem fonte que diga que é o certo.

## Critérios

### EX-FU001 Fumaça

[`tests/fumaca/EX-FU001.spec.ts`](../tests/fumaca/EX-FU001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Dado um cliente novo, quando abre cada um dos 7 itens do menu, então a tela mostra o seu título, sem erro | 1 | Afirmação do produto: menu (forte) |

### EX-AC001 Cadastro

[`tests/acesso/EX-AC001.spec.ts`](../tests/acesso/EX-AC001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Dados válidos: cria o cliente, entra logado e mostra a mensagem de sucesso | 2 | Afirmação do produto (forte) |
| CA2 | Vazio: mostra as 10 mensagens de obrigatoriedade e não cadastra | 4 | Afirmação do produto (forte) |
| CA3 | Confirmação diferente: "Passwords did not match." | 4 | Afirmação do produto (forte) |
| CA4 | Usuário já existente: "This username already exists." | 4 | Afirmação do produto (forte) |

### EX-AC002 Login e logout

[`tests/acesso/EX-AC002.spec.ts`](../tests/acesso/EX-AC002.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Credenciais válidas: abre "Accounts Overview" com a conta do cliente | 2 | Afirmação do produto (forte) |
| CA2 | Credenciais inválidas: mensagem de recusa, sem menu de conta | 3 | Afirmação do produto (forte) |
| CA3 | Vazio: "Please enter a username and password." | 4 | Afirmação do produto (forte) |
| CA4 | Depois do logout, abrir `overview.htm` não mostra contas | 3 | Consistência com a tela anônima (média) |

### EX-AC003 Recuperação de login

[`tests/acesso/EX-AC003.spec.ts`](../tests/acesso/EX-AC003.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Dados do cliente: localiza o login e entra | 2 | Afirmação do produto (forte) |
| CA2 | Dados inexistentes: "The customer information provided could not be found." | 4 | Afirmação do produto (forte) |
| CA3 | Vazio: 7 mensagens de obrigatoriedade | 4 | Afirmação do produto (forte) |

### EX-CT001 Visão de contas

[`tests/contas/EX-CT001.spec.ts`](../tests/contas/EX-CT001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Com duas contas: lista as duas e o total é a soma dos saldos | 2 | Consistência interna (média) |

### EX-CT002 Abertura de conta

[`tests/contas/EX-CT002.spec.ts`](../tests/contas/EX-CT002.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | CHECKING: informa o número; o detalhe mostra tipo e $100.00; a origem cai 100 | 2 | A tela enuncia o depósito mínimo de 100 (forte) |
| CA2 | SAVINGS: o mesmo, com o tipo SAVINGS | 2 | A tela enuncia o depósito mínimo de 100 (forte) |

### EX-CT003 Extrato

[`tests/contas/EX-CT003.spec.ts`](../tests/contas/EX-CT003.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Após um pagamento, o extrato mostra descrição e valor em Debit | 2 | Consistência com o pagamento (média) |
| CA2 | Filtro Credit numa conta só com débito: "No transactions found." | 4 | Afirmação do produto (forte) |
| CA3 | O detalhe mostra o mesmo id, descrição, tipo e valor da lista | 2 | Consistência lista × detalhe (média) |

### EX-TF001 Transferência

[`tests/transferencia/EX-TF001.spec.ts`](../tests/transferencia/EX-TF001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Valor válido: confirma; origem cai e destino sobe o mesmo valor | 2 | Afirmação do produto + OpenAPI (forte) |
| CA2 | A mesma transferência aparece no extrato das duas contas | 2 | Consistência interna (média) |
| CA3 | Valor vazio ou texto: não confirma e não muda saldo | 4 | OpenAPI exige `amount` numérico; servidor devolve 400 (forte) |

### EX-PG001 Pagamento de contas

[`tests/pagamento/EX-PG001.spec.ts`](../tests/pagamento/EX-PG001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Dados válidos: confirma beneficiário, valor e conta; debita o valor | 2 | Afirmação do produto (forte) |
| CA2 | Vazio: 9 mensagens; não paga | 4 | Afirmação do produto (forte) |
| CA3 | Verificação de conta diferente: "The account numbers do not match." | 4 | Afirmação do produto (forte) |
| CA4 | Conta e valor não numéricos: mensagens de número e valor válidos | 4 | Afirmação do produto (forte) |

### EX-BT001 Busca de transações

[`tests/busca/EX-BT001.spec.ts`](../tests/busca/EX-BT001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Por id: mostra só a transação | 2 | Afirmação do produto + OpenAPI (forte) |
| CA2 | Por data: mostra só as transações daquele dia; outro dia não traz nada | 2 | Afirmação do produto + OpenAPI (forte) |
| CA3 | Por faixa de datas: mostra só as transações do período; outro período não traz nada | 2 | Afirmação do produto + OpenAPI (forte) |
| CA4 | Por valor: mostra a transação; outro valor não traz nada | 2 | Afirmação do produto + OpenAPI (forte) |
| CA5 | Formatos inválidos: mensagem própria de cada busca | 4 | Afirmação do produto (forte) |

### EX-PF001 Contato do cliente

[`tests/perfil/EX-PF001.spec.ts`](../tests/perfil/EX-PF001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Altera cidade e telefone: confirma e persiste ao reabrir | 2 | Afirmação do produto (forte) |
| CA2 | Vazio: 6 mensagens; telefone é opcional | 4 | Afirmação do produto (forte) |

### EX-EM001 Empréstimo

[`tests/emprestimo/EX-EM001.spec.ts`](../tests/emprestimo/EX-EM001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | 100 com entrada 20: "Approved", cria conta LOAN de 100 e debita 20 | 2 | Afirmação do produto (forte); depende da configuração global |
| CA2 | Entrada maior que o saldo: "Denied" com o motivo; nada muda | 4 | Afirmação do produto (forte) |
| CA3 | Valor muito acima do saldo: "Denied"; nada muda | 4 | Caracterização; depende da configuração global (congela o atual) |

### EX-CO001 Fale conosco

[`tests/contato/EX-CO001.spec.ts`](../tests/contato/EX-CO001.spec.ts)

| CA | Critério | Prioridade | Por que é o esperado |
|---|---|---|---|
| CA1 | Dados válidos: agradece pelo nome | 2 | Afirmação do produto (forte) |
| CA2 | Vazio: 4 mensagens | 4 | Afirmação do produto (forte) |

## Defeitos e suspeitas

Encontrados na exploração e **não cobertos pela suíte**: ela passa mesmo com eles presentes. O ParaBank é um site de treino, então parte pode ser proposital.

| # | O que acontece | Reproduzido | Impacto |
|---|---|---|---|
| [S1](bugs/S1-transferencia-3-casas-bloqueia-contas.md) | Transferir 10.555 deixa as contas do cliente com erro 500 | 4 de 4 | O cliente perde o acesso às contas |
| [S2](bugs/S2-transferencia-negativa.md) | Transferência negativa puxa dinheiro do destino | 4 de 4 | Movimento invertido |
| [S3](bugs/S3-pagamento-negativo.md) | Pagamento negativo credita a conta | 3 de 3 | Cria dinheiro |
| [S4](bugs/S4-debito-acima-do-saldo.md) | Transferência, pagamento e abertura de conta aceitam débito acima do saldo | 3 de 3, 2 de 2, 2 de 2 | Saldo negativo sem limite aparente |
| [S5](bugs/S5-emprestimo-entrada-negativa.md) | Empréstimo com entrada negativa é aprovado e credita a conta | 2 de 2 | Cria dinheiro |
| S6 | Em fuso atrás de UTC, as listas mostram o dia anterior ao usado na busca | 1 transação, 5 listagens | Buscar pela data exibida não encontra nada |
| S7 | A recuperação de login mostra a senha; a tela de contato a traz no HTML | 2 de 2; 1 de 1 | Exposição de credencial |
| S8 | A API devolveu dados do próprio cliente de teste sem cookie de sessão | Em todas as leituras | Possível acesso a dados de outros clientes, não testado |
| S9 | Tela interna sem login responde erro 500 em vez de pedir login | 7 de 7 telas | Mensagem enganosa |
| S10 | Valor vazio ou inválido cai em erro genérico (transferência, empréstimo, pagamento "12abc") | 1 de 1 cada | O usuário não sabe o que corrigir |
| S11 | São aceitos: transferir para a mesma conta, transferir 0, e-mail inválido no fale conosco e data 99-99-2026 na busca | 1 de 1 cada | Validação ausente |
| S12 | Campos sem nome acessível em seis formulários | Observado | Acessibilidade |
| [S13](bugs/S13-cadastros-simultaneos-recusados.md) | Cadastros simultâneos de clientes diferentes são recusados como repetidos | 0 de 40 em série; 9 de 40 com 2; 21 de 40 com 4 | O cliente não consegue se cadastrar |
