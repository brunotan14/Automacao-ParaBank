# [EX-TF001] Contas — débito acima do saldo é aceito e deixa a conta negativa

### Resumo
O cliente transfere 1000 de uma conta com 100 e o sistema confirma a operação. A conta fica com saldo negativo, e pagamento e abertura de conta a partir dela também são aceitos.

### Contexto
- Tipo: Bug
- Ambiente: demonstração pública (https://parabank.parasoft.com/parabank/)
- Detectado em: 23/12/2026
- Componente: Transferência, "Bill Pay" e "Open New Account"
- Requisito: EX-TF001, EX-PG001 e EX-CT002
- Severidade sugerida: Alta, se o produto não prevê cheque especial
- Frequência: transferência 3 de 3; pagamento 2 de 2; abertura de conta 2 de 2

### Critérios de aceitação
- Uma operação acima do saldo é recusada com mensagem, ou respeita um limite informado ao cliente.
- Uma operação recusada não altera nenhum saldo.
- Operações dentro do saldo continuam funcionando.

### Outras informações
- Passos para reproduzir:
  1. Entrar com um cliente e abrir uma segunda conta, que começa com 100.
  2. Em "Transfer Funds", transferir 1000 da segunda para a primeira.
  3. Abrir "Accounts Overview".
- Resultado esperado: a transferência é recusada por falta de saldo.
- Resultado obtido: "Transfer Complete!"; a segunda conta fica com -900.
- Comparação: o empréstimo verifica o saldo e nega com "You do not have sufficient funds for the given down payment."
- A confirmar: a tela mostra saldo negativo com "Available Amount" $0.00, o que pode indicar cheque especial previsto.
- Cobertura automatizada: nenhuma.
