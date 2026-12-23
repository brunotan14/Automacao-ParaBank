#!/usr/bin/env bash
# Sobe os ParaBank locais e roda a suíte nesta máquina, com o painel ao vivo.
# Aceita os argumentos do Playwright. Os contêineres ficam no ar: npm run local:parar.
set -euo pipefail
cd "$(dirname "$0")/.."

docker compose up --detach --wait parabank
BASE_URLS="$(printf 'http://localhost:%s/parabank/,' 8081 8082 8083 8084 | sed 's/,$//')" PAINEL=1 npx playwright test "$@"
