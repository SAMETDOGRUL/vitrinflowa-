from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class PlatformMapping(BaseModel):
    dolap_category_hint: str = Field(description="Dolap için en yakın kategori yolu (ör. Kadın > Dış Giyim > Ceket)")
    gardrops_category_hint: str = Field(description="Gardrops için en yakın kategori yolu (ör. Kadın > Dış Giyim > Blazer Ceket)")


class ProductAttributes(BaseModel):
    brand: str = Field(description="Marka adı veya 'Butik / Belirtilmemiş'")
    condition: Literal["Yeni Etiketli", "Yeni Gibi", "Az Kullanılmış"] = Field(description="Ürün kondisyonu")
    size: Optional[str] = Field(default=None, description="Beden (S, M, L, XL, 38, 40 vb. veya null)")
    color: str = Field(description="Belirgin ana renk")
    material: Optional[str] = Field(default=None, description="Kumaş veya materyal tipi (ör. Keten, Pamuk vb. veya null)")


class PricingDetails(BaseModel):
    source_cost_tl: Optional[float] = Field(default=None, description="Ham metinden tespit edilen geliş maliyeti")
    suggested_price_tl: Optional[int] = Field(default=None, description="Tavsiye edilen satış fiyatı (TL tam sayı)")
    calculation_note: str = Field(description="Fiyatın nasıl hesaplandığına dair kısa açıklama")


class ListingEnrichmentResult(BaseModel):
    title: str = Field(max_length=60, description="Temiz, SEO uyumlu, emoji içermeyen ilan başlığı.")
    description: str = Field(max_length=1000, description="Alıcıya yönelik düzenlenmiş ürün açıklaması.")
    category_path: str = Field(description="İzin verilen kategorilerden en uygunu")
    platform_mapping: PlatformMapping
    attributes: ProductAttributes
    pricing: PricingDetails
    target_platforms: List[Literal["dolap", "gardrops"]] = Field(default=["dolap", "gardrops"])
    confidence_score: float = Field(ge=0.0, le=1.0, description="AI güven skoru (0-1 arası)")
    missing_fields: List[str] = Field(default_factory=list, description="Eksik kalan kritik alanlar (ör. 'price', 'size')")
    image_warnings: List[str] = Field(default_factory=list, description="Görsellerdeki filigran, telefon numarası veya kolaj uyarıları")
