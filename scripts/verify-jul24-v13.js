const fs = require('fs');
const path = require('path');
const { createClient } = require('@sanity/client');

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
    'eJ7skWqptDvdh6OpbQ9RUF',
    'eJ7skWqptDvdh6OpbQ9RVg',
    'eJ7skWqptDvdh6OpbQ9RX7',
    'eJ7skWqptDvdh6OpbQ9RYY',
    'eJ7skWqptDvdh6OpbQ9RZz'
  ];
  
  console.log('Verifying published documents in Sanity CMS by ID:');
  const query = `*[_id in $ids] {
    _id,
    title,
    category,
    date,
    author,
    "slug": slug.current,
    "hasCover": defined(coverImage)
  }`;
  
  const articles = await client.fetch(query, { ids });
  console.log(`Found ${articles.length} newly published articles:`);
  articles.forEach((a, i) => {
    console.log(`\n[${i + 1}] ID: ${a._id}`);
    console.log(`    Title: ${a.title}`);
    console.log(`    Category: ${a.category} | Date: ${a.date} | Author: ${a.author}`);
    console.log(`    Slug: ${a.slug} | Cover Image: ${a.hasCover}`);
  });
}

verify().catch(console.error);
