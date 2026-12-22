export default function MesafeliSatisPage() {
  return (
    <article className="space-y-6 text-sm leading-relaxed text-zinc-700">
      <div>
        <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#FE6019]">
          6502 Sayılı Kanun Uyumlu
        </span>
        <h1 className="mt-3 text-3xl font-extrabold text-zinc-900">Mesafeli Satış Sözleşmesi</h1>
        <p className="mt-2 text-zinc-500">
          VitrinFlow AI dijital SaaS abonelik paketlerine ilişkin mesafeli satış sözleşmesi.
        </p>
      </div>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">1. Taraflar</h2>
        <p>
          <strong>Satıcı:</strong> VitrinFlow AI Teknoloji (İletişim: destek@vitrinflow.com)<br />
          <strong>Alıcı:</strong> VitrinFlow AI platformuna üye olup dijital abonelik paketini satın
          alan gerçek veya tüzel kişi.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">2. Sözleşme Konusu Hizmet &amp; Paketler</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Ücretsiz Paket:</strong> ₺0/ay (20 AI İlan, 2 Mağaza)</li>
          <li><strong>Butik Paketi:</strong> ₺299/ay (1.000 AI İlan, Dolap + Gardrops 4 Mağaza Dahil)</li>
          <li><strong>Pro / Ajans Paketi:</strong> ₺799/ay (5.000+ AI İlan, 10 Mağaza + İzole TR Proxy)</li>
        </ul>
        <p className="mt-2">
          Tüm paketlerde yeni kullanıcılar için <strong>14 gün ücretsiz deneme</strong> hakkı
          tanımlanır. Deneme süresi bitmeden iptal edilen aboneliklerden herhangi bir ücret tahsil
          edilmez.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-zinc-900">3. İfa ve Teslimat</h2>
        <p>
          Hizmet tamamen dijital (bulut SaaS) nitelikte olup ödeme onayını takiben anında kullanıcının
          hesabına tanımlanır.
        </p>
      </section>
    </article>
  );
}
