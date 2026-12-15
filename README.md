# VitrinFlow AI — Telegram → AI → Dolap & Gardrops SaaS

Telegram toptancı gruplarından seçilen ürün fotoğrafı, açıklama ve fiyatlarını yapay zeka ile düzenleyip komisyon farkındalıklı net kâr fiyatıyla **Dolap** ve **Gardrops** mağazalarına otomatik yükleyen tam bulut SaaS platformu.

## Hızlı Başlangıç (Sadece 3 Adım)

### 1. Tokenları `.env` Dosyasına Yapıştır
Proje kökündeki `.env` dosyasını açıp sadece şu 2 satırı doldur:
```env
TELEGRAM_BOT_TOKEN=botfather_tokenin
GEMINI_API_KEY=google_ai_studio_keyin
```

### 2. Tüm SaaS Sistemini Tek Komutla Başlat
```powershell
docker compose up -d --build
```
- **Landing Page:** http://localhost:3000
- **SaaS Dashboard:** http://localhost:3000/dashboard
- **FastAPI Swagger:** http://localhost:8000/docs

### 3. Dolap & Gardrops Mağaza Oturumunu Kaydet (Tek Seferlik)
```powershell
python -m src.workers.login_helper dolap
python -m src.workers.login_helper gardrops
```
Açılan tarayıcıda 1 kez giriş yapıp `ENTER` tuşuna bas; oturum `storage/profiles/` altına kaydedilir ve worker'lar otomatik yayına başlar.
