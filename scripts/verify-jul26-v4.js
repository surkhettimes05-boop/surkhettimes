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
  const idsFile = path.join(__dirname, 'last-published-jul26-v4.json');
  if (!fs.existsSync(idsFile)) {
    console.error('No last-published-jul26-v4.json found.');
    process.exit(1);
  }

  const ids = JSON.parse(fs.readFileSync(idsFile, 'utf8'));
  console.log(`Verifying ${ids.length} articles from Sanity CMS...`);

  const query = `*[_id in $ids]{ _id, title, category, date, author }`;
  const results = await client.fetch(query, { ids });

  console.log('Published Articles Found in Sanity CMS:');
  results.forEach((art, idx) => {
    console.log(`[${idx + 1}] ID: ${art._id}`);
    console.log(`    Title: ${art.title}`);
    console.log(`    Category: ${art.category}`);
    console.log(`    Date: ${art.date}`);
    console.log(`    Author: ${art.author}\n`);
  });

  if (results.length === ids.length) {
    console.log('SUCCESS: All 5 articles successfully verified in Sanity CMS!');
  } else {
    console.warn(`WARNING: Expected ${ids.length} articles, found ${results.length}.`);
  }
}

verify();
