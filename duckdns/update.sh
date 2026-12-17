#!/bin/sh
while true; do
  IP=$(ip route get 1.1.1.1 | sed -n 's/.*src \([0-9.]*\).*/\1/p')
  RESULT=$(wget -qO- "https://www.duckdns.org/update?domains=${DUCKDNS_DOMAIN}&token=${DUCKDNS_TOKEN}&ip=${IP}")
  echo "$(date '+%F %T') IP=${IP} DuckDNS=${RESULT}"
  if [ "$RESULT" = "OK" ]; then sleep 300; else sleep 60; fi
done