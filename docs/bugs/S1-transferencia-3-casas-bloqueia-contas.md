# [EX-TF001] Transferência — valor com 3 casas decimais deixa as contas do cliente inacessíveis

### Resumo
O cliente transfere 10.555 entre as próprias contas e o sistema confirma a transferência de $10.55. A partir daí, a visão de contas e as consultas das contas respondem com erro 500.

### Contexto
- Tipo: Bug
- Ambiente: demonstração pública (https://parabank.parasoft.com/parabank/)
- Detectado em: 23/12/2026
- Componente: Transferência — "Transfer Funds"
- Requisito: EX-TF001
- Severidade sugerida: Crítica
- Frequência: 100% em 4 execuções, com 4 clientes novos

### Critérios de aceitação
- Um valor com mais de 2 casas decimais é recusado com mensagem, ou arredondado por uma regra informada ao cliente.
- Depois de qualquer transferência, a visão de contas abre e mostra os saldos.
- Transferências com até 2 casas decimais continuam funcionando.

### Outras informações
- Passos para reproduzir (inutiliza o cliente usado):
  1. Cadastrar um cliente novo e abrir uma segunda conta.
  2. Em "Transfer Funds", transferir 10.555 da primeira para a segunda.
  3. Abrir "Accounts Overview".
- Resultado esperado: a visão de contas mostra as duas contas.
- Resultado obtido: "An internal error has occurred and has been logged."
- Isolamento: os mesmos passos com 10.55 funcionam (1 execução).
- Impacto: num dos clientes, as contas seguiam com erro 500 cerca de 4 minutos depois; os dados cadastrais ainda respondiam.
- Cobertura automatizada: nenhuma, porque cada execução inutiliza um cliente.
