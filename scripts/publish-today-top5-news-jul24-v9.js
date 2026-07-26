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
    title: 'Nepali Congress President Gagan Thapa Leads High-Level Negotiations to Prevent Internal Party Split',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'NC President Gagan Thapa initiated direct mediation efforts between establishing leadership and rival factions ahead of a proposed national gathering on August 14.',
      'Internal disputes intensified over party leadership consensus, delegate selection, and upcoming general convention preparations.',
      'Party leaders emphasized the importance of unified decision-making to maintain government stability in coalition politics.'
    ],
    fullStory: 'Nepali Congress President Gagan Thapa held urgent high-level reconciliation talks on July 24, 2026, aimed at defusing growing internal tensions within the party ahead of a rival faction gathering scheduled for August 14. Non-establishment leaders had voiced strong dissatisfaction over recent leadership decisions and committee appointments. In response, Thapa convened key representatives to establish a joint consensus committee, stressing that internal solidarity within Nepal’s largest democratic party is essential for maintaining parliamentary stability and effectively navigating ongoing coalition challenges.'
  },
  {
    category: 'politics',
    title: 'Cabinet Declares Usury & Metered Interest Contracts Invalid Amid Regulatory Scrutiny',
    date: '2026-07-24',
    author: 'SurkhetTimes Legal & Governance Desk',
    facts: [
      'The Nepal Cabinet officially invalidated loan contracts and informal documents linked to predatory "meter-interest" usury.',
      'The landmark decision follows prolonged agitations and sit-ins by affected victims demanding debt relief and legal protection.',
      'Legal experts highlighted complex implementation hurdles regarding retrospective enforcement and civil court jurisdiction.'
    ],
    fullStory: 'In a major policy decision on July 24, 2026, the Cabinet officially declared all informal loan deeds, promissory notes, and extortionate agreements linked to usury ("meter-interest") completely invalid. The executive order comes after months of protests in Kathmandu by micro-borrowers and rural victims who fell into severe debt traps engineered by predatory lenders. While victim advocacy groups celebrated the decree, legal analysts and financial experts cautioned that enforcing the retroactive cancellation will require specialized judicial tribunals and swift amendments to existing commercial laws.'
  },
  {
    category: 'business',
    title: 'Nepal Merchandise Exports Hit Record Rs 315.29 Billion Milestone in Fiscal Year 2025/26',
    date: '2026-07-24',
    author: 'SurkhetTimes Trade & Economics Desk',
    facts: [
      'Nepal registered historic merchandise export earnings exceeding Rs 315.29 billion, representing a 13.81% annual growth.',
      'Key export drivers included high-value agricultural items, processed tea, pashmina, dog chew products, and refined vegetable oils.',
      'Total foreign trade volume surged to Rs 2.4 trillion, with government efforts prioritizing export diversification and transit infrastructure.'
    ],
    fullStory: 'Nepal recorded a historic economic milestone as total merchandise export revenues reached Rs 315.29 billion in the fiscal year 2025/26, reflecting a 13.81% surge compared to the previous year. Customs data released on July 24, 2026, shows strong global demand for specialty Nepali exports, including high-altitude tea, pashmina, processed oils, and manufactured goods. Ministry of Industry, Commerce and Supplies officials noted that despite macro trade deficits, the record export figures highlight the positive impact of trade facilitation measures and improved border transit logistics.'
  },
  {
    category: 'politics',
    title: 'Cabinet Extends Service Tenures of Six Nepali Envoys Overseas to Prevent Mission Vacancies',
    date: '2026-07-24',
    author: 'SurkhetTimes Diplomatic Bureau',
    facts: [
      'Term extensions were granted to six senior career ambassadors stationed in Bahrain, Bangladesh, Brazil, Myanmar, Austria, and Egypt.',
      'The decision prevents administrative gaps across key overseas posts while parliamentary hearings for 17 vacant missions proceed.',
      'Diplomatic missions maintain continuous consular services and labor welfare operations for Nepali overseas workers.'
    ],
    fullStory: 'To ensure uninterrupted consular operations and diplomatic representation abroad, the Cabinet extended the terms of six Nepali ambassadors on July 24, 2026. The envoys—serving in key foreign missions including Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain—will remain in their posts past their scheduled recall dates. Ministry of Foreign Affairs officials stated that the interim extension prevents administrative delays while parliamentary confirmation processes and ambassadorial nominations for 17 currently vacant diplomatic posts are finalized.'
  },
  {
    category: 'news',
    title: 'Heavy Monsoon Rains Trigger Severe Landslides, Blocking Nine Major Highway Arteries Across Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Infrastructure & Disaster Desk',
    facts: [
      'Persistent heavy monsoon downpours triggered multiple landslides, halting transport along nine major national highway arteries.',
      'Authorities issued safety advisories restricting night-time travel across hilly routes including the BP Highway and Tribhuvan Highway.',
      'Disaster management teams and heavy excavation equipment were deployed across affected districts to clear debris and resume traffic.'
    ],
    fullStory: 'Heavy monsoon downpours across Nepal triggered extensive landslides on July 24, 2026, completely blocking traffic across nine critical highway corridors. Transportation and disaster management authorities enacted emergency safety protocols, including night travel bans along vulnerable mountain roads such as the BP Highway, Tribhuvan Highway, and Kanti Highway to prevent fatal accidents. Highway police, local authorities, and heavy equipment units have been mobilized around the clock to clear mudslides, assist stranded commuters, and restore essential logistics supply lines.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v9)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v9-${i + 1}-${timestamp}`);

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
