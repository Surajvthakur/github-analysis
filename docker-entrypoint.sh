#!/bin/sh
set -e
cd /app
# Pass secrets (e.g., GITHUB_TOKEN, NEXT_PUBLIC_BASE_URL) via runtime env vars
# (docker run -e ... or --env-file ...). Only load a mounted .env if present,
# stripping any CRLF line endings so values never get a trailing \r.
if [ -f ./.env ]; then
  while IFS= read -r line || [ -n "$line" ]; do
    line=$(printf '%s' "$line" | tr -d '\r')
    case "$line" in
      ''|\#*) continue ;;
      *=*)
        key=${line%%=*}
        val=${line#*=}
        export "$key=$val"
        ;;
    esac
  done < ./.env
fi
exec "$@"
