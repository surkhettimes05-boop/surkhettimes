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
    category: 'business',
    title: 'Nepal Merchandise Exports Surpass Rs 300 Billion Threshold for First Time in Fiscal Year 2025/26',
    date: '2026-07-24',
    author: 'SurkhetTimes Trade & Economy Desk',
    facts: [
      'Nepal\'s total merchandise export earnings crossed Rs 300 billion in the 2025/26 fiscal year for the first time in national history.',
      'Overall bilateral trade volume reached Rs 2.4 trillion, with export goods comprising roughly 13% of total international trade.',
      'Key contributing sectors included refined vegetable oils, tea, processed agricultural produce, and manufactured textiles.'
    ],
    fullStory: 'Nepal\'s foreign trade statistics for fiscal year 2025/26 revealed a historic milestone as total merchandise exports crossed the Rs 300 billion mark for the first time. According to trade figures released on July 24, 2026, total export volume reached Rs 300.5 billion against an overall national foreign trade turnover of Rs 2.4 trillion. Although export revenues grew significantly due to increased shipments of processed agricultural items, tea, and textiles, trade analysts noted that exports still account for approximately 13% of total trade volume. Economic experts emphasized the urgent necessity for structural export diversification and value-addition policies to sustain growth and narrow the remaining trade deficit.'
  },
  {
    category: 'news',
    title: 'Nepal Government Invalidates All Usurious Meter-Interest Loan Agreements to Protect Debtors',
    date: '2026-07-24',
    author: 'SurkhetTimes Legal & National Affairs Desk',
    facts: [
      'The Nepal government issued an executive decree declaring all existing loan documents and promissory notes tied to usurious "meter-interest" invalid.',
      'The policy intervention aims to provide legal relief to thousands of vulnerable victims targeted by unlicensed money lenders across rural districts.',
      'Legal scholars and financial experts highlighted enforcement challenges regarding retrospective application and evidentiary burdens in district courts.'
    ],
    fullStory: 'In a major regulatory decision on July 24, 2026, the Government of Nepal officially invalidated all illegal loan agreements, promissory notes, and legal deeds associated with usurious "meter-interest" lending practices. The move follows months of grassroots protests by microfinance victims and rural borrowers across southern and western districts who fell into debt traps created by exorbitant compound interest rates. Under the new executive directive, law enforcement and district administration offices are instructed not to execute recovery actions based on predatory contracts. However, legal analysts point out that enforcing the order requires careful court handling, as proving illegal loan terms retroactively remains a complex legal process.'
  },
  {
    category: 'business',
    title: 'Nepal Earns Record Rs 29.32 Billion from Cross-Border Electricity Exports to India and Bangladesh',
    date: '2026-07-24',
    author: 'SurkhetTimes Energy Desk',
    facts: [
      'Nepal recorded Rs 29.32 billion in electricity export revenue during FY 2025/26, representing a 67.96% year-on-year increase.',
      'The country achieved a net electricity trade surplus of Rs 18.76 billion after deducting seasonal dry-period power imports.',
      'Increased hydro generation during the monsoon season allowed continuous cross-border transmission via Indian grid infrastructure.'
    ],
    fullStory: 'Official financial reports published on July 24, 2026, confirm that Nepal achieved record-high electricity export earnings of Rs 29.32 billion in the 2025/26 fiscal year. The Nepal Electricity Authority (NEA) reported a massive 67.96% increase in cross-border power sales compared to the previous fiscal year, driven by expanded generation capacity from new hydroelectric projects commissioned nationwide. After accounting for winter season imports, Nepal recorded a net electricity trade surplus of Rs 18.76 billion. The expanding power export corridors to India and trilateral supply to Bangladesh have solidified Nepal\'s position as a key renewable energy exporter in South Asia.'
  },
  {
    category: 'politics',
    title: 'Thirteen Local Units Face Severe Operational Impasse as Political Deadlock Triggers Budget Holiday',
    date: '2026-07-24',
    author: 'SurkhetTimes Municipal Governance Desk',
    facts: [
      'Political infighting and council disputes stalled municipal budget approvals in 13 local government units across Nepal.',
      'Eight local units failed entirely to present their annual expenditure statements prior to statutory deadlines.',
      'Under constitutional rules, affected local authorities cannot collect municipal taxes, disburse civil service salaries, or fund local works.'
    ],
    fullStory: 'Operational activities across 13 local government units in Nepal have come to a standstill following their entry into an administrative "budget holiday" on July 24, 2026. Severe political disputes among elected representatives, council boycotts, and administrative vacancies prevented local councils from passing their annual budgets by statutory deadlines. Eight of these municipalities failed to present budget estimates altogether. Consequently, financial regulations prohibit these local governments from executing municipal expenditures, distributing staff salaries, or initiating infrastructure projects, leaving public services disrupted until political resolution is achieved.'
  },
  {
    category: 'news',
    title: 'Nepal Police Expands Inspector Recruitment Intake to 29 Quotas Following Supreme Court Directive',
    date: '2026-07-24',
    author: 'SurkhetTimes Public Safety & Judiciary Desk',
    facts: [
      'Nepal Police Headquarters expanded its open Police Inspector recruitment notice by adding 8 positions, bringing total vacancies to 29.',
      'The adjustment complies with a Supreme Court mandamus enforcing statutory inclusion quotas for marginalized categories.',
      'The Public Service Commission updated candidate application schedules across all seven provincial examination centers.'
    ],
    fullStory: 'Following a binding mandamus issued by the Supreme Court of Nepal, Nepal Police Headquarters published a revised recruitment notice on July 24, 2026, expanding open Police Inspector intake quotas from 21 to 29 positions. The Supreme Court ruling mandated strict implementation of legal inclusion quotas for women, indigenous groups, Madhesi, Dalit, and underprivileged regions in security force recruitment. In compliance, the Public Service Commission (PSC) updated its application portal and adjusted examination timelines across provincial centers to allow additional eligible candidates to register.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v4)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v4-${i + 1}-${timestamp}`);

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
