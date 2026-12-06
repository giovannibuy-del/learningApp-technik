#!/bin/sh
set -eu
umask 077

if [ "$#" -ne 2 ]; then
  printf 'Aufruf: %s PI-IP ADMIN-EMAIL\n' "$0" >&2
  exit 2
fi
ip=$1
owner=$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')
case "$ip" in ''|*[!0-9.]*) exit 2 ;; esac
case "$owner" in *[!A-Za-z0-9@._+-]*|'' ) exit 2 ;; esac

cd "$(dirname "$0")/.."
root=$(pwd -P)
node=$(command -v node)
"$node" -e 'require("node:sqlite")'
systemctl --user show-environment >/dev/null
config="$HOME/.config/lumio-technik"
state="$HOME/.local/share/lumio-technik"
units="$HOME/.config/systemd/user"
mkdir -p "$config" "$state" "$units"
chmod 700 "$config" "$state"

"$node" scripts/build-worker.mjs --pi
if [ ! -e "$config/tls.key" ] && [ ! -e "$config/tls.crt" ]; then
  openssl req -x509 -newkey rsa:3072 -sha256 -nodes -days 365 \
    -subj "/CN=$ip" -addext "subjectAltName=IP:$ip" \
    -keyout "$config/tls.key" -out "$config/tls.crt"
fi
openssl x509 -in "$config/tls.crt" -noout -checkip "$ip" >/dev/null
test -s "$config/tls.key"
if [ ! -e "$config/credentials.jsonl" ]; then
  "$node" pi/credentials.mjs "$config/credentials.jsonl" "$owner" > "$config/initial-owner-token"
fi
cat > "$config/server.env" <<ENV
OWNER_EMAIL=$owner
LUMIO_CREDENTIALS="$config/credentials.jsonl"
LUMIO_DB="$state/lumio.sqlite"
LUMIO_CERT="$config/tls.crt"
LUMIO_KEY="$config/tls.key"
LUMIO_ORIGIN=https://$ip:8443
LUMIO_BIND=$ip
ENV
cat > "$units/lumio-technik.service" <<UNIT
[Unit]
Description=Lumio Technik

[Service]
Type=simple
WorkingDirectory="$root"
EnvironmentFile="$config/server.env"
ExecStart="$node" "$root/pi/server.mjs"
Restart=on-failure
RestartSec=3
NoNewPrivileges=yes
UMask=0077

[Install]
WantedBy=default.target
UNIT
systemctl --user daemon-reload
systemctl --user enable --now lumio-technik.service
systemctl --user restart lumio-technik.service

printf 'URL: https://%s:8443\nAdmin: %s\n' "$ip" "$owner"
if [ -f "$config/initial-owner-token" ]; then
  printf 'Erster Zugangsschlüssel (private Datei): %s\n' "$config/initial-owner-token"
fi
openssl x509 -in "$config/tls.crt" -noout -sha256 -fingerprint
