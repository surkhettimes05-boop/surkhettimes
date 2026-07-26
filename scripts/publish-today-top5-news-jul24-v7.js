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
    title: 'Government Extends Tenure of Six Senior Career Ambassadors to Prevent Diplomatic Vacuum',
    date: '2026-07-24',
    author: 'SurkhetTimes Foreign Affairs Desk',
    facts: [
      'The Government of Nepal extended the service tenure of six senior career ambassadors set to retire at the end of August.',
      'The diplomatic missions affected include key postings such as Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain.',
      'The decision aims to avoid a diplomatic vacuum across Nepal\'s overseas missions while candidate evaluations for new ambassadorial nominations are finalized.'
    ],
    fullStory: 'In a crucial foreign policy decision aimed at maintaining diplomatic continuity, the Nepal Cabinet formally extended the tenures of six senior career ambassadors on July 24, 2026. The envoys, who were scheduled to retire by the end of August, serve in key missions including Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain. Ministry of Foreign Affairs officials noted that over 17 diplomatic missions currently lack ambassadorial leadership. By extending these tenures, the government prevents administrative and consular disruptions until a new recommendation panel completes candidate screenings and nominations for vacant posts.'
  },
  {
    category: 'politics',
    title: 'Rastriya Swatantra Party Mandates Open Competition for Lawmakers Personal Secretaries to End Nepotism',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Bureau',
    facts: [
      'Rastriya Swatantra Party (RSP) issued an internal mandate forbidding its federal MPs from appointing close relatives as personal secretaries.',
      'Personal secretary positions must now be filled through transparent, open competitive applications requiring at least a bachelor\'s degree.',
      'The directive strictly prohibits lawmakers from withholding or sharing any portion of state-allocated salaries meant for personal staff.'
    ],
    fullStory: 'To promote ethical governance and curb political nepotism, the Rastriya Swatantra Party (RSP) issued a strict internal binding directive on July 24, 2026, ordering all its federal parliament members to refrain from appointing family members or immediate relatives as personal secretaries. The party leadership instructed lawmakers to publish open calls for candidates holding a minimum of a bachelor\'s degree with technical competencies. Furthermore, the directive strictly forbids lawmakers from withholding or sharing state-provided compensation designated for personal assistants, establishing strict internal disciplinary sanctions for any violations.'
  },
  {
    category: 'business',
    title: 'Nepal Hydropower Sector Achieves Record Rs 18.76 Billion Electricity Export Surplus in FY 2025/26',
    date: '2026-07-24',
    author: 'SurkhetTimes Energy & Macroeconomics Desk',
    facts: [
      'Nepal Electricity Authority reported a historic net electricity trade surplus of Rs 18.76 billion for the 2025/26 fiscal year.',
      'High monsoon precipitation significantly increased generation across hydro plants, enabling maximum power exports to India.',
      'Revenue gains will be reinvested into expanding domestic sub-stations and constructing 400kV cross-border transmission corridors.'
    ],
    fullStory: 'Nepal\'s energy sector reached a landmark economic milestone as the Nepal Electricity Authority (NEA) confirmed a net trade surplus of Rs 18.76 billion from cross-border power sales during fiscal year 2025/26. Robust monsoon rainfall across major river basins significantly elevated hydroelectric output, allowing Nepal to export excess clean energy to India\'s day-ahead and real-time power markets. NEA officials emphasized that profits from power exports will be dedicated to strengthening domestic grid reliability and constructing high-capacity cross-border transmission lines to enhance long-term regional energy trade.'
  },
  {
    category: 'news',
    title: 'Heavy Rainfall Triggers Landslides Blocking Nine Highways as Weather Forecasting Division Issues Alerts',
    date: '2026-07-24',
    author: 'SurkhetTimes Disaster Management Desk',
    facts: [
      'Heavy monsoon rains triggered widespread landslides, blocking nine major national highway segments across Nepal.',
      'Night traffic has been temporarily restricted on high-risk routes including the BP Highway and Kanti Highway to ensure commuter safety.',
      'Emergency disaster response units have been deployed in affected provinces while Bajura district authorities rescued 13 flood-hit families.'
    ],
    fullStory: 'Severe monsoon downpours across Nepal led to widespread highway blockages on July 24, 2026, with landslides disrupting traffic on nine major national highway corridors. Transport authorities announced temporary night-travel bans along vulnerable routes, including the BP Highway and Kanti Highway, to prevent vehicle strandings and casualties. Concurrently, emergency response teams in Bajura district rescued 13 families following the flooding of the Selagad River and Bauli Khola. The Meteorological Forecasting Division maintained heavy rain alerts across Bagmati, Gandaki, Lumbini, and Karnali provinces, advising travelers to exercise extreme caution.'
  },
  {
    category: 'business',
    title: 'Nepal Gold Prices Drop Sharply by Rs 5,800 Per Tola Following Global Commodity Adjustments',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Markets Desk',
    facts: [
      'Domestic gold prices dropped sharply by Rs 5,800 per tola on Friday, settling at Rs 285,500 per tola.',
      'Silver prices also recorded a decrease of Rs 155 per tola, trading at Rs 4,350 per tola in the Nepali market.',
      'Market analysts attribute the domestic price adjustment to international bullion market fluctuations and foreign currency movements.'
    ],
    fullStory: 'The Nepal Federation of Gold and Silver Dealers\' Association reported a sharp reduction in precious metal prices on July 24, 2026. Fine gold prices tumbled by Rs 5,800 per tola to settle at Rs 285,500, following several consecutive sessions of record highs. Silver also registered a notable drop, declining by Rs 155 per tola to trade at Rs 4,350. Domestic bullion traders attributed the price drop to profit-booking in international commodity exchanges alongside fluctuations in global currency markets, providing temporary relief to retail buyers during the summer wedding season.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v7)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v7-${i + 1}-${timestamp}`);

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
