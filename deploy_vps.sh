#!/usr/bin/env bash
set -e

echo "=== VitrinFlow AI — Tek Komutlu Ubuntu VPS Kurulumu ==="

if ! command -v docker &> /dev/null; then
  echo "[1/4] Docker kuruluyor..."
  curl -fsSL https://get.docker.com | sh
fi

if [ ! -d "vitrinflowa-" ]; then
  echo "[2/4] Repo klonlanıyor..."
  git clone https://github.com/SAMETDOGRUL/vitrinflowa-.git
fi

cd vitrinflowa-
git pull origin main

if [ ! -f ".env" ]; then
  cp .env.example .env
  echo "[3/4] .env oluşturuldu. Lütfen TELEGRAM_API_ID, TELEGRAM_API_HASH, TELEGRAM_BOT_TOKEN ve GEMINI_API_KEY değerlerini .env içine girin!"
fi

echo "[4/4] FastAPI + PostgreSQL + Redis başlatılıyor..."
docker compose up -d --build postgres redis api

echo "=== TAMAMLANDI! ==="
echo "API Adresi: http://$(curl -s ifconfig.me):8000/health"
echo "Netlify -> Environment variables -> NEXT_PUBLIC_API_URL olarak bu adresi ekleyin."
