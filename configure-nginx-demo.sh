#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
config=/etc/nginx/sites-available/jrtdev.cl
[[ -f .fichavet.env ]] || { echo "Ejecuta deploy-demo.sh primero."; exit 1; }
port=$(sed -n 's/^DEMO_PORT=\([0-9][0-9]*\)$/\1/p' .fichavet.env)
[[ "$port" =~ ^[0-9]+$ ]] || { echo "DEMO_PORT no válido."; exit 1; }
command -v python3 >/dev/null || { echo "Se requiere python3."; exit 1; }
sudo test -f "$config" || { echo "No se encuentra el vhost jrtdev.cl."; exit 1; }
sudo nginx -t
tmp=$(mktemp)
trap 'rm -f "$tmp"' EXIT
sudo python3 demo/configure-nginx.py "$config" "$port" > "$tmp"
if sudo cmp -s "$config" "$tmp"; then echo "La ruta /fichavet ya está configurada."; exit 0; fi
backup="${config}.bak-fichavet-$(date +%Y%m%d-%H%M%S)"
sudo cp -a "$config" "$backup"
if ! sudo cp "$tmp" "$config" || ! sudo nginx -t || ! sudo systemctl reload nginx; then
  echo "Error: restaurando respaldo Nginx $backup" >&2
  sudo cp -a "$backup" "$config"
  sudo nginx -t && sudo systemctl reload nginx
  exit 1
fi
echo "Ruta configurada; respaldo: $backup"
