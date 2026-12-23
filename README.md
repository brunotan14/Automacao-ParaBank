# Automacao-ParaBank

Testes E2E do [ParaBank](https://parabank.parasoft.com/parabank/index.htm), com Playwright e TypeScript: 13 requisitos, 37 casos.

## Instalar

Requer Node 20 ou mais novo.

```bash
npm install
npx playwright install chromium
```

## Rodar

O jeito recomendado sobe o ParaBank em contêineres nesta máquina. Requer o Docker ligado.

```bash
npm run local                     # tudo, com o painel ao vivo: menos de 1 min
npm run local -- EX-TF001         # um requisito
npm run local -- --grep @p4       # uma prioridade (1 fumaça, 2 feliz, 3 acesso, 4 validação)
npm run local:parar               # derruba os contêineres
npm run docker                    # igual à pipeline: a suíte também roda em contêiner
```

Contra o site público, sem Docker:

```bash
npm test                          # tudo, com o painel: cerca de 5 min
npm run test:fumaca               # só a fumaça
npm run test:felizes              # fumaça e caminhos felizes
npm run test:terminal             # tudo, sem o painel
```

Relatórios e tipos:

```bash
npm run report:painel             # abre o último relatório do painel
npm run report                    # abre o relatório técnico do Playwright
npm run verificar                 # tipos e regras de importação entre camadas
```

## Por que uma instância por worker

O ParaBank recusa operações simultâneas de clientes diferentes. Por isso o compose sobe 4 instâncias, e cada worker usa a sua. Os endereços vêm de `BASE_URLS`, separados por vírgula.

## Pipeline

`.github/workflows/testes.yml` roda em pull request, em push na `main` e sob demanda. Chama `scripts/testar-no-docker.sh`, o mesmo de `npm run docker`, que confere tipos e camadas antes dos testes, e guarda os relatórios da execução. Não usa o site público nem segredos.

## Painel

`npm run local`, `npm test`, `npm run test:fumaca` e `npm run test:felizes` abrem no navegador um painel local com os testes em execução lado a lado: critério verificado, passo atual e tela ao vivo. Clique em um teste para ver todos os passos. No fim, a mesma página vira o relatório final, salvo em `painel-report/index.html`. Cada execução com painel substitui o anterior.

- Sem abrir o navegador: `PAINEL_SEM_ABRIR=1 npm run local`

O painel só atende nesta máquina e não acrescenta requisições ao ParaBank.

## Requisitos

A [matriz de testes](docs/matriz-de-testes.md) traz os 37 critérios, com a prioridade e o motivo de cada resultado esperado, e os defeitos encontrados que a suíte não cobre.

| Pasta | Requisitos |
|---|---|
| `tests/fumaca` | EX-FU001 |
| `tests/acesso` | EX-AC001 cadastro, EX-AC002 login e logout, EX-AC003 recuperação |
| `tests/contas` | EX-CT001 visão de contas, EX-CT002 abertura, EX-CT003 extrato |
| `tests/transferencia` | EX-TF001 |
| `tests/pagamento` | EX-PG001 |
| `tests/busca` | EX-BT001 |
| `tests/perfil` | EX-PF001 |
| `tests/emprestimo` | EX-EM001 |
| `tests/contato` | EX-CO001 |

## Antes de rodar no site público

- **Custo:** cada execução completa deixa cerca de 30 clientes fictícios no site, sem limpeza.
- **Limite de requisições:** há 4 workers, mas os testes largam com 7,5 s de diferença. Se o site responder 429, os casos seguintes falham sem acessá-lo e dizem quanto esperar.
- **Ambiente compartilhado:** alguém pode reiniciar a base ou mudar a configuração durante a execução. Numa falha, veja o anexo "Respostas 429 e 5xx durante o caso".
- **Senhas:** são aleatórias e descartáveis, mas aparecem nos traces, e a da recuperação de login (EX-AC003 CA1) também na tela do painel.
