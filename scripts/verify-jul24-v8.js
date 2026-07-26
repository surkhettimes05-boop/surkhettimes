const fs = require('fs');
const path = require('path');
const { createClient } = require('@sanity/client');

// Parse .env.local manually
const envPath = path.join(__dirname, '..', '.env.local');
if (fs.existsSync(envPath)) {
  const envConfig = fs.readFileSync(envPath, 'utf8');
  envConfig.split(/\r?\n/).forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith('#')) {
      const equalsIdx = trimmed.indexOf('=');
      if (equalsIdx !== -1) {
        const key = trimmed.substring(0, equalsIdx).trim();
        let val = trimmed.substring(equalsIdx + 1).trim();
        val = val.replace(/^["']|["']$/g, '').trim();
        process.env[key] = val;
      }
    }
  });
}

const projectId = (process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || '91ibblyw').trim();
const dataset = (process.env.NEXT_PUBLIC_SANITY_DATASET || 'production').trim();
const token = process.env.SANITY_WRITE_TOKEN ? process.env.SANITY_WRITE_TOKEN.trim() : null;

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2023-01-01',
  useCdn: false,
  token,
});

async function verify() {
  const ids = [
    'eJ7skWqptDvdh6OpbPEKTL',
    'eJ7skWqptDvdh6OpbPEKUm',
    'eJ7skWqptDvdh6OpbPEKP2',
    'eJ7skWqptDvdh6OpbPEKQT',
    'eJ7skWqptDvdh6OpbPEKRu'
  ];

  const query = `*[_id in $ids]{_id, title, category, date, author, "hasCover": defined(coverImage.asset)}`;
  const results = await client.fetch(query, { ids });

  console.log('Verification Results from Sanity CMS:');
  console.log(JSON.stringify(results, null, 2));
}

verify();
