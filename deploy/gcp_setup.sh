#!/usr/bin/env bash
set -euo pipefail

echo "=================================================="
echo "  VitrinFlow AI - Google Cloud (Ubuntu) Kurulumu  "
echo "=================================================="

APP_DIR="/opt/vitrinflow"
REPO_URL="https://github.com/SAMETDOGRUL/vitrinflowa-.git"

# 1. Sistem paketleri + Python + Git + Caddy (otomatik HTTPS)
sudo apt-get update -y
sudo apt-get install -y git python3 python3-venv python3-pip curl debian-keyring debian-archive-keyring apt-transport-https

if ! command -v caddy >/dev/null 2>&1; then
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | sudo gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | sudo tee /etc/apt/sources.list.d/caddy-stable.list >/dev/null
  sudo apt-get update -y
  sudo apt-get install -y caddy
fi

# 2. Projeyi indir / guncelle
if [ -d "$APP_DIR/.git" ]; then
  sudo git -C "$APP_DIR" pull origin main
else
  sudo mkdir -p "$APP_DIR"
  sudo chown -R "$USER:$USER" "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
fi

sudo chown -R "$USER:$USER" "$APP_DIR"
cd "$APP_DIR"

# 3. Python virtualenv + bagimliliklar + Playwright Chromium
python3 -m venv .venv
source .venv/bin/activate
pip install --upgrade pip
pip install -r requirements.txt
pip install playwright playwright-stealth
playwright install chromium
sudo .venv/bin/playwright install-deps chromium

# 4. Sunucunun dis IP adresini otomatik bul ve HTTPS domain (nip.io) olustur
PUBLIC_IP=$(curl -s ifconfig.me)
API_DOMAIN="${PUBLIC_IP}.nip.io"

# 5. .env dosyasi yoksa sablon olustur
if [ ! -f "$APP_DIR/.env" ]; then
  cat <<EOF > "$APP_DIR/.env"
APP_ENV=production
JWT_SECRET=$(openssl rand -hex 24)
RENDER_EXTERNAL_URL=https://${API_DOMAIN}
GEMINI_MODEL=gemini-3.5-flash-lite
GEMINI_API_KEY=
TELEGRAM_BOT_TOKEN=
TELEGRAM_API_ID=
TELEGRAM_API_HASH=
EOF
  echo "[!] $APP_DIR/.env olusturuldu. API anahtarlarinizi icine eklemeyi unutmayin."
fi

# 6. 7/24 systemd servisi (FastAPI + Telethon + Playwright)
sudo tee /etc/systemd/system/vitrinflow.service >/dev/null <<EOF
[Unit]
Description=VitrinFlow AI Backend API & Workers
After=network.target

[Service]
User=${USER}
WorkingDirectory=${APP_DIR}
EnvironmentFile=${APP_DIR}/.env
ExecStart=${APP_DIR}/.venv/bin/uvicorn src.api.main:app --host 127.0.0.1 --port 8000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl daemon-reload
sudo systemctl enable vitrinflow
sudo systemctl restart vitrinflow

# 7. Caddy otomatik HTTPS reverse proxy (80/443 -> 127.0.0.1:8000)
sudo tee /etc/caddy/Caddyfile >/dev/null <<EOF
${API_DOMAIN} {
    reverse_proxy 127.0.0.1:8000
}
EOF

sudo systemctl reload caddy || sudo systemctl restart caddy

echo ""
echo "=================================================="
echo "  KURULUM TAMAMLANDI!"
echo "  Canli HTTPS API Adresin: https://${API_DOMAIN}"
echo "  Saglik Testi:            https://${API_DOMAIN}/health"
echo "=================================================="
echo "Sonraki adim: nano ${APP_DIR}/.env ile GEMINI_API_KEY, TELEGRAM_API_ID, TELEGRAM_API_HASH ekle ve:"
echo "  sudo systemctl restart vitrinflow"
