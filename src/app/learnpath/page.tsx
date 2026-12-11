import Link from "next/link";
import { ArrowDown, ChevronRight } from "lucide-react";
import { getProblemSummaries } from "@/features/problems";
import { getMessages } from "@/i18n/server";
import Image from "next/image";

const TOPIC_KEYS = ["basics", "dataStructures", "algorithms", "math", "trees", "graphs", "dp"] as const;
type TopicKey = (typeof TOPIC_KEYS)[number];

// Problemleri slug olarak buraya ekle. Adları seçili dilde problems klasöründen gelir.
const PROBLEMS: Record<TopicKey, string[]> = {
  basics: [
    "rakamlar-toplami",
    "sayi-basamak-toplami",
    "sesli-harf-sayisi",
    "kelime-sayisi",
    "artan-mi",
    "tek-cift-indeksi",
    "indekslerin-alternatif-toplami",
    "ters-metin",
    "palindrom-mu",
    "kelimeleri-ters-sirala",
  ],
  dataStructures: [
    "diziyi-saga-kaydir",
    "sifirlari-sona-tasi",
    "matrisi-transpoze-et",
    "bagli-listeyi-ters-cevir",
    "bagli-listenin-ortasi",
    "bagli-liste-dongusu",
    "parantez-dengesi",
    "harf-sayilari-ayni-mi",
    "frekans-eslesmesi",
    "k-en-buyuk-deger",
    "pencere-en-buyukleri",
    "daha-sicak-gun-bekle",
  ],
  algorithms: [
    "renkleri-sirala",
    "sirali-dizide-arama",
    "ekleme-yerini-bul",
    "hedef-aralik-indisleri",
    "tam-karekok",
    "sirali-cift-toplami",
    "en-uzun-tekrarsiz-parca",
    "aralik-toplami",
    "alt-dizi-hedef-sayisi",
    "en-cok-toplanti",
    "farkli-siralari-uret",
    "parantez-dizileri-uret",
  ],
  math: [
    "en-buyuk-ortak-bolen",
    "ikinin-kuvveti-mi",
    "asal-sayi-adedi",
    "pascal-satiri",
    "bir-sayisindaki-bitler",
    "bit-fark-sayisi",
    "tek-kalan-sayi",
  ],
  trees: [
    "agac-seviyelerini-don",
    "dizi-kodlu-agac-derinligi",
    "en-yuksek-agac-yolu",
    "arama-agaci-dogrula",
    "ikili-arama-agacinda-ara",
    "bst-kth-kucuk-deger",
    "en-kisa-kokle-degistir",
    "oneke-gore-sozcuk-say",
  ],
  graphs: [
    "graf-yolu-var-mi",
    "kara-bolgelerini-say",
    "ikili-renklenebilir-mi",
    "izgarada-sozcuk-bul",
    "hedefe-ulasmak-icin-min-adim",
    "en-kisa-ag-yolu",
    "en-kisa-istasyon-mesafeleri",
    "ders-sirasi-mumkun-mu",
    "ag-baglantilarini-duzenle",
    "en-ucuz-kablo-agaci",
  ],
  dp: [
    "en-ucuz-merdiven",
    "yan-yana-olmayan-toplam",
    "halka-devresinde-en-yuksek-toplam",
    "en-yuksek-alt-dizi-toplami",
    "izgara-en-dusuk-yol",
    "engelli-izgara-yollari",
    "en-buyuk-dolu-kare",
    "minimum-bozuk-para-adedi",
    "bozuk-para-yollari",
    "en-uzun-ortak-alt-dizi",
    "en-uzun-yukselen-seri",
    "en-az-duzenleme",
    "en-uzun-palindrom",
    "balonlari-patlat",
  ],
};

// Her konunun resmi: public/learnpath/ klasöründen gelir.
const IMAGES: Record<TopicKey, string> = {
  basics: "/learnpath/basics.svg",
  dataStructures: "/learnpath/data-structures.svg",
  algorithms: "/learnpath/algorithms.svg",
  math: "/learnpath/math.svg",
  trees: "/learnpath/trees.svg",
  graphs: "/learnpath/graphs.svg",
  dp: "/learnpath/dp.svg",
};

export default async function LearnPathPage() {
  const { locale, m } = await getMessages();

  // slug -> seçili dildeki problem adı
  const summaries = await getProblemSummaries(locale);
  const titles = new Map(summaries.map((problem) => [problem.slug, problem.title]));

  return (
    <div className="space-y-10">
      <div className="border-b border-border pb-6">
        <h1 className="text-3xl font-extrabold text-foreground">{m.learnPath.title}</h1>
      </div>

      <ol>
        {TOPIC_KEYS.map((key, index) => {
          const slugs = PROBLEMS[key];
          const info = m.learnPath.descriptions[key];
          const isLast = index === TOPIC_KEYS.length - 1;

          return (
            <li key={key} className="flex gap-4 sm:gap-6">
              {/* Sol şerit: numara + çizgi + ok */}
              <div className="flex flex-col items-center">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-base font-bold text-white shadow-md">
                  {index + 1}
                </span>
                {!isLast && (
                  <div className="flex flex-1 flex-col items-center py-1">
                    <span className="w-0.5 flex-1 rounded-full bg-border" />
                    <ArrowDown className="my-1 h-5 w-5 text-primary" aria-hidden="true" />
                  </div>
                )}
              </div>

              {/* Aşama kartı: sol problemler, sağ açıklama */}
              <section
                className={`min-w-0 flex-1 rounded-xl border border-border bg-surface p-5 shadow-sm ${
                  isLast ? "" : "mb-6"
                }`}
              >
                <h2 className="text-lg font-semibold text-foreground sm:text-xl">
                  {m.learnPath.topics[key]}
                </h2>

                <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-6">
                  {/* Sol: problemler */}
                  <div>
                    {slugs.length === 0 ? (
                      <p className="text-sm text-muted-foreground">{m.learnPath.empty}</p>
                    ) : (
                      <ul className="divide-y divide-border overflow-hidden rounded-lg border border-border">
                        {slugs.map((slug) => (
                          <li key={slug}>
                            <Link
                              href={`/problems/${slug}`}
                              className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm text-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                            >
                              <span>{titles.get(slug) ?? slug}</span>
                              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {/* Sağ: konunun amacı ve kapsamı (mobilde problemlerin üstünde) */}
                  <aside className="order-first space-y-4 border-b border-border pb-4 md:order-last md:border-b-0 md:border-l md:pb-0 md:pl-6">
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {m.learnPath.goalLabel}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{info.goal}</p>
                    </div>
                    <div>
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-primary">
                        {m.learnPath.coversLabel}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{info.covers}</p>
                    </div>
                    <Image
                      src={IMAGES[key]}
                      alt=""
                      width={480}
                      height={270}
                      unoptimized
                      className="w-full rounded-lg border border-border"
                    />
                  </aside>
                </div>
              </section>
            </li>
          );
        })}
      </ol>
    </div>
  );
}