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
    category: 'news',
    title: 'NTA Shut Down Over 223,000 Illegal Online Betting Websites and Applications Across Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Tech Bureau',
    facts: [
      'Nepal Telecommunications Authority (NTA) shut down over 223,000 unauthorized online gambling and betting platforms.',
      'The nationwide regulatory action targets illicit financial outflow, untaxed betting rings, and digital financial scams.',
      'NTA instructed all telecommunication operators and ISPs to maintain real-time domain filtering for mirror sites.'
    ],
    fullStory: 'The Nepal Telecommunications Authority (NTA) announced a massive nationwide regulatory crackdown on July 24, 2026, revealing that it has successfully blocked more than 223,000 illegal online betting websites and mobile applications. According to regulatory officials, the broad enforcement action is designed to curb illicit financial outflow, cyber fraud, and untaxed digital gambling operations operating within Nepal\'s digital ecosystem. The NTA has formally directed internet service providers (ISPs) and telecom companies to enforce continuous real-time DNS filtering and report recurring mirror domains.'
  },
  {
    category: 'politics',
    title: 'International Rights Watchdogs Voice Deep Concern Over Perceived Threats to Judicial Independence in Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'Amnesty International, Human Rights Watch, and ICJ issued a joint statement on judicial autonomy in Nepal.',
      'Rights groups highlighted concerns regarding Constitutional Council Act amendments enacted via executive ordinance.',
      'The international body urged political leadership to respect constitutional checks and balances and judicial impartiality.'
    ],
    fullStory: 'In a landmark joint statement issued on July 24, 2026, major international human rights organizations—including Amnesty International, Human Rights Watch, and the International Commission of Jurists (ICJ)—raised serious concerns over recent political actions affecting the independence of Nepal\'s judiciary. The joint declaration drew attention to recent executive ordinances altering the Constitutional Council Act and reported political pressures surrounding judicial appointments. The coalitions urged the government and parliament to uphold constitutional principles, protect judicial independence, and maintain the separation of powers.'
  },
  {
    category: 'news',
    title: 'Monsoon Floods Block Nine Highway Corridors as Department of Roads Plans Alternative Trishuli Bypass',
    date: '2026-07-24',
    author: 'SurkhetTimes Infrastructure Watch',
    facts: [
      'Heavy monsoon rains caused multiple landslides, completely blocking nine major national highway sections.',
      'Department of Roads (DoR) initiated engineering surveys for a parallel bypass route along the Trishuli River.',
      'Heavy clearing machinery and rescue crews remain deployed along Narayanghat–Muglin corridor.'
    ],
    fullStory: 'Torrential monsoon downpours across Nepal caused widespread travel disruptions on July 24, 2026, leaving at least nine vital national highway corridors impassable due to mountain landslides and overflowing rivers. In response to recurring mudslides along the critical Narayanghat–Muglin highway segment, the Department of Roads (DoR) announced it has officially begun technical surveys for an alternative parallel bypass along the Trishuli River. Emergency crews are currently deploying heavy machinery to clear fallen rocks and restore essential supply transportation.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Mandates National Identity Card Verification for All Digital Wallet Accounts by October',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Bureau',
    facts: [
      'Central bank (NRB) issued a directive requiring National ID verification for all payment service users.',
      'All digital wallet operators in Nepal must complete identity cross-checks by October 17, 2026.',
      'The policy aims to enhance Anti-Money Laundering (AML) enforcement and eradicate fraudulent user profiles.'
    ],
    fullStory: 'Nepal Rastra Bank (NRB) introduced a comprehensive financial compliance directive on July 24, 2026, mandating that all digital wallet account holders nationwide verify their profiles against official National Identity Card records by October 17, 2026. Central bank officials stated the policy is designed to reinforce Anti-Money Laundering (AML) safeguards, curb digital financial fraud, and standardize KYC protocols across Nepal\'s rapidly growing digital payments sector.'
  },
  {
    category: 'news',
    title: 'Government Extends Tenures of Six Envoys to Prevent Diplomatic Vacancies Amid Selection Delays',
    date: '2026-07-24',
    author: 'SurkhetTimes Foreign Affairs Bureau',
    facts: [
      'Ministry of Foreign Affairs extended terms for incumbent ambassadors in Bahrain, Bangladesh, Brazil, Myanmar, Austria, and Egypt.',
      'The extension avoids diplomatic vacancies while parliamentary confirmation for 17 vacant ambassadorial posts proceeds.',
      'MoFA Spokesperson Lok Bahadur Paudel Chhetri confirmed diplomats will remain at posts until replacement appointments complete.'
    ],
    fullStory: 'The Ministry of Foreign Affairs (MoFA) confirmed on July 24, 2026, that the government has extended the tenure of six career ambassadors serving in key overseas missions, including Bahrain, Bangladesh, Brazil, Myanmar, Austria, and Egypt. Ministry spokesperson Lok Bahadur Paudel Chhetri stated that the decision maintains continuous diplomatic representation while formal procedures for filling 17 vacant ambassadorial positions advance through government channels.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v11)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v11-${i + 1}-${timestamp}`);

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
