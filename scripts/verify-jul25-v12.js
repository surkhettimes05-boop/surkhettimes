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
  const lastIdsPath = path.join(__dirname, 'last-published-jul25-v12.json');
  if (!fs.existsSync(lastIdsPath)) {
    console.log('last-published-jul25-v12.json not found yet.');
    return;
  }

  const ids = JSON.parse(fs.readFileSync(lastIdsPath, 'utf8'));
  console.log(`Verifying ${ids.length} documents in Sanity CMS...`);

  const query = `*[_id in $ids]{ _id, title, category, date, "slug": slug.current }`;
  const results = await client.fetch(query, { ids });

  console.log('Found articles in Sanity:');
  results.forEach((art, idx) => {
    console.log(`${idx + 1}. [${art.category}] ${art.title} (ID: ${art._id})`);
  });
}

verify();
