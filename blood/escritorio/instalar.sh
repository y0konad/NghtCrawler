#!/bin/sh
# Agrega NghtCrawler al menú de aplicaciones del usuario, con su logo y el comando `nghtcrawler`.
#   escritorio/instalar.sh            instala o actualiza
#   escritorio/instalar.sh --quitar   deshace lo anterior; no toca la app ni las sesiones
set -eu
here=$(dirname "$(readlink -f "$0")")
data="${XDG_DATA_HOME:-$HOME/.local/share}"
entry="$data/applications/nghtcrawler.desktop"
icon="$data/icons/hicolor/256x256/apps/nghtcrawler.png"
command="$HOME/.local/bin/nghtcrawler"

refresh() {
  command -v update-desktop-database >/dev/null && update-desktop-database -q "$data/applications" || true
  command -v gtk-update-icon-cache >/dev/null && gtk-update-icon-cache -q -f -t "$data/icons/hicolor" 2>/dev/null || true
}

if [ "${1:-}" = "--quitar" ]; then
  rm -f "$entry" "$icon"
  [ "$(readlink "$command" || true)" = "$here/lanzar.sh" ] && rm -f "$command"
  refresh
  echo "Quitado del menú de aplicaciones."
  exit 0
fi

if { [ -e "$command" ] || [ -L "$command" ]; } && [ "$(readlink "$command" || true)" != "$here/lanzar.sh" ]; then
  echo "Ya existe $command y no es de esta app: no se modifica." >&2
  exit 1
fi
mkdir -p "$(dirname "$entry")" "$(dirname "$icon")" "$(dirname "$command")"
ln -sfn "$here/lanzar.sh" "$command"
cp "$here/../recursos/nghtcrawler.png" "$icon"
cat > "$entry" <<EOF
[Desktop Entry]
Type=Application
Version=1.0
Name=NghtCrawler
GenericName=Agente de programación
Comment=Conversaciones y workspaces de Pi
Exec="$here/lanzar.sh"
Icon=$icon
Terminal=false
Categories=Development;
Keywords=pi;agente;ia;gentle;nightcrawler;sesiones;
StartupWMClass=nghtcrawler
StartupNotify=false
EOF
refresh
echo "Listo: buscá \"NghtCrawler\" en el menú de aplicaciones, o escribí nghtcrawler."
