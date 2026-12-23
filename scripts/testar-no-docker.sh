#!/usr/bin/env bash
# Sobe o ParaBank e a suíte em contêineres, copia os relatórios e desmonta tudo.
# É o mesmo comando na máquina e na pipeline. Sai com o resultado dos testes.
set -uo pipefail
cd "$(dirname "$0")/.."

compose() { docker compose --profile testes "$@"; }
trap 'compose down --volumes --remove-orphans' EXIT

compose up --build --abort-on-container-exit --exit-code-from testes
resultado=$?

rm -rf painel-report playwright-report test-results
for pasta in painel-report playwright-report test-results; do
  compose cp "testes:/suite/$pasta" . || echo "Sem $pasta para copiar."
done
[ "$resultado" -eq 0 ] || compose logs --no-color parabank > parabank.log

exit "$resultado"
