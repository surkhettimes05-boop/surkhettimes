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
    title: 'Government Approves Direct Procurement of 10 Million Biometric Identity Units from IN Groupe',
    date: '2026-07-25',
    author: 'SurkhetTimes Governance Bureau',
    facts: [
      'The Cabinet led by Prime Minister Balendra Shah approved a direct G2G procurement of 10 million Automated Biometric Identification System (ABIS) units from French firm IN Groupe.',
      'The procurement for the Department of National Identity and Civil Registration bypassed public competitive bidding processes.',
      'The decision aims to accelerate national ID card distribution across all 77 districts of Nepal.'
    ],
    fullStory: 'The Nepalese Cabinet led by Prime Minister Balendra Shah officially approved a government-to-government (G2G) agreement on July 25, 2026, for the direct procurement of 10 million Automated Biometric Identification System (ABIS) units from French security technology firm IN Groupe (parent company of IDEMIA). The software and hardware contract, executed on behalf of the Department of National Identity and Civil Registration, bypasses traditional competitive bidding. Government officials stated that direct procurement was essential to ensure hardware compatibility with existing national biometric databases and to eliminate supply chain delays in issuing National Identity Cards across all 77 districts.'
  },
  {
    category: 'news',
    title: 'Dr. Govinda KC’s Health Deteriorates on Day 3 of 24th Fast-Unto-Death in Geta',
    date: '2026-07-25',
    author: 'SurkhetTimes Health Desk',
    facts: [
      'Medical reformer Dr. Govinda KC entered the third day of his 24th fast-unto-death at Geta in Kailali district.',
      'Medical attending staff reported his blood sugar dropped to a critical 50 mg/dL alongside cardiac arrhythmia.',
      'The government dispatched a high-level talks team to address his key demands regarding Geta Medical University.'
    ],
    fullStory: 'Renowned orthopedic surgeon and medical education reformer Dr. Govinda KC entered the third day of his 24th fast-unto-death in Geta, Kailali, on July 25, 2026. Attending physicians reported a rapid decline in his vital health parameters, noting that his blood sugar level plunged to 50 mg/dL accompanied by muscle cramps and irregular heartbeat. Dr. KC is demanding the immediate operationalization of the 300-bed hospital at Geta under Shahid Dashrath Chand Health Sciences University and the removal of officials accused of administrative negligence. In response to mounting public concern, the Ministry of Health and Population dispatched an emergency dialogue team to negotiate terms and urge Dr. KC to accept medical intervention.'
  },
  {
    category: 'business',
    title: 'Nepal Fast-Tracks Dedicated Infrastructure Tribunal to Settle High-Stakes Public Project Disputes',
    date: '2026-07-25',
    author: 'SurkhetTimes Business & Infrastructure Bureau',
    facts: [
      'The government initiated legal framework draft to establish a specialized Infrastructure Tribunal for public construction contracts.',
      'The tribunal will resolve legal gridlocks, contractor arbitrations, and land acquisition lawsuits stalling national priority projects.',
      'Industry leaders from the Contractors Association of Nepal welcomed the dedicated judicial mechanism.'
    ],
    fullStory: 'To eliminate persistent court delays and billion-rupee cost overruns in major national priority projects, the Nepalese government fast-tracked the draft legislation for establishing a dedicated Infrastructure Tribunal on July 25, 2026. The judicial panel will specialize in arbitrating public-private construction disputes, contract terminations, and land acquisition injunctions that currently bottleneck key hydropower, highway, and airport expansions. Representatives from the Contractors Association of Nepal (FCAN) praised the decision, highlighting that resolving procurement disputes through specialized legal arbitration will boost foreign infrastructure investment and prevent projects from languishing in standard civil courts for years.'
  },
  {
    category: 'politics',
    title: 'Supreme Court Writ Challenges Allocation of Personal Secretaries to Federal Parliamentarians',
    date: '2026-07-25',
    author: 'SurkhetTimes Legal Desk',
    facts: [
      'Senior advocates Dr. Prem Raj Silwal and Maniram Upadhyay filed a public interest litigation writ at the Supreme Court of Nepal.',
      'The petition challenges state budget allocation providing personal secretarial staff for members of parliament.',
      'Petitioners argue the executive decision violates constitutional fiscal accountability and state treasury rules.'
    ],
    fullStory: 'A Public Interest Litigation (PIL) writ was formally registered at the Supreme Court of Nepal on July 25, 2026, by senior advocates Dr. Prem Raj Silwal and Maniram Upadhyay, challenging the government\'s mandate allocating public funds for personal secretarial staff for federal parliamentarians. The petitioners argue that providing state-funded personal aides to individual lawmakers lacks constitutional basis and imposes an unjustifiable burden on taxpayers during economic constraints. The writ requests an immediate interim order halting treasury disbursements for these secretarial positions and urges the apex court to enforce strict guidelines on parliamentary perks.'
  },
  {
    category: 'news',
    title: 'Nepal Army Chief CoAS Sigdel and Chinese Ambassador Maoming Reaffirm Bilateral Security Cooperation',
    date: '2026-07-25',
    author: 'SurkhetTimes Defense & Diplomatic Bureau',
    facts: [
      'Chief of Army Staff (CoAS) Ashok Raj Sigdel hosted Chinese Ambassador to Nepal Maoming at Army Headquarters in Kathmandu.',
      'Discussions focused on strengthening bilateral military exchange programs, joint disaster management, and border security cooperation.',
      'Both representatives emphasized long-standing defense cooperation and capacity building for disaster response.'
    ],
    fullStory: 'Chief of Army Staff (CoAS) Ashok Raj Sigdel held bilateral security discussions with the Ambassador of the People\'s Republic of China to Nepal, Maoming, at the Army Headquarters in Bhadrakali, Kathmandu, on July 25, 2026. The meeting reviewed ongoing military cooperation, including joint disaster relief training, defense equipment assistance, and high-level defense delegation visits. Both parties reaffirmed their mutual commitment to enhancing border security management and expanding humanitarian assistance cooperation between the Nepal Army and the People\'s Liberation Army of China.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v2)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v2-${i + 1}-${timestamp}`);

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

    // Save IDs to a temporary file for verification
    const createdIds = result.results.map((r) => r.id);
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
