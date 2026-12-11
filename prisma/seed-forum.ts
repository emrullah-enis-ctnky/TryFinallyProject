/**
 * Forum için örnek veriler (demo ve yeni kurulum). Tekrar çalıştırılabilir: var olan konuları yeniden eklemez.
 * Başlatma: npm run db:seed
 */
import { existsSync } from "node:fs";

for (const file of [".env.local", ".env"]) {
  if (existsSync(file)) process.loadEnvFile(file);
}

const THREADS = [
  {
    title: "Döngüler (for / while) gerçek hayatta tam olarak ne işe yarar?",
    content:
      "Yazılıma yeni başladım ve döngü kavramını anlamaya çalışıyorum. Kod yazarken aynı işlemi tekrar tekrar yapmaktan başka nerede kullanırız?",
    category: "genel",
    tags: ["başlangıç", "döngüler", "mantık"],
    answer: "Bir listedeki her öğrenciye not hesaplamak ya da kullanıcı doğru şifreyi girene kadar tekrar sormak gibi durumlarda.",
  },
  {
    title: "Değişken tanımlarken let ile const arasındaki fark nedir?",
    content: "JavaScript öğrenirken hangisini ne zaman seçmeliyim? İkisi de veri tutuyor gibi görünüyor.",
    category: "javascript",
    tags: ["javascript", "değişkenler", "temel"],
    answer: null,
  },
];

async function main() {
  const { default: db } = await import("../src/lib/db");
  const demo = await db.user.upsert({
    where: { email: "demo@tryfinally.com" },
    update: {},
    create: { email: "demo@tryfinally.com", name: "Demo Kullanıcı" },
  });

  let created = 0;
  for (const item of THREADS) {
    if (await db.thread.findFirst({ where: { title: item.title } })) continue;
    const thread = await db.thread.create({
      data: { title: item.title, content: item.content, category: item.category, tags: item.tags, authorId: demo.id },
    });
    if (item.answer) {
      await db.comment.create({ data: { threadId: thread.id, content: item.answer, authorId: demo.id } });
    }
    created += 1;
  }
  console.log(`Forum: ${created} örnek konu eklendi (${THREADS.length - created} zaten vardı).`);
  await db.$disconnect();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
