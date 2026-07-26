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
    title: 'Rights Groups Warn Against Government Actions Undermining Judicial Independence in Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'Amnesty International, Human Rights Watch, and ICJ issued a joint statement raising alarm over government interference in Nepal judiciary.',
      'The watchdogs criticized an executive ordinance amending the Constitutional Council Act and reported pressure on senior Supreme Court justices.',
      'International bodies urged Nepalese authorities to preserve judicial autonomy and stop political intimidation against judges.'
    ],
    fullStory: 'International human rights monitoring organizations, including Amnesty International, Human Rights Watch (HRW), and the International Commission of Jurists (ICJ), released a joint report on July 24, 2026, warning of alarming government interference in Nepal\'s judicial system. The organizations voiced deep concern over the executive ordinance amending the Constitutional Council Act without parliamentary debate, which altered quorum and voting rules for constitutional appointments. Furthermore, the report cited credible accounts of political pressure exerted on senior Supreme Court justices Sapana Pradhan Malla, Kumar Regmi, and Hari Phuyal to force their resignations under threat of impeachment. The global rights groups called on Nepal\'s political leadership to immediately cease attacks on judicial independence and uphold the constitutional principle of separation of powers.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Mandates National Identity Verification for All Digital Wallet Users by October 2026',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'Nepal Rastra Bank (NRB) mandated digital payment service providers to sync user KYC with National Identity Card databases by October 17, 2026.',
      'Accounts failing to complete biometric and national ID verification will face restricted transaction caps or temporary suspension.',
      'The central bank initiative aims to bolster Anti-Money Laundering (AML) enforcement and eliminate fraudulent digital wallet accounts.'
    ],
    fullStory: 'In a significant regulatory decision aimed at enhancing financial security, Nepal Rastra Bank (NRB) issued a binding directive on July 24, 2026, requiring all digital wallet service providers across Nepal to complete National Identity Card verification for user accounts by October 17, 2026. Under the new guidelines, digital payment system operators including eSewa, Khalti, and IME Pay must integrate directly with the Department of National ID and Civil Registration database to cross-verify customer identity details. Unverified accounts post-deadline will be subject to strict daily transaction limits or account suspension. NRB officials emphasized that integrating national digital identity will drastically reduce cyber fraud, fake wallet registrations, and strengthen compliance with international Anti-Money Laundering (AML) standards.'
  },
  {
    category: 'news',
    title: 'Landslides and Severe Monsoon Rains Disrupt Traffic Across Nine Major Highway Corridors in Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Infrastructure & Disaster Bureau',
    facts: [
      'Continuous heavy monsoon downpours triggered catastrophic landslides, blocking nine major national highways in Nepal.',
      'Key road arterial routes including sections of the Prithvi Highway, Kanti Highway, and Sanfe-Martadi highway remain obstructed.',
      'Emergency clearing crews from the Department of Roads and Nepal Police are deploying heavy equipment to restore vehicular passage.'
    ],
    fullStory: 'Heavy and continuous monsoon downpours on July 24, 2026, caused massive landslips and debris flows, blocking traffic across nine primary national highway corridors throughout Nepal. Major arterial transportation routes—including the Prithvi Highway near Malekhu, the Kanti Highway connecting Kathmandu to Hetauda, and the Sanfe-Martadi road in Sudurpashchim—were reported impassable by the Department of Roads. Hundreds of long-distance passenger buses and freight containers remain stranded along affected mountain passes. Combined operational teams from Nepal Police, Armed Police Force, and local road maintenance units are working around the clock with excavators to clear mudslides, while disaster management agencies urge travellers to minimize non-essential highway journeys until weather conditions stabilize.'
  },
  {
    category: 'politics',
    title: 'Ministry Extends Service Terms for Incumbent Envoys in Six Diplomatic Missions Abroad',
    date: '2026-07-24',
    author: 'SurkhetTimes Diplomatic Bureau',
    facts: [
      'The Ministry of Foreign Affairs directed ambassadors in Bahrain, Bangladesh, Brazil, Myanmar, Austria, and Egypt to remain at post until further notice.',
      'The temporary term extension resolves potential diplomatic vacancies while parliamentary confirmation processes take place in Kathmandu.',
      'Separately, Foreign Ministry officials confirmed preparations to facilitate upcoming high-level political delegation visits abroad.'
    ],
    fullStory: 'The Ministry of Foreign Affairs (MoFA) officially informed Nepalese ambassadors stationed in six major bilateral diplomatic missions—Bahrain, Bangladesh, Brazil, Myanmar, Austria, and Egypt—to continue their official duties until further notice, effective July 24, 2026. The decision was made to ensure unbroken diplomatic representation and administrative continuity while the government completes parliamentary hearing procedures and political consultations for new ambassadorial nominations. Meanwhile, senior Foreign Ministry representatives confirmed that administrative protocols are in motion to support upcoming high-level official overseas trips, including facilitating an official delegation visit to China requested by Rastriya Swatantra Party (RSP) Chair Rabi Lamichhane.'
  },
  {
    category: 'news',
    title: 'Communications Ministry Orders Urgent Telecom Restoration and Network Expansion in Badimalika, Bajura',
    date: '2026-07-24',
    author: 'SurkhetTimes Tech & Regional Desk',
    facts: [
      'Minister for Information Dr. Bikram Timilsina instructed Nepal Telecom to restore and expand mobile data connectivity in Bajura by August 16.',
      'Engineers are setting up high-altitude mobile towers and repairing optical fiber networks damaged by recent monsoon storms.',
      'Upgraded telecom services in remote Karnali and Sudurpashchim regions are vital for disaster relief coordination and local tourism.'
    ],
    fullStory: 'Minister for Information and Communications Dr. Bikram Timilsina issued urgent directives on July 24, 2026, ordering state telecom operators to immediately upgrade and restore voice and high-speed internet networks in the Badimalika area of Bajura district by August 16. Technical emergency teams from Nepal Telecom have been deployed with specialized equipment to set up solar-powered mobile transceivers and repair fiber optic cables disrupted by severe monsoon weather. Local officials highlighted that establishing robust telecommunications coverage ahead of the annual religious pilgrimage to Badimalika is vital not only for visiting tourists but also for coordinating disaster relief, emergency medical evacuations, and administrative response across remote Sudurpashchim communities.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v13)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v13-${i + 1}-${timestamp}`);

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
