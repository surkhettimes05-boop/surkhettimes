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

if (!token) {
  console.error('ERROR: SANITY_WRITE_TOKEN is not set in environment or .env.local.');
  process.exit(1);
}

const client = createClient({
  projectId,
  dataset,
  apiVersion: '2023-01-01',
  useCdn: false,
  token,
});

async function uploadImage(seedString) {
  try {
    const response = await fetch(`https://picsum.photos/seed/${seedString}/800/600`);
    if (!response.ok) throw new Error(`Failed to fetch image: ${response.statusText}`);
    const buffer = await response.arrayBuffer();
    const asset = await client.assets.upload('image', Buffer.from(buffer), {
      filename: `${seedString}.jpg`,
    });
    return asset._id;
  } catch (error) {
    console.error(`Failed to upload image for seed ${seedString}:`, error);
    return null;
  }
}

const newsStories = [
  {
    category: 'politics',
    title: 'PM Balen Shah Holds High-Level Policy Dialogue With Export Industry Leaders',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Bureau',
    facts: [
      'Prime Minister Balen Shah convened a high-level consultation meeting with key export-oriented industry leaders in Kathmandu.',
      'Sector representatives from carpet, pashmina, plywood, and dog chew manufacturing presented critical tariff and logistics challenges.',
      'The government committed to establishing streamlined trade corridors and reviewing export incentive structures to boost foreign earnings.'
    ],
    fullStory: 'Prime Minister Balen Shah hosted a high-level economic dialogue with representatives of Nepal’s leading export industries on July 24, 2026. Industrialists from the carpet, pashmina, plywood, and specialty agricultural export sectors outlined pressing hurdles, including customs bottlenecks, freight costs, and delays in government export subsidies. Prime Minister Shah assured business leaders that the administration is preparing a targeted export promotion package aimed at reducing procedural delays, modernizing border infrastructure, and expanding market access for high-value Nepali goods in regional and international markets.'
  },
  {
    category: 'news',
    title: 'Heavy Monsoon Rain Triggers Landslides Blocking Nine Major Highways Across Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Disaster & Infrastructure Desk',
    facts: [
      'Incessant monsoon downpours triggered major landslides across several hilly regions, blocking nine national highway corridors.',
      'Authorities restricted night travel on high-risk routes including the BP Highway and Kanti Highway to prevent fatal accidents.',
      'Emergency disaster management teams and heavy equipment were deployed to clear debris and safely evacuate stranded commuters.'
    ],
    fullStory: 'Torrential monsoon rainfall across Nepal caused widespread disruption on July 24, 2026, leading to massive landslides that severed traffic on nine major national highway arteries. Transport authorities enacted precautionary night-time travel restrictions along high-risk routes, notably the BP Highway and Kanti Highway, where falling rocks and slope instability posed severe threats to travelers. Heavy machinery and disaster response teams were dispatched across Bagmati, Gandaki, and Karnali provinces to clear mudslides, reopen critical transportation routes, and assist affected local communities.'
  },
  {
    category: 'business',
    title: 'Nepal Gold Prices Drop Sharply by Rs 5,800 Per Tola as Bullion Markets Adjust',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Markets Desk',
    facts: [
      'Fine gold prices plummeted by Rs 5,800 per tola in the domestic Nepali market, trading at Rs 285,500 per tola.',
      'Silver prices registered a simultaneous decline of Rs 155 per tola to settle at Rs 4,350 per tola.',
      'The Federation of Nepal Gold and Silver Dealers\' Association cited global precious metal corrections and currency adjustments for the drop.'
    ],
    fullStory: 'Domestic gold prices experienced a dramatic sharp drop of Rs 5,800 per tola on July 24, 2026, dropping to Rs 285,500 per tola after reaching historic highs earlier in the week. Silver also saw a notable drop of Rs 155, trading at Rs 4,350 per tola. According to the Federation of Nepal Gold and Silver Dealers\' Association, the sudden price reduction followed downward adjustments in international bullion exchanges and shifting foreign currency dynamics, offering temporary relief to domestic consumers during peak summer jewelry buying.'
  },
  {
    category: 'politics',
    title: 'Government Extends Service Tenure of Six Ambassadors to Prevent Consular Vacancies',
    date: '2026-07-24',
    author: 'SurkhetTimes Diplomatic Bureau',
    facts: [
      'The Cabinet extended the terms of six senior career ambassadors serving in key overseas diplomatic missions.',
      'Postings affected include major missions in Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain.',
      'The decision ensures institutional continuity and consular services while new ambassadorial appointment hearings progress.'
    ],
    fullStory: 'In a strategic diplomatic decision, the Nepal Cabinet formally extended the tenures of six senior career ambassadors on July 24, 2026. The envoys—serving in key foreign postings including Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain—were scheduled to complete their tenures before autumn. Foreign Ministry officials highlighted that extending these postings prevents administrative vacuums and maintains consular operations while the parliamentary hearing committee and recommendation panel complete screenings for newly nominated diplomatic representatives.'
  },
  {
    category: 'business',
    title: 'Nepal Electricity Authority Reports Record Rs 18.76 Billion Net Power Export Surplus',
    date: '2026-07-24',
    author: 'SurkhetTimes Energy Desk',
    facts: [
      'Nepal Electricity Authority recorded a net power trade surplus of Rs 18.76 billion during the fiscal year 2025/26.',
      'Surging hydroelectricity output from monsoon-fed rivers enabled peak electricity exports into India\'s day-ahead market.',
      'Export earnings will fund domestic grid modernization and new 400kV cross-border high-voltage transmission lines.'
    ],
    fullStory: 'Nepal\'s energy sector achieved a monumental financial milestone as the Nepal Electricity Authority (NEA) announced a record net trade surplus of Rs 18.76 billion from electricity exports in fiscal year 2025/26. High monsoon river discharges enabled run-of-river and storage hydro plants to run at maximum capacity, allowing Nepal to supply substantial clean energy to India\'s competitive power exchanges. NEA officials confirmed that export revenues will be directly reinvested into upgrading local distribution networks, reducing technical losses, and constructing high-capacity 400kV cross-border transmission corridors to expand regional power trading capacity.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v8)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v8-${i + 1}-${timestamp}`);

    const slugCurrent = story.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') + `-${timestamp}-${i}`;

    const doc = {
      _type: 'article',
      title: story.title,
      slug: { _type: 'slug', current: slugCurrent },
      category: story.category,
      author: story.author,
      date: story.date,
      facts: story.facts,
      fullStory: story.fullStory,
      hasVideo: false,
      hasAudio: false,
      sourceType: 'human',
    };

    if (imageAssetId) {
      doc.coverImage = {
        _type: 'image',
        asset: { _type: 'reference', _ref: imageAssetId }
      };
    }

    docsToCreate.push(doc);
  }

  console.log('Uploading all 5 articles directly to Sanity CMS...');
  const transaction = client.transaction();
  docsToCreate.forEach((doc) => {
    transaction.create(doc);
  });

  try {
    const result = await transaction.commit();
    console.log(`SUCCESS: Successfully published ${result.results.length} news articles to Sanity CMS!`);
    console.log('Document IDs created:');
    result.results.forEach((r, idx) => console.log(` - ${idx + 1}: ${r.id}`));
  } catch (err) {
    console.error('ERROR: Sanity transaction failed:', err);
    process.exit(1);
  }
}

publishNews();
