# VitrinFlow AI — SaaS Ürün & Teknik Mimari Tasarımı

Mevcut tek kullanıcılı Telegram → AI → Dolap/Gardrops otomasyonunun, çok kiracılı (multi-tenant), ölçeklenebilir ve gelir odaklı bir **B2B/B2C SaaS platformuna** dönüştürülme planıdır.

---

## 1. SaaS Değer Önerisi & Hedef Kitle

- **Hedef Müşteriler:** Telegram toptancı gruplarından ürün seçip Dolap/Gardrops'ta satış yapan butikler, ikinci el/vintage mağazalar ve çoklu mağaza yöneten e-ticaret ajansları.
- **Çözülen Ana Problem:** Fotoğraf indirme, başlık/açıklama yazma, komisyon hesabı yapma ve iki farklı pazaryerine tek tek ürün girme zahmetini **%90 azaltarak** 10 dakikalık işi **tek dokunuşlu onaya** indirir.

---

## 2. Paket & Fiyatlandırma Modeli (Monetization)

| Özellik | Başlangıç (₺499/ay) | Büyüme / Pro (₺1.290/ay) | Ajans / Scale (₺3.490/ay) |
| :--- | :---: | :---: | :---: |
| **Aylık AI İlan Kotası** | 150 İlan | 1.000 İlan | 5.000 İlan |
| **Bağlı Mağaza (Dolap + Gardrops)** | 1 Çift (2 Hesap) | 3 Çift (6 Hesap) | 15 Çift (30 Hesap) |
| **Telegram Eşleştirme** | Merkezi SaaS Botu | Merkezi + Özel Bot (BYOB) | Çoklu Kanal + Webhook |
| **Anti-Ban Jitter & Proxy** | Paylaşımlı Standart | Hesaba Özel TR Proxy | Dedicated Worker Havuzu |
| **Pazaryeri Komisyon Hesaplayıcı** | Sabit Marj | Dinamik Komisyon + Net Kâr | Kategori Bazlı Akıllı Kural |
| **Ekip Üyesi (RBAC)** | 1 Kullanıcı | 3 Kullanıcı | Sınırsız + Audit Log |
| **Onay Arayüzü** | Telegram Kartı | Telegram + Web Taslak Editörü | Web Toplu Onay + API |

> **Ek Gelir (Add-on):** Kota aşımında ekstra 250 AI İlan Paketi (₺199) veya Hesaba Özel Mobil/Residential Proxy (₺250/ay).

---

## 3. SaaS Onboarding Akışı (Sürtünmesiz Kurulum)

Tek kullanıcılı projede kullanıcıdan `.env` doldurması ve `BotFather`'dan token alması bekleniyordu. SaaS ürününde kurulum **3 dakikalık sihirbaza** dönüştürülür:

1. **Çalışma Alanı (Workspace) Oluşturma:** Mağaza adı, varsayılan kâr marjı ve kategori odağı seçilir.
2. **Tek Kodla Telegram Bağlantısı:** Kullanıcı kendi BotFather token'ı ile uğraşmak yerine Telegram'da `@VitrinFlowBot`u kendi Seçim Kanalına ekler ve `/bagla VTR-8492` yazar. Sistem kanalı otomatik olarak o `organization_id` ile eşleştirir.
3. **Bulut Tarayıcı Oturum Kasası (Remote Login):** Kullanıcıya Playwright tarayıcısı sunucu tarafında (veya masaüstü yardımcı ajan / noVNC penceresi ile) açılır; giriş yaptıktan sonra `storage_state` AES-256-GCM ile şifrelenip `marketplace_accounts` kasasına kaydedilir.

---

## 4. Çok Kiracılı (Multi-Tenant) Teknik Mimari

```text
+-----------------------------------------------------------------------+
|                    SAAS WEB PANELİ & API GATEWAY                      |
|  - Next.js / FastAPI REST API + JWT Auth + RBAC (Owner/Editor/Viewer) |
|  - Workspace Switcher, Toplu Onay, Fiyat Kuralı Motoru, Fatura/Kota   |
+-----------------------------------------------------------------------+
                   |                               |
                   v                               v
+----------------------------------+   +--------------------------------+
|  MERKEZİ TELEGRAM GATEWAY        |   |  KULLANIM & KOTA BEKÇİSİ       |
|  - /bagla <code> ile kanal       |   |  - Redis Token Bucket / Sayaç  |
|    kimliğini tenant'a eşler      |   |  - Kota dolunca AI'ı durdurur  |
+----------------------------------+   +--------------------------------+
                   |
                   v
+-----------------------------------------------------------------------+
|               İZOLASYONLU AI & MEDYA İŞLEME HATTI                     |
|  - Tenant bazlı fiyat kuralı + pazaryeri komisyon kesintisi hesabı    |
|  - S3 / R2 tenant klasörleri: s3://media/{org_id}/{product_id}/...    |
+-----------------------------------------------------------------------+
                   |
                   v
+-----------------------------------------------------------------------+
|          ADİL DAĞITIMLI PLAYWRIGHT WORKER HAVUZU (FAIR QUEUE)         |
|  - Her mağaza hesabı için ayrı Residential Proxy (IP çakışması yok)   |
|  - Şifreli storage_state decrypt -> headless/headful context          |
|  - Hesap bazlı rate-limit & jitter (bir kiracının hatası diğerini     |
|    yavaşlatmaz veya bloklamaz)                                        |
+-----------------------------------------------------------------------+
```

### Kritik SaaS Güvenlik & Ölçekleme Kararları

1. **Veri İzolasyonu (PostgreSQL RLS):** Tüm ana tablolara (`products`, `platform_listings`, `listing_events`, `pricing_rules`) `organization_id` eklenir; Row-Level Security ile çapraz veri sızıntısı engellenir.
2. **IP & Parmak İzi İzolasyonu:** Aynı sunucu IP'sinden 50 farklı Dolap mağazasına yükleme yapılırsa tüm hesaplar risk altına girer. Her `marketplace_accounts` kaydına ayrı `proxy_endpoint_id` ve benzersiz tarayıcı parmak izi (User-Agent, viewport, locale) atanır.
3. **Net Kâr Motoru (Komisyon Farkındalığı):** Toptan fiyatın üzerine sadece `+170 TL` eklemek pazaryeri komisyonunu hesaba katmaz. SaaS kural motoru formülü:
   $$\text{Satış Fiyatı} = \text{Yuvarla}\left(\frac{\text{Geliş Maliyeti} + \text{Hedef Net Kâr} + \text{Kargo Payı}}{1 - \text{Platform Komisyon Oranı}}\right)$$
4. **Adil Kuyruk (Fair-Share Scheduling):** Worker havuzu tek bir büyük kiracının 500 ilanı yüzünden diğer kullanıcıları bekletmez; `marketplace_account_id` bazlı `round-robin` ve `scheduled_at <= NOW()` seçimi yapar.

---

## 5. Yol Haritası

- **Faz 1 (MVP SaaS):** Merkezi Telegram Bot eşleştirme, `organization_id` migrasyonu (`002_saas_multitenant.sql`), Web Taslak Onay ekranı ve kota takibi.
- **Faz 2 (Ödeme & Otomasyon):** iyzico / Stripe abonelik entegrasyonu, otomatik proxy havuzu ve remote noVNC oturum bağlama ekranı.
- **Faz 3 (Büyüme):** Stok tükenince otomatik yayından kaldırma, Trendyol/Shopier dışa aktarım ve ajanslar için beyaz etiket (White-Label) panel.
