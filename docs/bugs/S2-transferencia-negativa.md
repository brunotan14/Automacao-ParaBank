# [EX-TF001] Transferência — valor negativo move dinheiro do destino para a origem

### Resumo
O cliente transfere -10 e o sistema confirma "Transfer Complete!". A conta de origem recebe 10 e a de destino perde 10.

### Contexto
- Tipo: Bug
- Ambiente: demonstração pública (https://parabank.parasoft.com/parabank/)
- Detectado em: 23/12/2026
- Componente: Transferência — "Transfer Funds"
- Requisito: EX-TF001
- Severidade sugerida: Alta
- Frequência: 100% em 4 execuções

### Critérios de aceitação
- Um valor negativo é recusado com mensagem.
- Uma transferência recusada não altera nenhum saldo.
- Transferências com valor positivo continuam funcionando.

### Outras informações
- Passos para reproduzir:
  1. Entrar com um cliente de duas contas.
  2. Em "Transfer Funds", transferir -10 da primeira para a segunda.
  3. Abrir "Accounts Overview".
- Resultado esperado: a transferência é recusada.
- Resultado obtido: "-$10.00 has been transferred from account #… to account #…"; a origem sobe 10 e o destino cai 10.
- Cobertura automatizada: nenhuma.
- Não investigado: o efeito com conta de outro cliente como destino.
