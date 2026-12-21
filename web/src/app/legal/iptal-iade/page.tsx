export default function IptalIadePage() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-zinc-700">
      <div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#FE6019]">
          Taahhütsüz Abonelik
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-zinc-900">İptal &amp; İade Politikası</h1>
        <p className="mt-2 text-zinc-500">
          Şeffaf, sürpriz ücret içermeyen iptal ve iade kurallarımız.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">1. 14 Gün Ücretsiz Deneme</h2>
        <p>
          Tüm paketlerimizde 14 gün boyunca sistemi ücretsiz deneyebilirsiniz. Deneme süresi içinde
          istediğiniz an hiçbir gerekçe göstermeden iptal edebilirsiniz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">2. Abonelik İptali</h2>
        <p>
          VitrinFlow AI abonelikleri taahhütsüzdür. Dashboard → <strong>Abonelik &amp; Kota</strong>{" "}
          ekranından tek tıkla iptal edebilirsiniz. İptal sonrası mevcut ödeme döneminizin sonuna
          kadar tüm özelliklerden yararlanmaya devam edersiniz; sonraki dönem yenileme yapılmaz.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">3. Ücret İadesi</h2>
        <p>
          Teknik bir arıza nedeniyle hizmetten yararlanamadığınız durumlarda veya yanlışlıkla
          gerçekleşen yenilemelerde, ödeme tarihinden itibaren <strong>7 gün içinde</strong>{" "}
          <strong>destek@vitrinflow.com</strong> adresine yazarak tam ücret iadesi talep
          edebilirsiniz. İadeler 3–5 iş günü içinde ödeme yönteminize aktarılır.
        </p>
      </section>
    </article>
  );
}
