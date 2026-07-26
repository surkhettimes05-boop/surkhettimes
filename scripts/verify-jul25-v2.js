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
  const idsFile = path.join(__dirname, 'last-published-ids.json');
  let ids = [
    'eJ7skWqptDvdh6OpbRDvfE',
    'eJ7skWqptDvdh6OpbRDvgf',
    'eJ7skWqptDvdh6OpbRDvi6',
    'eJ7skWqptDvdh6OpbRDvcM',
    'eJ7skWqptDvdh6OpbRDvdn'
  ];

  if (fs.existsSync(idsFile)) {
    ids = JSON.parse(fs.readFileSync(idsFile, 'utf8'));
  }

  const query = `*[_id in $ids]{ _id, title, category, date, author, "hasCoverImage": defined(coverImage) }`;
  const results = await client.fetch(query, { ids });
  console.log('Sanity CMS Verification Results:');
  results.forEach((item, i) => {
    console.log(`${i + 1}. [Category: ${item.category.toUpperCase()}] ${item.title}`);
    console.log(`   - ID: ${item._id}`);
    console.log(`   - Date: ${item.date}`);
    console.log(`   - Author: ${item.author}`);
    console.log(`   - Cover Image Uploaded: ${item.hasCoverImage}`);
  });
}

verify();
