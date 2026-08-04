#!/bin/sh
# Name: JackVerse
# Author: JackVerse
# DontUseFBInk

SOURCE_DIR="/mnt/us/extensions/JackVerse"
LEGACY_DIR="/mnt/us/documents/JackVerse"
TARGET_DIR="/var/local/mesquite/JackVerse"
DB="/var/local/appreg.db"
APP_ID="org.jackverse.store"
LOG="/mnt/us/jackverse-launch.log"

exec >>"$LOG" 2>&1
echo "=== JackVerse $(date) ==="

[ -d "$SOURCE_DIR" ] || {
    echo "Pacchetto mancante: $SOURCE_DIR"
    exit 1
}

mkdir -p /var/local/mesquite /mnt/us/.jackverse

# Una chiusura dalla barra Kindle può lasciare Mesquite in background.
# Fermalo prima di aggiornare i file e riaprilo sempre come nuova istanza.
lipc-set-prop -s -- com.lab126.appmgrd stop "app://$APP_ID" 2>/dev/null || true
sleep 1
pkill -f "mesquite -l $APP_ID" 2>/dev/null || true

i=0
while [ "$i" -lt 5 ] &&
      pgrep -f "mesquite -l $APP_ID" >/dev/null 2>&1; do
    sleep 1
    i=$((i + 1))
done

if pgrep -f "mesquite -l $APP_ID" >/dev/null 2>&1; then
    pkill -9 -f "mesquite -l $APP_ID" 2>/dev/null || true
    sleep 1
fi

rm -rf "$TARGET_DIR"
mkdir -p "$TARGET_DIR"
cp -r "$SOURCE_DIR"/. "$TARGET_DIR"/ || exit 1

chmod 755 "$TARGET_DIR/start" "$TARGET_DIR/bin/jackpm" \
    "$TARGET_DIR/bin/jackupdate" "$TARGET_DIR/bin/jackcovers" \
    "$TARGET_DIR/bin/UtildHF" "$TARGET_DIR/bin/UtildSF" 2>/dev/null || true

"$TARGET_DIR/bin/jackcovers" >/dev/null 2>&1 || true
# Dopo la sostituzione del launcher lo scanner puo' ricreare la voce della
# libreria e azzerare temporaneamente p_cover. Ripristinala anche dopo le
# scansioni tardive, senza rallentare l'apertura.
(
    sleep 8
    "$TARGET_DIR/bin/jackcovers" >/dev/null 2>&1 || true
    sleep 12
    "$TARGET_DIR/bin/jackcovers" >/dev/null 2>&1 || true
    sleep 25
    "$TARGET_DIR/bin/jackcovers" >/dev/null 2>&1 || true
) &

if ! pgrep -f UtildHF >/dev/null 2>&1 &&
   ! pgrep -f UtildSF >/dev/null 2>&1; then
    LOCAL_UTILD="$TARGET_DIR/bin/UtildSF"
    [ -e /lib/ld-linux-armhf.so.3 ] && LOCAL_UTILD="$TARGET_DIR/bin/UtildHF"
    nohup "$LOCAL_UTILD" >/tmp/jackverse-utild.log 2>&1 &
    sleep 1
fi

if ! sqlite3 "$DB" <<EOF
INSERT OR IGNORE INTO interfaces(interface) VALUES('application');
INSERT OR IGNORE INTO handlerIds(handlerId) VALUES('$APP_ID');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','lipcId','$APP_ID');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','command','$TARGET_DIR/start');
INSERT OR REPLACE INTO properties(handlerId,name,value) VALUES('$APP_ID','supportedOrientation','U');
EOF
then
    echo "Registrazione Mesquite non riuscita"
    exit 1
fi

# Elimina i vecchi file tecnici da documents: il Kindle li mostrava in libreria.
[ -d "$LEGACY_DIR" ] && rm -rf "$LEGACY_DIR"

# Il launcher dei documenti Kindle invia il proprio evento "unload" subito
# dopo l'uscita di questo script. Se JackVerse parte prima, appmgrd annulla
# anche il suo caricamento. Avvialo quindi da un processo separato quando il
# launcher della libreria ha gia' terminato.
nohup sh -c "
    sleep 4
    lipc-set-prop com.lab126.appmgrd start 'app://$APP_ID'
" >/tmp/jackverse-delayed-start.log 2>&1 &
exit 0
