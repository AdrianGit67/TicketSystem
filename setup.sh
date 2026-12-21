#!/bin/sh
set -e

[ -f .env ] || cp .env.example .env

if grep -q '^COMPOSE_PROFILES=duckdns' .env; then
  echo "Tryb DuckDNS - APP_HOST zostaje bez zmian"
  exit 0
fi

IP=$(ip route get 1.1.1.1 | sed -n 's/.*src \([0-9.]*\).*/\1/p')
[ -n "$IP" ] || { echo "Nie wykryto IP maszyny"; exit 1; }
sed -i "s/^APP_HOST=.*/APP_HOST=$IP/" .env
echo "APP_HOST=$IP"

mkdir -p certs
openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
  -keyout certs/kino.key -out certs/kino.crt \
  -subj "/CN=$IP" -addext "subjectAltName=IP:$IP"