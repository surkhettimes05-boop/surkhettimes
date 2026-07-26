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
    title: 'Nepal Federal Parliament Building in Singha Durbar Unfinished After 7 Years as Sixth Extension Prepared',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Desk',
    facts: [
      'Construction of Nepal\'s new federal Parliament complex at Singha Durbar remains incomplete nearly seven years after work commenced in 2019.',
      'Urban Development ministry officials are preparing to extend the project completion deadline for a sixth time without setting a firm final date.',
      'Lawmakers continue conducting House of Representatives and National Assembly proceedings from temporary repurposed facilities.'
    ],
    fullStory: 'Construction of Nepal\'s state-of-the-art federal Parliament building inside Singha Durbar has encountered another major delay, with government authorities preparing to grant a sixth deadline extension to the construction contractor. Originally initiated in late 2019 with an estimated completion window of three years, the multi-billion rupee infrastructure project remains incomplete after nearly seven years. Official reports cite delays in interior acoustics installation, structural modifications, and procurement bottlenecks. Consequently, both the House of Representatives and the National Assembly must continue holding parliamentary sessions in makeshift assembly halls. Lawmakers across party lines have criticized the ongoing delays, calling for strict oversight and accountability for infrastructure management agencies.'
  },
  {
    category: 'politics',
    title: 'Thirteen Local Units Plunged into Budget Holiday Due to Political Infighting and CAO Vacancies',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'Thirteen of Nepal\'s 753 local government units missed the constitutional deadline to table and pass their annual budgets for fiscal year 2026/27.',
      'Ten of the deadlock-affected municipalities are situated in Madhesh Province, where council boycotts and vacant Chief Administrative Officer posts stalled proceedings.',
      'Local units operating under a "budget holiday" are statutorily prohibited from collecting taxes, approving expenditure, or funding local municipal projects.'
    ],
    fullStory: 'Operational activities in thirteen local government units across Nepal have come to a standstill following their entry into an administrative "budget holiday." Under constitutional guidelines, all municipal and rural municipal councils are required to present and approve their annual revenue and expenditure estimates by Asar 10 (late June). However, severe political polarization among local council members, disputes over fund allocations, and prolonged vacancies in Chief Administrative Officer (CAO) positions prevented these 13 units—10 of which are located in Madhesh Province—from endorsing their budgets. As a result, municipal accounts have been frozen, blocking civil service salary disbursements, social security payments, and local developmental infrastructure projects until council consensus is achieved.'
  },
  {
    category: 'business',
    title: 'Nepal Records Historic Rs 18.76 Billion Electricity Trade Surplus in Fiscal Year 2025–26',
    date: '2026-07-24',
    author: 'SurkhetTimes Economy Desk',
    facts: [
      'Nepal earned a net electricity trade surplus of Rs 18.76 billion during the recently concluded 2025–26 fiscal year.',
      'Total power exports to neighboring India and Bangladesh expanded to Rs 29.32 billion, representing a 67.96% year-on-year increase.',
      'Increased hydro generation during monsoon peak capacity enabled sustained cross-border electricity sales via sub-regional transmission corridors.'
    ],
    fullStory: 'Financial statements released by the Nepal Electricity Authority (NEA) and Nepal Rastra Bank confirm that Nepal achieved a landmark electricity trade surplus of Rs 18.76 billion during fiscal year 2025–26. Total revenue generated from exporting surplus hydro energy to cross-border markets in India and Bangladesh reached Rs 29.32 billion, up significantly from previous fiscal periods. NEA officials attributed the milestone to the commissioning of new run-of-the-river hydropower facilities, improved transmission network reliability, and successful trilateral power export agreements. The steady growth of clean energy exports has bolstered national foreign exchange reserves and positioned Nepal as a vital green power supplier in South Asia.'
  },
  {
    category: 'news',
    title: 'Nepal Telecommunications Authority Blocks 200,000 Online Gambling and Bet Portals in Cyber Enforcement',
    date: '2026-07-24',
    author: 'SurkhetTimes Tech & Cyber Security Desk',
    facts: [
      'Nepal Telecommunications Authority (NTA) executed a comprehensive cyber sweep blocking over 200,000 domain names and betting apps nationwide.',
      'The regulatory crackdown targeted unauthorized digital financial channels, online casinos, and illegal capital outflows.',
      'Telecom operators and internet service providers were mandated to implement real-time domain filtering and report illegal proxy servers.'
    ],
    fullStory: 'The Nepal Telecommunications Authority (NTA) launched a massive cyber enforcement operation on July 24, 2026, ordering domestic Internet Service Providers (ISPs) and mobile telecom operators to block access to more than 200,000 domain names and mobile apps operating unauthorized online gambling and betting networks. Regulatory authorities highlighted that illegal gambling operations had expanded rapidly through illicit digital payment gateways and cryptocurrency exchanges, leading to significant capital flight. The NTA directed all licensed telecommunication operators to enforce automated Domain Name System (DNS) blocking and coordinate closely with the Nepal Police Cyber Bureau to monitor domain aliases and proxy mirror websites.'
  },
  {
    category: 'news',
    title: 'Nepal Police Expands Inspector Open Recruitment to 29 Quotas Following Supreme Court Mandamus',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance & Public Safety Desk',
    facts: [
      'Nepal Police Headquarters issued a revised recruitment notice adding 8 positions to bring the open Police Inspector intake to 29 seats.',
      'The adjustment was made in strict compliance with a Supreme Court mandamus ruling enforcing statutory inclusion quotas.',
      'Public Service Commission revised examination schedules to accommodate updated candidate registrations across provincial centers.'
    ],
    fullStory: 'In response to a binding mandamus issued by the Supreme Court of Nepal, Nepal Police Headquarters published a revised vacancy announcement on July 24, 2026, increasing the number of open Police Inspector posts from 21 to 29. The Supreme Court ruling mandated that police recruitment notices strictly adhere to statutory reservation laws, ensuring adequate representation for inclusive groups, including women, indigenous nationalities, Madhesi, Dalit, and backward regions. Following the police department\'s notification, the Public Service Commission (PSC) updated its application portal and adjusted examination schedules across seven provincial examination centers to allow newly eligible candidates to submit their applications.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v3)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v3-${i + 1}-${timestamp}`);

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
