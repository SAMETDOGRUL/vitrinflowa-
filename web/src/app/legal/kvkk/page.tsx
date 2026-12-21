export default function KvkkPage() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-zinc-700">
      <div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#FE6019]">
          Son Güncelleme: Aralık 2026
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-zinc-900">KVKK Aydınlatma Metni</h1>
        <p className="mt-2 text-zinc-500">
          6698 Sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) kapsamında şeffaf veri işleme
          politikamız.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">1. Veri Sorumlusu</h2>
        <p>
          VitrinFlow AI Teknoloji (&quot;VitrinFlow AI&quot;) olarak kişisel verilerinizin güvenliğine en
          üst düzeyde önem veriyoruz. Tüm sorularınız için{" "}
          <strong>destek@vitrinflow.com</strong> adresinden bize ulaşabilirsiniz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">2. Hangi Verileri İşliyoruz?</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li><strong>Hesap Bilgileri:</strong> Ad-soyad, e-posta adresi, çalışma alanı adı ve abonelik paket bilgisi.</li>
          <li><strong>Telegram MTProto Oturumu:</strong> Yalnızca kendi onayınızla (telefon + 5 haneli kod) oluşturulan, kullanıcıya özel izole ve AES-256 şifreli oturum dosyası. <strong>Telegram şifreniz asla saklanmaz.</strong></li>
          <li><strong>Pazaryeri Mağaza Oturumu:</strong> Dolap ve Gardrops mağazalarınıza otomatik ilan yüklemek için oluşturulan şifreli tarayıcı oturumu (`storage_state`). <strong>Pazaryeri şifreleriniz veritabanına kaydedilmez.</strong></li>
          <li><strong>Ürün Verileri &amp; Presidio PII Temizliği:</strong> Telegram gruplarından seçtiğiniz ürün açıklamalarındaki telefon numarası, WhatsApp linki, IBAN ve e-posta gibi kişisel veriler Presidio tabanlı temizleyicimiz tarafından otomatik olarak maskelenir/silinir.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">3. Çok Kiracılı (Multi-Tenant) Veri İzolasyonu</h2>
        <p>
          Her kullanıcının verileri, Telegram grupları ve mağaza oturumları teknik olarak birbirinden
          izole edilmiştir. Hiçbir kullanıcı başka bir kullanıcının verilerine erişemez; verileriniz
          üçüncü taraflarla reklam veya pazarlama amacıyla paylaşılmaz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">4. KVKK Madde 11 Kapsamındaki Haklarınız</h2>
        <p>
          Verilerinizin işlenip işlenmediğini öğrenme, düzeltilmesini veya tamamen silinmesini talep
          etme hakkına sahipsiniz. Hesabınızı ve tüm şifreli oturumlarınızı dilediğiniz an{" "}
          <strong>destek@vitrinflow.com</strong> üzerinden veya panelden kalıcı olarak silebilirsiniz.
        </p>
      </section>
    </article>
  );
}
