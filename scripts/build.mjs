import { access, cp, copyFile, mkdir, readdir, readFile, rm } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputDirectory = join(projectRoot, 'dist');

const publicFiles = [
  'index.html',
  '404.html',
  'robots.txt',
  'Image/Logo/favicon.ico',
  'Image/Logo/favicon.png',
  'Image/Logo/favicon.webp',
  'Image/Logo/favicon.jpg',
  'assets/css/site.css',
  'style.css',
  'app.js',
  'Image/Background/Kiri.webp',
  'Image/Background/Kiri.jpg',
  'Image/Background/pagess.webp',
  'Image/Background/pagess.jpg',
  'Image/Background/UMB.webp',
  'Image/Background/UMB.jpg',
  'Image/Background/Unla.webp',
  'Image/Background/Unla.jpg',
  'Image/Logo/Kampus/LOGO_IKOPIN.webp',
  'Image/Logo/Kampus/LOGO_IKOPIN.jpg',
  'Image/Logo/Organisasi/LOGO_IBC.webp',
  'Image/Logo/Organisasi/LOGO_IBC.jpg',
  'Image/Tampilan/PENGURUS.webp',
  'Image/Tampilan/PENGURUS.jpg',
  'Image/Tampilan/RAKER.webp',
  'Image/Tampilan/RAKER.jpg',
];

const pageDirectories = [
  'pengurus',
  'pendaftaran',
  'turnamen_eksternal',
  'pengukuhan',
  'musyawarah_Anggota',
  'bukber',
  'gathering',
  'latihan_rutin',
  'persahabatan',
  'sparing_rangking',
  'turnamen_internal',
  'demo_unc',
  'anniversarry',
  'endgrading',
];

const publicDirectories = [
  'Image/Dokumentasi',
  'Image/Struktur',
  'styles',
  ...pageDirectories,
];

for (const input of [...publicFiles, ...publicDirectories]) {
  await access(join(projectRoot, input));
}

await rm(outputDirectory, { recursive: true, force: true });
await mkdir(outputDirectory, { recursive: true });

for (const file of publicFiles) {
  const destination = join(outputDirectory, file);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(join(projectRoot, file), destination);
}

for (const directory of publicDirectories) {
  await cp(
    join(projectRoot, directory),
    join(outputDirectory, directory),
    { recursive: true },
  );
}

async function assertExactPath(baseDirectory, relativePath) {
  const parts = relativePath.split('/').filter(Boolean);
  let current = baseDirectory;
  for (const part of parts) {
    const entries = await readdir(current);
    if (!entries.includes(part)) {
      throw new Error(`Asset missing or case mismatch in dist/: ${relativePath}`);
    }
    current = join(current, part);
  }
}

const appScript = await readFile(join(projectRoot, 'app.js'), 'utf8');
const imageRefs = [...appScript.matchAll(/['"](Image\/[^'"]+)['"]/g)].map((match) => match[1].split('?')[0]);

for (const imageRef of imageRefs) {
  const webpRef = imageRef.replace(/\.(?:jpe?g)$/i, '.webp');
  const jpgRef = /\.(?:jpe?g)$/i.test(imageRef) ? imageRef : imageRef.replace(/\.webp$/i, '.jpg');
  await assertExactPath(outputDirectory, imageRef);
  await assertExactPath(outputDirectory, webpRef);
  await assertExactPath(outputDirectory, jpgRef);
}

console.log(`Static site ready in ${outputDirectory}`);
