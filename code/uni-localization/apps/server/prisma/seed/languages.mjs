import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';

const require = createRequire(import.meta.url);
const { PrismaClient } = require('@prisma/client');
const root = dirname(fileURLToPath(import.meta.url));
const languages = JSON.parse(await readFile(join(root, 'languages.json'), 'utf8'));
const databaseUrl = process.env.DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/uni_localization?schema=public';
const prisma = new PrismaClient({ adapter: new PrismaPg(databaseUrl) });

try {
  for (const language of languages) {
    await prisma.language.upsert({
      where: { code: language.code },
      create: language,
      update: {
        name: language.name,
        englishName: language.englishName,
        nativeName: language.nativeName,
        rtl: language.rtl,
      },
    });
  }
  console.log(`Seeded ${languages.length} languages by stable language code.`);
} finally {
  await prisma.$disconnect();
}
