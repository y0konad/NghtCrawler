#!/bin/sh
# Abre NghtCrawler. Los lanzadores del escritorio no heredan el PATH de la terminal, y ahí está `pi`.
here=$(dirname "$(readlink -f "$0")")
PATH="$HOME/.local/bin:$PATH"
export PATH
app="$here/../build/sessions"
if [ ! -x "$app" ]; then
  msg="Falta compilar la app: ver blood/README.md"
  echo "$msg" >&2
  command -v notify-send >/dev/null && notify-send "NghtCrawler" "$msg"
  exit 1
fi
exec "$(readlink -f "$app")" "$@"
