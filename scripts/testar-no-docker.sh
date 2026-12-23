#!/usr/bin/env bash
# Sobe o ParaBank e a suíte em contêineres, copia os relatórios e desmonta tudo.
# É o mesmo comando na máquina e na pipeline. Sai com o resultado dos testes.
set -uo pipefail
cd "$(dirname "$0")/.."

compose() { docker compose --profile testes "$@"; }
novos="$(mktemp -d ./.relatorios.XXXXXX)" || exit 1
trap 'compose down --volumes --remove-orphans; rm -rf "$novos"' EXIT

compose up --build --abort-on-container-exit --exit-code-from testes
resultado=$?

pastas=(painel-report playwright-report test-results)
for pasta in "${pastas[@]}"; do
  compose cp "testes:/suite/$pasta" "$novos/" || echo "Sem $pasta para copiar."
done

# Só troca os relatórios se esta execução gerou algum; assim a última evidência não se perde.
if [ -n "$(ls -A "$novos")" ]; then
  rm -rf "${pastas[@]}"
  mv "$novos"/* .
else
  echo "Aviso: esta execução não gerou relatórios. Os que estiverem na pasta são de uma execução anterior." >&2
fi

rm -f parabank.log
[ "$resultado" -eq 0 ] || compose logs --no-color parabank > parabank.log

exit "$resultado"
