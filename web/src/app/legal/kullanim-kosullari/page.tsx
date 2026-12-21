export default function KullanimKosullariPage() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-zinc-700">
      <div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#FE6019]">
          Basecamp Politikaları İlhamlı Sade Dil
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-zinc-900">Kullanım Koşulları</h1>
        <p className="mt-2 text-zinc-500">
          Karmaşık hukuk dili olmadan, VitrinFlow AI kullanırken karşılıklı hak ve sorumluluklarımız.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">1. Hizmetin Kapsamı</h2>
        <p>
          VitrinFlow AI, kullanıcının kendi seçtiği Telegram gruplarındaki ürün fotoğraf ve
          açıklamalarını yapay zeka ile düzenleyip kendi Dolap ve Gardrops mağazalarına yüklemesine
          yardımcı olan bulut tabanlı bir otomasyon yazılımıdır.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">2. İlan İçeriği ve Marka/Telif Sorumluluğu</h2>
        <p>
          Yapay zekamız marka güvenliği filtresi ve PII temizliği uygular; ancak yayınlanan her
          ilanın nihai doğruluğu, fiyatlandırması, stok durumu ve pazaryeri (Dolap/Gardrops)
          kurallarına uygunluğu mağaza sahibinin sorumluluğundadır.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">3. Hesap Güvenliği ve Adil Kullanım</h2>
        <p>
          Hesap güvenliğiniz için her mağazada günlük ilan limiti (Anti-Ban) ve rastgele bekleme
          süresi (jitter) uygulanır. Platformu spam, yasa dışı ürün satışı veya başkalarının
          hesaplarına yetkisiz erişim amacıyla kullanmak yasaktır.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">4. İletişim</h2>
        <p>
          Kullanım koşullarıyla ilgili her türlü sorunuz için <strong>destek@vitrinflow.com</strong>{" "}
          adresinden bize ulaşabilirsiniz.
        </p>
      </section>
    </article>
  );
}
