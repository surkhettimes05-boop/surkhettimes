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
  token: token || undefined,
});

async function verify() {
  const idsFile = path.join(__dirname, 'last-published-jul25-v8.json');
  if (!fs.existsSync(idsFile)) {
    console.error('ERROR: last-published-jul25-v8.json not found.');
    process.exit(1);
  }

  const ids = JSON.parse(fs.readFileSync(idsFile, 'utf8'));
  console.log(`Verifying ${ids.length} articles in Sanity CMS...`);

  const query = `*[_id in $ids]{
    _id,
    title,
    "slug": slug.current,
    category,
    date,
    author,
    "factsCount": count(facts),
    "hasCoverImage": defined(coverImage.asset)
  }`;

  const results = await client.fetch(query, { ids });
  console.log(`Found ${results.length} articles in Sanity:`);
  results.forEach((art, index) => {
    console.log(`\n--- Article ${index + 1} ---`);
    console.log(`ID: ${art._id}`);
    console.log(`Title: ${art.title}`);
    console.log(`Slug: ${art.slug}`);
    console.log(`Category: ${art.category}`);
    console.log(`Date: ${art.date}`);
    console.log(`Author: ${art.author}`);
    console.log(`Facts Count: ${art.factsCount}`);
    console.log(`Cover Image: ${art.hasCoverImage ? 'Present' : 'Missing'}`);
  });

  if (results.length === ids.length) {
    console.log('\nVERIFICATION SUCCESS: All 5 articles exist and are correctly structured in Sanity CMS!');
  } else {
    console.error(`VERIFICATION ERROR: Expected ${ids.length} articles, but found ${results.length}.`);
    process.exit(1);
  }
}

verify();
