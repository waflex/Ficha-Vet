#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
umask 077
if [[ $# -gt 1 || ( $# -eq 1 && "$1" != "--nginx" ) ]]; then echo "Uso: bash deploy-demo.sh [--nginx]"; exit 1; fi
command -v docker >/dev/null || { echo "Se requiere Docker Engine."; exit 1; }
docker compose version >/dev/null || { echo "Se requiere Docker Compose v2."; exit 1; }
command -v openssl >/dev/null || { echo "Se requiere openssl."; exit 1; }
if [[ ! -f .fichavet.env ]]; then
  {
    printf 'MONGO_ROOT_PASSWORD=%s\n' "$(openssl rand -hex 24)"
    printf 'MONGO_APP_PASSWORD=%s\n' "$(openssl rand -hex 24)"
    printf 'SESSION_SECRET=%s\n' "$(openssl rand -hex 32)"
    printf 'DEMO_PORT=4020\n'
  } > .fichavet.env
fi
chmod 600 .fichavet.env
docker compose --env-file .fichavet.env -f compose.demo.yml -p jrt-fichavet-demo up -d --build --wait
docker compose --env-file .fichavet.env -f compose.demo.yml -p jrt-fichavet-demo ps
if [[ ${1:-} == "--nginx" ]]; then bash configure-nginx-demo.sh; fi
echo "FichaVet demo: verifica https://jrtdev.cl/fichavet/ después de configurar Nginx."
