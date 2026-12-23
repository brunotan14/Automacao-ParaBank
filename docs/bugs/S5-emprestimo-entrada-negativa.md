# [EX-EM001] Empréstimo — entrada negativa é aprovada e credita a conta

### Resumo
O cliente pede um empréstimo de 100 com entrada de -10 e o sistema aprova. A conta de origem recebe 10, além da conta de empréstimo criada.

### Contexto
- Tipo: Bug
- Ambiente: demonstração pública (https://parabank.parasoft.com/parabank/)
- Detectado em: 23/12/2026
- Componente: Empréstimo — "Request Loan"
- Requisito: EX-EM001
- Severidade sugerida: Alta
- Frequência: 100% em 2 execuções

### Critérios de aceitação
- Uma entrada negativa é recusada com mensagem.
- Um pedido recusado não cria conta nem altera saldo.
- Pedidos com entrada positiva e saldo suficiente continuam sendo aprovados.

### Outras informações
- Passos para reproduzir:
  1. Em "Request Loan", informar "Loan Amount" 100 e "Down Payment" -10.
  2. Clicar em "Apply Now".
  3. Abrir "Accounts Overview".
- Resultado esperado: o pedido é recusado.
- Resultado obtido: "Congratulations, your loan has been approved."; a conta de origem sobe 10.
- Comparação: valor de empréstimo negativo (-100) é negado, 2 de 2.
- Cobertura automatizada: nenhuma.
