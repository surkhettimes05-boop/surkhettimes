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
  console.log('Verifying published articles for date: 2026-07-24 (latest 10)...');
  const query = `*[_type == "article" && date == "2026-07-24"] | order(_createdAt desc) [0...10] {
    _id,
    title,
    category,
    date,
    author,
    "hasCoverImage": defined(coverImage)
  }`;
  
  const articles = await client.fetch(query);
  console.log(`Found ${articles.length} articles for 2026-07-24 in Sanity:`);
  articles.forEach((a, i) => {
    console.log(`${i + 1}. [${a.category.toUpperCase()}] ${a.title}`);
    console.log(`   ID: ${a._id} | Author: ${a.author} | Cover Image: ${a.hasCoverImage}`);
  });
}

verify();
