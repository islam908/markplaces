const fs = require('fs');

const data = JSON.parse(fs.readFileSync('C:/laragon/www/Marktplace/Wilaya-Of-Algeria-master/Commune_Of_Algeria.json', 'utf8'));

const wilayaSlugMap = {
  1: 'adrar', 2: 'chlef', 3: 'laghouat', 4: 'oum-el-bouaghi', 5: 'batna',
  6: 'bejaia', 7: 'biskra', 8: 'bechar', 9: 'blida', 10: 'bouira',
  11: 'tamanrasset', 12: 'tebessa', 13: 'tlemcen', 14: 'tiaret', 15: 'tizi-ouzou',
  16: 'alger', 17: 'djelfa', 18: 'jijel', 19: 'setif', 20: 'saida',
  21: 'skikda', 22: 'sidi-bel-abbes', 23: 'annaba', 24: 'guelma', 25: 'constantine',
  26: 'medea', 27: 'mostaganem', 28: 'msila', 29: 'mascara', 30: 'ouargla',
  31: 'oran', 32: 'el-bayadh', 33: 'illizi', 34: 'bordj-bou-arreridj', 35: 'boumerdes',
  36: 'el-tarf', 37: 'tindouf', 38: 'tissemsilt', 39: 'el-oued', 40: 'khenchela',
  41: 'souk-ahras', 42: 'tipaza', 43: 'mila', 44: 'ain-defla', 45: 'naama',
  46: 'ain-temouchent', 47: 'ghardaia', 48: 'relizane', 49: 'el-mghair', 50: 'el-menia',
  51: 'ouled-djellal', 52: 'bordj-baji-mokhtar', 53: 'beni-abbes', 54: 'timimoun',
  55: 'touggourt', 56: 'djanet', 57: 'in-salah', 58: 'in-guezzam'
};

// Group communes by wilaya slug, filtering empty ar_name
const communesByWilaya = {};

// Initialize all wilayas
for (const [id, slug] of Object.entries(wilayaSlugMap)) {
  communesByWilaya[slug] = [];
}

for (const commune of data) {
  const wilayaId = parseInt(commune.wilaya_id);
  const slug = wilayaSlugMap[wilayaId];
  const arName = (commune.ar_name || '').trim();

  if (slug && arName) {
    communesByWilaya[slug].push(arName);
  }
}

// Build the TypeScript file
let ts = '/**\n';
ts += ' * Algerian communes (بلديات) organized by wilaya slug.\n';
ts += ' * Auto-generated from Commune_Of_Algeria.json\n';
ts += ' */\n\n';

ts += 'export const algerianCommunes: Record<string, string[]> = {\n';

// Output in wilaya_id order (1-58)
const orderedSlugs = Object.entries(wilayaSlugMap)
  .sort((a, b) => parseInt(a[0]) - parseInt(b[0]))
  .map(([, slug]) => slug);

for (const slug of orderedSlugs) {
  const communes = communesByWilaya[slug];
  if (communes.length === 0) continue;

  ts += `  "${slug}": [\n`;
  for (let i = 0; i < communes.length; i++) {
    const comma = i < communes.length - 1 ? ',' : ',';
    ts += `    "${communes[i]}"${comma}\n`;
  }
  ts += '  ],\n';
}

ts += '};\n\n';

ts += '/**\n';
ts += ' * Get communes (بلديات) for a given wilaya slug.\n';
ts += ' * @param slug - The wilaya slug (e.g. "alger", "oran", "constantine")\n';
ts += ' * @returns Array of commune Arabic names, or empty array if slug not found\n';
ts += ' */\n';
ts += 'export function getCommByWilayaSlug(slug: string): string[] {\n';
ts += '  return algerianCommunes[slug] || [];\n';
ts += '}\n';

fs.writeFileSync('C:/laragon/www/Marktplace/frontend/src/data/algerianLocations.ts', ts, 'utf8');

// Print summary
let totalCommunes = 0;
for (const slug of orderedSlugs) {
  const count = communesByWilaya[slug].length;
  totalCommunes += count;
  console.log(`  ${slug}: ${count} communes`);
}
console.log(`\nTotal: ${totalCommunes} communes across ${orderedSlugs.length} wilayas`);
console.log('File written to frontend/src/data/algerianLocations.ts');
