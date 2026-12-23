# [EX-AC001] Cadastro — clientes diferentes cadastrados ao mesmo tempo são recusados como repetidos

### Resumo
Dois clientes enviam o cadastro ao mesmo tempo, com usuários diferentes e inéditos. Um deles pode receber "This username already exists." e ficar sem conta.

### Contexto
- Tipo: Bug
- Componente: Cadastro — "Register"
- Requisito: EX-AC001
- Ambiente: imagem oficial `parasoft/parabank` (digest `sha256:040054fe…`), em contêiner local
- Detectado em: 23/12/2026
- Severidade sugerida: Alta
- Frequência: 0 de 40 em série; 9 de 40 com 2 simultâneos; 21 de 40 com 4 simultâneos

### Critérios de aceitação
- Cadastros simultâneos com usuários diferentes são todos concluídos.
- "This username already exists." aparece só quando o usuário já existe.
- Cadastros em série continuam funcionando.

### Outras informações
- Passos para reproduzir: enviar 2 cadastros ao mesmo tempo, com usuários diferentes, e repetir até 20 vezes.
- Resultado esperado: os dois clientes são criados.
- Resultado obtido: "This username already exists." em parte deles; em 3 das 30 recusas a tela não trouxe mensagem reconhecida.
- Outros sintomas: com 4 workers na mesma instância, também falharam a abertura de conta e o extrato, com erro interno. Com uma instância por worker, isso parou.
- Não verificado: se o site público tem o mesmo comportamento. Não fiz carga nele.
- Cobertura automatizada: nenhuma.
