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
    title: 'Nepal Rastra Bank Mandates National ID Verification for Digital Wallet Users Under New Directive',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial & Banking Bureau',
    facts: [
      'Nepal Rastra Bank (NRB) issued the 15th amendment to the Integrated Payment Systems Directive, making National ID verification mandatory for electronic wallet operations.',
      'Existing digital wallet users must complete self-declarations and update their National ID details by mid-October 2026 (end of Ashwin 2083).',
      'Special regulatory provisions are included for helpless or disabled citizens and Non-Resident Nepalis (NRNs) accessing digital banking services.'
    ],
    fullStory: 'The central bank of Nepal, Nepal Rastra Bank (NRB), has officially enacted the 15th amendment to the Integrated Payment Systems Directive. Under the new regulatory framework, all licensed Payment Service Providers (PSPs) and digital wallet operators in Nepal must integrate real-time National Identity Card (NID) verification for onboarding new users. Existing wallet holders have been given until mid-October 2026 (end of Ashwin 2083) to submit self-declarations and link their NID numbers through mobile banking applications or service portals. NRB officials emphasized that this directive aims to strengthen Know Your Customer (KYC) standards, curb financial fraud, and align Nepal\'s digital payment ecosystem with international Anti-Money Laundering (AML) benchmarks.'
  },
  {
    category: 'news',
    title: 'Nepal and South Korea Sign $11.8 Million Grant Agreements for Agriculture and Digital Legal Platform',
    date: '2026-07-25',
    author: 'SurkhetTimes Foreign Affairs Desk',
    facts: [
      'Nepal and South Korea signed two bilateral Memorandums of Understanding (MoUs) totaling USD 11.8 million in grant assistance in Kathmandu.',
      'A $10 million grant will support Phase II of KOICA\'s Value Chain Development for Fruits and Vegetables across six districts in Lumbini Province.',
      'A $1.8 million grant will fund the establishment of the Nepal Law Information Pilot System to digitize public access to legislative records.'
    ],
    fullStory: 'The Government of Nepal and the Republic of Korea signed two bilateral Memorandums of Understanding (MoUs) providing USD 11.8 million in grant assistance for agricultural and legal digitalization initiatives. Finance Ministry Secretary Ghanshyam Upadhyaya and South Korean Ambassador Taeyoung Park signed the agreements on behalf of their respective governments in Kathmandu. A major portion of the grant ($10 million) will support KOICA\'s Value Chain Development for Fruits and Vegetables Project in six districts of Lumbini Province—Banke, Dang, Kapilvastu, Rupandehi, Palpa, and Gulmi—benefiting smallholder farmers. The remaining $1.8 million will fund the creation of a centralized digital legal portal, establishing the Nepal Law Information Pilot System to make state laws and regulations accessible to the public.'
  },
  {
    category: 'news',
    title: 'Government Approves Procurement of 10 Million Automated Biometric Identification System Units',
    date: '2026-07-25',
    author: 'SurkhetTimes Administrative Bureau',
    facts: [
      'The Cabinet approved the procurement of 10 million Automated Biometric Identification System (ABIS) units from French technology vendor IN Groupe.',
      'The procurement structure combines direct acquisition of 1.5 million units with a government-to-government (G2G) deal for the remainder.',
      'A specialized negotiation taskforce under the Ministry of Home Affairs will finalize terms prior to the expiration of existing biometric licenses.'
    ],
    fullStory: 'In a major administrative push to secure Nepal\'s national identity database, the Cabinet approved a proposal from the Department of National ID and Civil Registration to procure 10 million Automated Biometric Identification System (ABIS) units from French technology vendor IN Groupe. The decision allows the government to execute a hybrid procurement strategy, purchasing 1.5 million units via direct acquisition while securing the remaining balance through a government-to-government (G2G) arrangement. Home Ministry officials confirmed that a negotiation taskforce has been tasked with concluding financial and operational terms to ensure seamless continuity for civil registration records prior to the expiration of legacy system licenses.'
  },
  {
    category: 'news',
    title: 'Ministry of Education Advances Comprehensive School Education Reforms and Consultancy Regulations',
    date: '2026-07-25',
    author: 'SurkhetTimes Education Desk',
    facts: [
      'Education Minister Sasmit Pokharel reaffirmed the government\'s commitment to long-term structural reforms across primary and secondary education.',
      'The ministry maintained the mandatory Rs 2.5 million security deposit bond requirement for foreign educational consultancies to protect students.',
      'The landmark School Education Bill is entering its final parliamentary committee review stages before full house deliberation.'
    ],
    fullStory: 'Minister for Education, Science, and Technology Sasmit Pokharel reaffirmed the government\'s resolve to push ahead with sweeping structural reforms in the school education sector, emphasizing that policy continuity remains vital for long-term progress. Speaking at an interactive press briefing, Minister Pokharel confirmed that the long-deliberated School Education Bill has advanced to its final parliamentary review phase. Addressing concerns from private educational consultancies, the Minister reiterated that the mandatory Rs 2.5 million security deposit bond will remain strictly enforced to safeguard Nepali students going abroad for higher education against unregistered agencies and contractual fraud.'
  },
  {
    category: 'sports',
    title: 'Nepali Para-Swimmers Enter Intensive Training Camp Ahead of Asian Para Games',
    date: '2026-07-25',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Nepali para-swimmers Jenisha Kadayat, Harka Man Gharti, and Member Singi Syangba are undergoing double-session training in Kathmandu.',
      'The squad is preparing to represent Nepal at the upcoming Asian Para Games in Japan.',
      'National coaches reported significant timing improvements during preliminary pool trials across several stroke disciplines.'
    ],
    fullStory: 'Nepal\'s national para-swimming team has entered the final phase of an intensive training camp in Kathmandu as preparations ramp up for the upcoming Asian Para Games in Japan. Prominent national para-athletes including Jenisha Kadayat, Harka Man Gharti, and Member Singi Syangba have been undergoing rigorous double-session practices focusing on endurance and tactical race splits. Coaches and sports managers praised the team\'s resilience and notable timing improvements during internal trials, noting that international exposure at the continental games marks a significant milestone for adaptive sports development in Nepal.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v4)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v4-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v4.json'),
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
