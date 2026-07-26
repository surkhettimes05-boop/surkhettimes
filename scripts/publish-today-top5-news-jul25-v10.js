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
    title: 'CPN-UML and Nepali Communist Party Sign Three-Point Provincial Power-Sharing Accord',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'CPN-UML Chairman KP Sharma Oli and Nepali Communist Party Coordinator Pushpa Kamal Dahal signed a strategic three-point provincial leadership agreement.',
      'Under the deal, CPN-UML will take charge of provincial governments in Koshi, Bagmati, and Lumbini, while NCP leads Karnali and Sudurpashchim.',
      'Negotiations remain ongoing to determine Chief Ministerial assignments for Madhesh and Gandaki provinces.'
    ],
    fullStory: 'In a major political realignment aimed at establishing stability across regional governments, CPN-UML Chairman KP Sharma Oli and Nepali Communist Party Coordinator Pushpa Kamal Dahal "Prachanda" have finalized a three-point coalition agreement on provincial leadership distribution. According to the signed pact, the CPN-UML will assume executive leadership of state governments in Koshi, Bagmati, and Lumbini provinces. Meanwhile, the Nepali Communist Party will head provincial administrations in Karnali and Sudurpashchim. Senior coalition leaders noted that consultative rounds will continue over the weekend to finalize power-sharing arrangements for Madhesh and Gandaki provinces.'
  },
  {
    category: 'business',
    title: 'Nepal Trade Deficit Surges 16.63 Percent to Touch Rs 1.781 Trillion in Fiscal Year 2025/26',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'Nepal Customs Department records show total trade deficit expanded by 16.63% over the recent fiscal year, reaching Rs 1.781 trillion.',
      'Import expenditures on petroleum products, consumer electronics, and machinery drove the trade imbalance.',
      'Economists and trade ministry officials called for targeted export promotion strategies and domestic manufacturing incentives.'
    ],
    fullStory: 'Nepal\'s trade imbalance widened substantially during the fiscal year 2025/26, with the official national trade deficit surging by 16.63 percent to reach Rs 1.781 trillion. Data released by the Department of Customs highlights that total import spending continues to eclipse export receipts, heavily influenced by imports of refined petroleum fuels, electronic goods, and heavy industrial equipment. Financial analysts and trade experts have reiterated the critical need to bolster domestic hydroelectric production, agro-processing exports, and local manufacturing subsidies to curb widening foreign currency outflows.'
  },
  {
    category: 'news',
    title: 'GAVI Waives $308,000 Refund Demand Following High-Level Talks with Nepal Health Ministry',
    date: '2026-07-25',
    author: 'SurkhetTimes Health & Foreign Affairs Bureau',
    facts: [
      'The Global Alliance for Vaccines and Immunization (GAVI) agreed not to seek reimbursement of $308,271 USD from Nepal.',
      'The waiver was secured following formal diplomatic dialogue led by Minister for Health and Food Safety Nisha Mehta.',
      'Retained funds will be reallocated toward strengthening community immunization infrastructure and cold-chain logistics in remote districts.'
    ],
    fullStory: 'In a significant financial relief for Nepal\'s public health sector, the international vaccine alliance GAVI has officially agreed to waive its previous request for a $308,271 USD fund reimbursement. The agreement follows effective negotiations headed by Minister for Health and Food Safety Nisha Mehta, who presented updated auditing and program execution frameworks to GAVI board representatives. Health officials confirmed that the retained capital will be immediately directed toward upgrading rural vaccine storage facilities and expanding maternal immunization campaigns across high-altitude mountain districts.'
  },
  {
    category: 'agriculture',
    title: 'Government Prepares Infrastructure Tribunal Legislation to Expedite National Project Resolutions',
    date: '2026-07-25',
    author: 'SurkhetTimes National Development Bureau',
    facts: [
      'The Cabinet has approved a draft bill to establish a specialized Infrastructure Tribunal dedicated to resolving commercial and land disputes.',
      'The tribunal aims to eliminate prolonged litigation delays hampering hydroelectric plants, irrigation canals, and highway expansion.',
      'Legal and engineering experts welcomed the proposed bench as a key mechanism for attracting foreign direct investment.'
    ],
    fullStory: 'To eliminate chronic delays in national priority development projects, the Nepalese government has advanced legislation to create a dedicated Infrastructure Tribunal. The proposed judicial body will specialize in fast-tracking legal disputes regarding land acquisition, environmental clearances, and contractor arbitration for major infrastructure initiatives, including irrigation networks, agricultural logistics hubs, and hydropower installations. Government representatives emphasized that establishing a fast-track tribunal will safeguard public capital, reduce cost overruns, and improve confidence among international development partners.'
  },
  {
    category: 'news',
    title: 'Nepal Seeks Formal Indian Recognition of National ID Cards as Valid Cross-Border Travel Documents',
    date: '2026-07-25',
    author: 'SurkhetTimes Diplomatic Bureau',
    facts: [
      'Nepal requested the Indian government to recognize the Nepalese National Identity (NID) card as valid identification for cross-border movement.',
      'Currently, citizens can travel between both nations using valid passports or citizenship certificates.',
      'The proposal aims to streamline border clearance and integrate biometric identity verification along major transit corridors.'
    ],
    fullStory: 'Nepal has formally requested Indian authorities to accord official recognition to the Nepalese National Identity (NID) card as an admissible travel document for cross-border movement. In bilateral consultations, Nepalese officials highlighted that biometric NID cards offer enhanced security features and real-time verification compared to legacy paper citizenship certificates. Granting dual recognition for NID cards alongside passports will ease transit procedures for traders, students, and pilgrims crossing border checkpoints between the two neighboring countries.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v10)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v10-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v10.json'),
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
