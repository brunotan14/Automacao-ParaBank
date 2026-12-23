# Automacao-ParaBank

Suíte E2E (Playwright + TypeScript) do ParaBank, site público de demonstração da Parasoft.

## Regras

- Specs importam `test` e `expect` de `support/fixtures.ts` e usam `app.<tela>` e `massa.<metodo>`.
- Telas ficam em `support/telas/`, uma fábrica por arquivo, e não chamam a API.
- A API monta a pré-condição; o critério é verificado pela tela.
- Todo caso usa `criterio(...)` e anexa o que observou com `anexarObservado`.
- Em busca e filtro, compare o resultado inteiro e prove também o que não deve aparecer.
- Critério novo ou alterado muda também `docs/matriz-de-testes.md`.
- `npm run verificar` confere tipos e as regras de importação (`scripts/verificar-camadas.mjs`).
- Compare saldos por diferença: o saldo inicial é configuração global e muda.
- Nunca acione nada em `admin.htm`, nem `cleanDB`, `initializeDB`, `setParameter` ou os endpoints de JMS.
- Não reduza o intervalo entre largadas (`support/ritmo.ts`): o site público responde 429 a rajadas.
- Um worker por instância do ParaBank (`support/ambiente.ts`): o produto falha com operações simultâneas.
- Teste local e pipeline usam o mesmo `scripts/testar-no-docker.sh`. A pipeline nunca usa o site público.
- A versão da imagem no `Dockerfile` acompanha a do `@playwright/test`.
- Nas telas sem login, espere o foco inicial antes de digitar (`support/telas/focoInicial.ts`).
- Não use retry, `skip` ou `test.fail()` para esconder vermelho.
- Só dados fictícios. Não transfira valores com 3 casas decimais.

## Comentários

Só o porquê que o código não mostra, em até 5 linhas, sem datas nem diário de investigação.
