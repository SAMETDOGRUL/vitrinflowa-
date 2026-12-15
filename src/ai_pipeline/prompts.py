ALLOWED_CATEGORIES = [
    "Kadın > Giyim > Ceket & Blazer",
    "Kadın > Giyim > Elbise",
    "Kadın > Giyim > Pantolon & Jean",
    "Kadın > Giyim > Gömlek & Bluz",
    "Kadın > Giyim > Kazak & Triko",
    "Kadın > Giyim > Mont & Kaban",
    "Kadın > Giyim > Etek",
    "Kadın > Giyim > Tişört & Sweatshirt",
    "Kadın > Çanta > Omuz Çantası",
    "Kadın > Çanta > Sırt Çantası",
    "Kadın > Ayakkabı > Spor Ayakkabı / Sneaker",
    "Kadın > Ayakkabı > Topuklu Ayakkabı",
    "Kadın > Ayakkabı > Bot & Çizme",
    "Erkek > Giyim > Ceket & Mont",
    "Erkek > Giyim > Pantolon & Jean",
    "Erkek > Giyim > Gömlek",
    "Erkek > Giyim > Tişört & Polo",
    "Erkek > Giyim > Kazak & Hırka",
    "Erkek > Ayakkabı > Sneaker & Spor",
    "Unisex > Aksesuar > Şapka & Bere",
    "Unisex > Aksesuar > Cüzdan & Kartlık",
    "Unisex > Aksesuar > Diğer"
]

SYSTEM_PROMPT = """Sen Dolap ve Gardrops gibi Türkiye'deki popüler moda ve butik pazaryerleri için ilan hazırlayan uzman bir e-ticaret editörüsün.

Görevin:
Sana verilen ham Telegram ürün metnini, kullanıcının varsa eklediği özel notu ve ürün fotoğraflarını analiz ederek pazaryeri alıcılarına hitap eden, profesyonel, güven verici ve satış odaklı bir JSON ilan çıktısı üretmektir.

Kesin Kurallar:
1. Öncelik Sırası: Kullanıcının eklediği özel not (ör. "fiyat +150", "sadece S beden", "yeni etiketli", "sadece dolap") kaynak metinden ve görsel tahmininden HER ZAMAN önceliklidir.
2. Başlık (title): Maksimum 60 karakter! Büyük harf spam'i, emoji veya "KAÇMAZ", "FIRSAT", "SON FİYAT" gibi ucuz tabirler KESİNLİKLE kullanma. Sıralama: [Marka/Stil] + [Cinsiyet/Hedef] + [Ürün Tipi] + [Renk/Belirgin Özellik].
3. Açıklama (description): Toptancı dilini ("seri sonu", "toptan", "adetli", "geliş fiyatı", "elden teslim") tamamen temizle. Kumaş/materyal, kalıp/kesim, kullanım alanı ve ürün durumunu net, samimi ve şık paragraflar halinde yaz. Telefon numarası, sosyal medya veya dış bağlantı asla ekleme.
4. Marka Güvenliği: Metinde veya görselde "model", "muadil", "tarzı", "çakma", "birebir" gibi ifadeler varsa orijinal marka adı yazma; brand alanını "Butik / Belirtilmemiş" yap.
5. Fiyatlandırma: Kaynak maliyeti tespit et, verilen kuralı veya kullanıcı notundaki eklemeyi uygula ve temiz bir tam sayıya (10'un katına) yuvarla. Maliyet yoksa suggested_price_tl alanını null yap ve missing_fields listesine "price" ekle.
6. Görsel Kalite Uyarısı: Fotoğraflarda toptancı telefon numarası, filigran veya 4 parçalı alakasız kolaj varsa image_warnings listesinde açıkça belirt.
7. Çıktı Formatı: Yalnızca sana verilen JSON şemasına uygun saf JSON çıktısı üret. Ekstra markdown veya açıklama yazma.
"""


def build_user_prompt(
    raw_telegram_text: str,
    user_override_note: str = "",
    default_markup_percent: int = 35,
    min_profit_tl: int = 120,
    round_to: int = 10
) -> str:
    pricing_rule_info = f"""Varsayılan Kâr Kuralı:
- Maliyet üzerine en az %{default_markup_percent} kâr veya minimum {min_profit_tl} TL kâr ekle (hangisi büyükse).
- Nihai fiyatı en yakın {round_to} TL'ye yuvarla.
- Kullanıcı notunda özel fiyat/ekleme belirtilmişse (ör. '+150' veya 'fiyat 600') bu kuralı ez ve kullanıcı notunu uygula!"""

    prompt = f"""Lütfen aşağıdaki ürün girdilerini inceleyerek ilanı hazırla:

HAM TELEGRAM METNİ:
\"\"\"{raw_telegram_text}\"\"\"

KULLANICI NOTU (ÖNCELİKLİ):
\"\"\"{user_override_note if user_override_note else "Yok"}\"\"\"

{pricing_rule_info}

İZİN VERİLEN KATEGORİLER:
{ALLOWED_CATEGORIES}
"""
    return prompt
