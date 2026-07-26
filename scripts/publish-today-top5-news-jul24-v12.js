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
    title: 'Rastriya Swatantra Party Bars Lawmakers from Appointing Relatives as Personal Secretaries',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'RSP issued an internal directive prohibiting MPs from appointing immediate family members or close relatives as personal secretaries.',
      'General Secretary Bipin Kumar Acharya announced that secretarial positions (Section Officer level) will be filled through open competitive recruitment.',
      'Appointees must hold at least a bachelor’s degree, with preference given to applicants with research and technical expertise to foster good governance.'
    ],
    fullStory: 'The Rastriya Swatantra Party (RSP) introduced a strict anti-nepotism policy on July 24, 2026, prohibiting all its elected lawmakers from appointing family members or close relatives to paid personal secretary positions. Following the federal government\'s decision to permit Members of Parliament to recruit Section Officer level personal staff, RSP General Secretary Bipin Kumar Acharya announced that the party will enforce a fully transparent, open competition process. Candidates will be required to possess a minimum of a bachelor’s degree and undergo merit-based evaluation, aiming to prevent the misuse of public funds and raise standards of parliamentary governance in Nepal.'
  },
  {
    category: 'news',
    title: 'Kathmandu District Court Registers Embezzlement Case Against Eight Former Bal Mandir Officials',
    date: '2026-07-24',
    author: 'SurkhetTimes Crime & Justice Desk',
    facts: [
      'Prosecutors filed a formal fraud case against eight former executives and staff of the Nepal Children’s Organisation (Bal Mandir).',
      'Three suspects—Asha Shrestha, Rajendra Kumar Shrestha, and Om Krishna Karmacharya—were arrested, while five others were charged in absentia.',
      'The charges stem from the 2019 Bhattarai Commission findings regarding missing adoption fees and real estate mismanagement at the Naxal shelter.'
    ],
    fullStory: 'The Kathmandu District Court officially registered fraud and corruption charges on July 24, 2026, against eight former office-bearers and employees of the Nepal Children’s Organisation (Bal Mandir). Police authorities arrested three suspects—Asha Shrestha, Rajendra Kumar Shrestha, and Om Krishna Karmacharya—while issuing arrest warrants for five individuals charged in absentia. The legal proceedings arise from an investigation following the 2019 Hari Babu Bhattarai Commission report, which detailed extensive financial irregularities, unaccounted international adoption fees, and unlawful land leases surrounding Bal Mandir\'s historical Naxal estate.'
  },
  {
    category: 'news',
    title: 'Over 13 Families Displaced as Overflowing Selagad River Inundates Bajura Settlement',
    date: '2026-07-24',
    author: 'SurkhetTimes Disaster Desk',
    facts: [
      'Torrential monsoon downpours triggered severe flooding in Badimalika Municipality-9, Bajura district.',
      'The Selagad River and Bauli Khola breached banks, displacing 13 families and damaging multiple residential structures.',
      'Joint rescue teams from Nepal Police and local disaster committees evacuated residents and cleared blocked segments of the Sanfe-Martadi highway.'
    ],
    fullStory: 'Heavy, continuous monsoon rain in Bajura district triggered catastrophic flash flooding on July 24, 2026, forcing the emergency evacuation of 13 households in Badimalika Municipality-9. Overflowing waters from the Selagad River and Bauli Khola flooded residential properties and threatened three homes with structural collapse. Emergency response units comprising Nepal Police, Armed Police Force, and local government officials successfully relocated affected families and their belongings to temporary shelters. Disaster officials confirmed that landslide debris continues to disrupt traffic along several stretches of the crucial Sanfe–Martadi road corridor.'
  },
  {
    category: 'business',
    title: 'Nepal Gold Price Drops by Rs 5,800 per Tola as NEPSE Gains 7.9 Points',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'Fine gold prices plummeted by Rs 5,800 per tola on Friday, settling at Rs 285,500 per tola in the domestic market.',
      'Silver prices also recorded a decline of Rs 155 per tola, dropping to Rs 3,100 per tola.',
      'The Nepal Stock Exchange (NEPSE) index rose by 7.90 points to close at 2,734.63, with total market turnover reaching Rs 6.26 billion.'
    ],
    fullStory: 'Domestic precious metal markets experienced a sharp correction on July 24, 2026, as the Federation of Nepal Gold and Silver Dealers’ Association adjusted fine gold prices down by Rs 5,800 per tola to trade at Rs 285,500 per tola. Silver prices similarly contracted by Rs 155 per tola to stand at Rs 3,100. Meanwhile, equity markets demonstrated positive momentum; the Nepal Stock Exchange (NEPSE) benchmark index gained 7.90 points to close the trading session at 2,734.63 points, supported by a healthy daily turnover of Rs 6.26 billion across commercial bank and hydropower shares.'
  },
  {
    category: 'news',
    title: 'Eight-Year-Old Student Airlifted to Kathmandu Following LPG Gas Fire at Palpa School',
    date: '2026-07-24',
    author: 'SurkhetTimes Health & Rescue Bureau',
    facts: [
      'Sajuda Banu, an 8-year-old student at Millennium Secondary School in Palpa, suffered severe burn injuries in a canteen gas fire.',
      'A detached LPG cylinder hose sparked a flash fire while the child was eating breakfast.',
      'After initial emergency care at United Mission Hospital, she was airlifted to Kirtipur Hospital in Kathmandu, where she remains in critical condition.'
    ],
    fullStory: 'An eight-year-old female student, Sajuda Banu, was emergency airlifted to Kathmandu on July 24, 2026, after sustaining severe burn injuries in an LPG gas fire at Millennium Secondary School in Tansen, Palpa. Authorities reported that a loose gas pipe attached to a commercial cylinder disconnected inside the school canteen, triggering a sudden flash fire. After receiving preliminary stabilization at United Mission Hospital in Palpa, the victim was flown to Kirtipur Hospital\'s burn unit, where specialized medical teams report she is undergoing intensive care for deep burns covering 45 percent of her body.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v12)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v12-${i + 1}-${timestamp}`);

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
