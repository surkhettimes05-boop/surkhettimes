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
    title: 'Government Delegation Meets Dr. Govinda KC in Dhangadhi to End Ongoing Hunger Strike',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'High-level government officials, led by the Education and Sports Ministry Secretary, reached Dhangadhi for talks with medical campaigner Dr. Govinda KC.',
      'Dr. KC\'s health has reportedly deteriorated during his latest hunger strike calling for medical education reforms and healthcare equity.',
      'Government representatives expressed optimism about reaching a consensus on key demands regarding provincial medical colleges and seat allocations.'
    ],
    fullStory: 'A high-level government delegation led by the Secretary of the Ministry of Education, Science, and Sports arrived in Dhangadhi today to initiate official talks with senior orthopaedic surgeon and medical education activist Dr. Govinda KC. Dr. KC, who has been on a hunger strike demanding structural reforms in health education, decentralization of medical colleges to remote provinces, and equitable seat distribution, saw his health parameters deteriorate earlier in the week. State officials expressed confidence that the dialogue would yield an agreement addressing Dr. KC\'s reform agenda while establishing long-term legislative safeguards for public medical institutions.'
  },
  {
    category: 'business',
    title: 'NEPSE Surge Gains 57 Points as Total Market Value Expands by Rs 100 Billion',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial Bureau',
    facts: [
      'Nepal Stock Exchange (NEPSE) index closed up 57 points at 2,734.60 points over the week\'s trading sessions.',
      'Overall market capitalization swelled by Rs 100 billion, fueled by institutional buying in banking, hydropower, and insurance shares.',
      'Daily turnover figures signaled strong investor sentiment following recent liquidity adjustments by the central bank.'
    ],
    fullStory: 'The Nepal Stock Exchange (NEPSE) recorded robust weekly growth as the benchmark index climbed by 57 points to close at 2,734.60 points. Driven by sustained institutional purchasing across commercial banks, hydropower projects, and life insurance companies, overall capital valuation rose by approximately Rs 100 billion. Financial analysts attributed the bullish momentum to improved interbank liquidity, stable interest rate expectations, and favorable macroeconomic policy signals issued by Nepal Rastra Bank for the upcoming fiscal quarter.'
  },
  {
    category: 'news',
    title: 'Government Directs G2G Procurement for National ID Biometric Identification System',
    date: '2026-07-25',
    author: 'SurkhetTimes Governance Bureau',
    facts: [
      'The Nepalese Cabinet decided to procure the Automated Biometric Identification System (ABIS) for national ID cards via a direct government-to-government (G2G) agreement.',
      'Officials stated the G2G framework ensures sovereign data security and standardizes biometric verification across public services.',
      'The decision bypasses standard international tender processes to expedite national identity distribution across remote municipalities.'
    ],
    fullStory: 'In a strategic administrative decision, the Cabinet of Nepal approved the procurement of the Automated Biometric Identification System (ABIS) for the National Identity Card program through a government-to-government (G2G) agreement with a French state-owned technology entity. Government spokespersons clarified that utilizing a G2G mechanism safeguards sensitive citizen biometric data under international sovereign standards while eliminating procedural delays. The upgraded system will enhance multi-factor identity authentication for municipal social security payouts, banking verification, and passport processing nationwide.'
  },
  {
    category: 'news',
    title: 'Education Ministry Upholds Consultancy Security Bond and Two-Day Weekend Policy',
    date: '2026-07-25',
    author: 'SurkhetTimes Education Bureau',
    facts: [
      'Education Minister Sasmit Pokharel confirmed the government will strictly enforce the mandatory Rs 2.5 million security bond for educational consultancies.',
      'The ministry defended the two-day weekend (Saturday–Sunday) structure for administrative and educational institutions to promote long-term efficiency.',
      'Regulatory measures aim to protect students from unaccredited abroad-study agencies while establishing standard operational compliance.'
    ],
    fullStory: 'Minister for Education, Science, and Sports Sasmit Pokharel reaffirmed the ministry\'s firm commitment to implementing new regulatory standards for study-abroad agencies and educational consultancies. Under the regulations, consultancies must deposit a mandatory Rs 2.5 million financial security bond to obtain state authorization, protecting students against fraudulent placements. Additionally, Minister Pokharel defended the government\'s two-day weekend policy, noting that strategic rest schedules boost administrative productivity, improve mental health, and align public sector operational standards.'
  },
  {
    category: 'news',
    title: 'Nagdhunga Tunnel Scheduled for Inauguration on July 27 Following Preparatory Events',
    date: '2026-07-25',
    author: 'SurkhetTimes Infrastructure Bureau',
    facts: [
      'Official inauguration of the landmark Nagdhunga-Sisnekhola Tunnel project is scheduled for July 27, 2026.',
      'Pre-inauguration festivities included a community "Fun Run and Walk" event held along the tunnel entrance route to mark completion.',
      'The 2.68 km main tunnel is engineered to bypass hazardous hairpin turns and cut travel times on the vital Kathmandu-Mugling highway.'
    ],
    fullStory: 'Nepal\'s premier mountain road infrastructure project, the 2.68-kilometer Nagdhunga-Sisnekhola Tunnel, is officially set for inauguration on July 27, 2026. Ahead of the formal ribbon-cutting ceremony, local authorities and engineering teams organized a public "Fun Run and Walk" at the project site to celebrate the engineering milestone. The dual-lane highway tunnel bypasses steep, landslide-prone hairpin bends on Nagdhunga Pass, promising to significantly shorten travel times, reduce vehicular emissions, and lower freight transit costs connecting Kathmandu with major commercial hubs.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v11)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v11-${i + 1}-${timestamp}`);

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

    const createdIds = result.results.map((r) => r.id);
    fs.writeFileSync(
      path.join(__dirname, 'last-published-jul25-v11.json'),
      JSON.stringify(createdIds, null, 2)
    );
    fs.writeFileSync(
      path.join(__dirname, 'last-published-ids.json'),
      JSON.stringify(createdIds, null, 2)
    );
  } catch (err) {
    console.error('ERROR: Sanity transaction failed:', err);
    process.exit(1);
  }
}

publishNews();
