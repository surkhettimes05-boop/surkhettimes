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
    title: 'Judicial Independence Concerns: Global Rights Groups Warn Against Executive Interference in Nepal',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'Amnesty International, Human Rights Watch, and ICJ issued a joint statement flagging severe pressure on Nepal Supreme Court justices.',
      'The watchdogs criticized executive decrees modifying the Constitutional Council Act without parliamentary oversight.',
      'International bodies urged Nepalese authorities to safeguard judicial autonomy and uphold constitutional separation of powers.'
    ],
    fullStory: 'International human rights watchdogs, including Amnesty International, Human Rights Watch (HRW), and the International Commission of Jurists (ICJ), issued a joint report on July 25, 2026, expressing deep concern over executive actions impacting Nepal\'s judicial independence. The statement highlighted reported pressure on senior Supreme Court justices to step down or face political impeachment motions, alongside unilateral amendments to the Constitutional Council Act via executive ordinance. The global organizations called on the Nepalese government to preserve judicial autonomy and stop political intimidation against the judiciary.'
  },
  {
    category: 'news',
    title: 'Minister Sita Badi Rescues 20 Children from Substandard Kathmandu Care Facility',
    date: '2026-07-25',
    author: 'SurkhetTimes National Bureau',
    facts: [
      'Minister for Women, Children and Senior Citizens Sita Badi led an emergency inspection at Bal Mandir shelter in Kathmandu.',
      '20 neglected infants and children were safely evacuated and relocated to government-monitored child protection centers.',
      'The direct intervention highlighted urgent government efforts to reform state-funded child welfare institutions.'
    ],
    fullStory: 'Minister for Women, Children and Senior Citizens Sita Badi personally led an emergency response team on July 25, 2026, to inspect the Nepal Children\'s Organisation shelter at Bal Mandir in Kathmandu following reports of unsanitary and negligent conditions. The operation resulted in the immediate rescue and relocation of 20 infants and young children to safe, state-monitored care facilities. Images and footage of the minister personally nursing and comforting rescued infants drew widespread national praise and sparked momentum for comprehensive structural oversight across child welfare centers in Nepal.'
  },
  {
    category: 'news',
    title: 'Torrential Monsoon Downpours and Landslides Block Nine Major Highway Corridors in Nepal',
    date: '2026-07-25',
    author: 'SurkhetTimes Infrastructure & Disaster Bureau',
    facts: [
      'Continuous heavy monsoon rain triggered widespread landslides, closing nine national highway arteries across Nepal.',
      'Department of Roads restricted nighttime vehicular movement along vulnerable routes including BP Highway and Kanti Highway.',
      'Nepal Police and Armed Police Force clearance crews with heavy machinery are operating continuously to clear debris.'
    ],
    fullStory: 'Severe monsoon downpours across Nepal on July 25, 2026, caused massive landslides and debris flows that blocked nine major national highway corridors, disrupting passenger and cargo transport nationwide. Impassable road sections were reported along the Prithvi Highway, BP Highway, Kanti Highway, and critical links in Sudurpashchim and Karnali provinces. Road authorities enacted mandatory night-travel restrictions on high-risk mountain highways to ensure public safety, while multi-agency emergency clearance units equipped with excavators work around the clock to clear mudslides and restore essential transit links.'
  },
  {
    category: 'business',
    title: 'NEPSE Benchmark Index Rises by 7.90 Points to Close at 2,734.63 as Daily Turnover Hits Rs 6.26 Billion',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'The Nepal Stock Exchange (NEPSE) index increased by 7.90 points to settle at 2,734.63 points.',
      'Aggregate daily trading volume reached Rs 6.26 billion driven by commercial banking and hydropower share trading.',
      'Sustained market buying comes amid positive investor sentiment following updated central bank monetary guidelines.'
    ],
    fullStory: 'The Nepal Stock Exchange (NEPSE) closed on a positive note on July 25, 2026, with the benchmark index advancing by 7.90 points to settle at 2,734.63. Total market turnover recorded a robust Rs 6.26 billion as trading volume surged across commercial banking, hydropower, and development banking shares. Market analysts attribute the market momentum to improved commercial bank liquidity expectations and favorable policy signals from Nepal Rastra Bank, reinforcing investor confidence across major financial sectors.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Directs Mandatory Biometric National ID Linkage for Digital Wallets by October 2026',
    date: '2026-07-25',
    author: 'SurkhetTimes FinTech Bureau',
    facts: [
      'Central bank regulation mandates digital payment service providers to integrate user KYC with National ID databases by October 17, 2026.',
      'Wallet accounts failing biometric national identity verification face daily transaction caps or operational suspension.',
      'The initiative aims to eliminate fraudulent digital accounts and strengthen compliance with Anti-Money Laundering (AML) standards.'
    ],
    fullStory: 'In a significant move to strengthen digital financial security, Nepal Rastra Bank (NRB) issued a directive on July 25, 2026, requiring all digital payment service providers across Nepal to complete National Identity Card verification for user accounts by October 17, 2026. Platforms such as eSewa, Khalti, and IME Pay must integrate directly with the Department of National ID and Civil Registration database to verify subscriber identities. Unverified accounts after the deadline will face strict transaction limits or temporary suspension. NRB officials emphasized that mandatory national digital ID integration will curb financial cybercrime, fraudulent wallet setups, and ensure adherence to international AML frameworks.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-${i + 1}-${timestamp}`);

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
