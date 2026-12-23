# [EX-PG001] Pagamento — valor negativo credita a conta do cliente

### Resumo
O cliente paga uma conta com o valor -20 e o sistema confirma "Bill Payment Complete". O saldo aumenta 20 em vez de o pagamento ser recusado.

### Contexto
- Tipo: Bug
- Ambiente: demonstração pública (https://parabank.parasoft.com/parabank/)
- Detectado em: 23/12/2026
- Componente: Pagamento — "Bill Pay"
- Requisito: EX-PG001
- Severidade sugerida: Alta
- Frequência: 100% em 3 execuções

### Critérios de aceitação
- Um valor negativo é recusado com mensagem.
- Um pagamento recusado não altera o saldo.
- Pagamentos com valor positivo continuam funcionando.

### Outras informações
- Passos para reproduzir:
  1. Em "Bill Pay", preencher um beneficiário válido.
  2. Informar -20 em "Amount" e clicar em "Send Payment".
  3. Abrir "Accounts Overview".
- Resultado esperado: o pagamento é recusado.
- Resultado obtido: "Bill Payment to … in the amount of $-20.00 from account … was successful."; o saldo sobe 20.
- Cobertura automatizada: nenhuma.
