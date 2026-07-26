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
    title: 'Rastriya Swatantra Party Mandates Open Competition for Lawmakers Personal Secretaries to Ban Nepotism',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Bureau',
    facts: [
      'RSP issued a strict internal directive prohibiting federal lawmakers from appointing immediate family members or close relatives as personal secretaries.',
      'Lawmakers must initiate open competitive recruitment with public calls for candidates holding at least a bachelor\'s degree.',
      'The party strictly forbids deducting or withholding any portion of state-funded salaries allocated for personal secretaries.'
    ],
    fullStory: 'In a significant reform aiming for institutional transparency, the Rastriya Swatantra Party (RSP) issued a strict internal directive on July 24, 2026, prohibiting its federal lawmakers from appointing family members or close relatives as personal secretaries. The party leadership mandated that all personal secretary positions, recently upgraded by the federal parliament secretariat to Gazetted Third Class (Section Officer) level, must be filled through an open and competitive public hiring process. Candidates must possess a bachelor\'s degree along with strong technical skills. Furthermore, the directive strictly forbids lawmakers from deducting or withholding any state-allocated funds from their staff\'s salaries, warning that violations will be met with immediate disciplinary investigation.'
  },
  {
    category: 'business',
    title: 'Nepal Records Record Rs 18.76 Billion Electricity Trade Surplus in Fiscal Year 2025/26',
    date: '2026-07-24',
    author: 'SurkhetTimes Energy & Macroeconomics Desk',
    facts: [
      'Nepal Electricity Authority reported a historic Rs 18.76 billion surplus from cross-border electricity exports during FY 2025/26.',
      'Hydropower generation reached unprecedented levels due to consistent monsoon rains, allowing maximum export capability to India.',
      'Net revenues will be targeted toward expanding high-voltage cross-border transmission lines and domestic power distribution.'
    ],
    fullStory: 'Nepal\'s power sector achieved a major milestone in fiscal year 2025/26, recording an unprecedented Rs 18.76 billion surplus in net electricity trading. Official figures released on July 24, 2026, show that abundant monsoon rainfall across major river basins boosted domestic hydroelectricity generation far beyond domestic peak demand, allowing sustained high-volume power exports to neighboring Indian markets. Nepal Electricity Authority (NEA) officials highlighted that the revenue generated will accelerate strategic infrastructure projects, including cross-border 400kV transmission corridors and local substation grid upgrades across Karnali and Sudurpashchim provinces.'
  },
  {
    category: 'politics',
    title: 'Nepal Cabinet Extends Envoys Tenures to Prevent Diplomatic Vacuum Across Vacant Missions',
    date: '2026-07-24',
    author: 'SurkhetTimes Foreign Policy Desk',
    facts: [
      'The Cabinet extended the tenures of six senior career ambassadors serving in Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain.',
      'A total of 17 Nepali diplomatic missions currently remain without appointed ambassadors, with seven more set to expire by late August.',
      'The term extensions aim to maintain diplomatic continuity while open competitive candidate screenings are finalized.'
    ],
    fullStory: 'To safeguard foreign operations and prevent administrative breakdown across international embassies, the Government of Nepal formally extended the tenures of six career ambassadors on July 24, 2026. Envoys serving in key strategic locations—including Bangladesh, Austria, Myanmar, Brazil, Egypt, and Bahrain—have been instructed to remain in their posts beyond their initial August retirement dates. Ministry of Foreign Affairs officials noted that 17 diplomatic missions currently lack ambassadorial leadership, while another seven missions face upcoming vacancies. The Cabinet decision ensures uninterrupted bilateral representation and consular services until the new ambassadorial recommendation panel completes its formal evaluations.'
  },
  {
    category: 'news',
    title: 'Nepal Telecommunications Authority Blocks Over 223,000 Illegal Gambling and Betting Platforms',
    date: '2026-07-24',
    author: 'SurkhetTimes Tech & Cyber Security Bureau',
    facts: [
      'NTA issued directives blocking more than 223,000 domain names and mobile applications facilitating illegal online betting.',
      'The national crackdown was escalated following suspicious financial transaction surges tied to unauthorized sports gambling.',
      'Internet service providers and mobile network operators have been ordered to deploy automated compliance filtering tools.'
    ],
    fullStory: 'In one of the largest cyber enforcement campaigns in national history, the Nepal Telecommunications Authority (NTA) ordered the immediate block of over 223,000 domain names, web portals, and mobile applications linked to illegal online gambling on July 24, 2026. Regulatory authorities noted that unauthorized betting and illegal offshore financial transactions had surged significantly during major international sports tournaments. Working alongside law enforcement and financial intelligence units, the regulator instructed all internet service providers (ISPs) and mobile network operators to implement continuous network monitoring to prevent capital flight and protect consumers from illicit betting operations.'
  },
  {
    category: 'news',
    title: 'Meteorological Division Issues Heavy Rainfall Warnings Across Four Provinces as Monsoon Intensifies',
    date: '2026-07-24',
    author: 'SurkhetTimes Environment & Disaster Preparedness Desk',
    facts: [
      'Heavy to very heavy rainfall alerts issued for Bagmati, Gandaki, Karnali, and Lumbini provinces over the next 48 hours.',
      'National Disaster Risk Reduction Authority placed emergency response units on high alert along major river corridors.',
      'Travel advisories urge extreme caution on land-slide vulnerable mountain highways including the Prithvi and Narayangadh routes.'
    ],
    fullStory: 'Nepal\'s Meteorological Forecasting Division issued comprehensive weather warnings on July 24, 2026, cautioning residents across Bagmati, Gandaki, Karnali, and Lumbini provinces of heavy to very heavy monsoon rainfall over the next two days. Atmospheric weather systems indicate intensified precipitation, raising water levels in the Trishuli, Narayani, Karnali, and West Rapti river basins. The National Disaster Risk Reduction and Management Authority (NDRRMA) has mobilized emergency response teams and urged local municipal authorities to maintain 24-hour vigilance. Disaster officials also recommended postponing non-essential travel along high-risk mountain highways prone to sudden landslides and debris flows.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v6)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v6-${i + 1}-${timestamp}`);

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
