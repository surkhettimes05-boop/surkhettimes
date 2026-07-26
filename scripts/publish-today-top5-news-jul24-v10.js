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
    title: 'Nepal Records Record Rs 18.76 Billion Electricity Trade Surplus in Fiscal Year 2025-26',
    date: '2026-07-24',
    author: 'SurkhetTimes Economic Desk',
    facts: [
      'Nepal earned Rs 29.32 billion from exporting electricity to India and Bangladesh in fiscal year 2025-26.',
      'The country registered a net power trade surplus of Rs 18.76 billion.',
      'Growth was driven by increased hydropower generation and expanded cross-border transmission networks.'
    ],
    fullStory: 'Nepal achieved a historic milestone in regional energy trade by recording a net power surplus of Rs 18.76 billion in the fiscal year 2025-26. According to figures released on July 24, 2026, total export earnings from selling electricity to India and Bangladesh reached Rs 29.32 billion. Energy sector officials highlighted that growing domestic hydroelectric capacity and enhanced inter-country power transmission links have positioned Nepal as a key clean energy exporter in South Asia.'
  },
  {
    category: 'news',
    title: "Charges Filed Against Eight Individuals Over Embezzlement at Nepal Children's Organisation",
    date: '2026-07-24',
    author: 'SurkhetTimes Legal Bureau',
    facts: [
      'Kathmandu District Court registered charges against eight people over financial irregularities at Bal Mandir.',
      'Three accused individuals are in police custody while five others remain at large.',
      'Investigators detailed unauthorized fund diversions and asset mismanagement meant for child welfare.'
    ],
    fullStory: "Prosecutors formally presented charges at the Kathmandu District Court on July 24, 2026, targeting eight individuals implicated in funds embezzlement at the Nepal Children's Organisation (Bal Mandir). Three suspects have been remanded in custody, and law enforcement agencies are tracking five absconding co-defendants. The legal action follows months of audit investigations into institutional fund diversions and questionable property transactions intended to support underprivileged children."
  },
  {
    category: 'politics',
    title: 'RSP Enacts Strict Anti-Nepotism Rule Banning Lawmakers from Hiring Family Members as Personal Secretaries',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'Rastriya Swatantra Party (RSP) issued a binding policy prohibiting MPs from employing close relatives.',
      'Personal secretary and assistant positions must now undergo open merit competition with strict educational criteria.',
      'Party leadership aims to establish transparent governance standards across parliamentary offices.'
    ],
    fullStory: 'The Rastriya Swatantra Party (RSP) introduced a binding governance directive on July 24, 2026, explicitly prohibiting its lawmakers from appointing immediate family members or close relatives as personal secretarial staff. The party mandated that all parliamentary support roles undergo open, competitive selection procedures emphasizing academic credentials and relevant work experience. RSP leaders stated the reform is designed to prevent nepotism and reinforce ethical conduct in public office.'
  },
  {
    category: 'news',
    title: 'Heavy Monsoon Rains Cause Flash Floods and Landslides in Bajura, Forcing Evacuations',
    date: '2026-07-24',
    author: 'SurkhetTimes Disaster Watch',
    facts: [
      'Severe monsoon downpours triggered river overflows and mountain landslides in Bajura district.',
      'At least 13 families were evacuated to safety as the Selagad River and Bauli Khola overflowed.',
      'Major transportation corridors across Badimalika Municipality remain blocked by landslide debris.'
    ],
    fullStory: 'Heavy monsoon rainfall severely impacted Bajura district on July 24, 2026, causing rivers to breach their banks and triggering multiple landslides across mountain passes. Emergency personnel evacuated 13 families near the rising waters of the Selagad River and Bauli Khola. Road blockades along key transit routes in Badimalika Municipality have temporarily halted vehicular traffic, prompting local authorities to deploy excavators and relief teams to clear debris and support affected communities.'
  },
  {
    category: 'business',
    title: 'Gold Prices Drop Sharply by Rs 5,800 per Tola in Nepalese Bullion Market',
    date: '2026-07-24',
    author: 'SurkhetTimes Market Bureau',
    facts: [
      'Gold trading rates in Nepal plummeted by Rs 5,800 per tola on Friday to stand at Rs 285,500 per tola.',
      'Price adjustments were announced by the Federation of Nepal Gold and Silver Dealers\' Association following international trends.',
      'Domestic market activity saw a quick uptick as shoppers responded to the sudden price reduction.'
    ],
    fullStory: 'Domestic gold bullion prices witnessed a steep single-day drop of Rs 5,800 per tola on July 24, 2026. The Federation of Nepal Gold and Silver Dealers\' Association revised the rate for fine gold down to Rs 285,500 per tola, reflecting changes in global precious metal markets and foreign exchange rates. Jewelry traders in Kathmandu reported immediate increases in store visits and customer inquiries following the price drop.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v10)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v10-${i + 1}-${timestamp}`);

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
