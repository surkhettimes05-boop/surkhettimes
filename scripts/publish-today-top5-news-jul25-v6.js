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
    title: 'Nepal Marks 19th Republic Day with Presidential Message Calling for Good Governance and Prosperity',
    date: '2026-07-25',
    author: 'SurkhetTimes National Desk',
    facts: [
      'President Ramchandra Paudel issued an official address on Nepal\'s 19th Republic Day emphasizing democratic consolidation and public accountability.',
      'The presidential message highlighted the urgent need to combat corruption, ensure economic justice, and streamline administrative services.',
      'Special civic ceremonies and official commemorative events were organized across the Kathmandu Valley and provincial capitals.'
    ],
    fullStory: 'Nepal is marking its 19th Republic Day with national ceremonies and commemorative events across the country. In his official message to the nation, President Ramchandra Paudel called on all state institutions and political leaders to prioritize good governance, social justice, and institutional accountability. The President stressed that the true essence of a republican system lies in delivering tangible socio-economic progress, eradicating corruption, and fostering equitable economic development for all citizens. Official functions were hosted in Kathmandu, with provincial governments and diplomatic missions holding complementary events to celebrate Nepal\'s democratic journey.'
  },
  {
    category: 'business',
    title: 'Ministry of Finance Directs Local Governments to Halt Distribution-Oriented Agricultural Subsidies',
    date: '2026-07-25',
    author: 'SurkhetTimes Economic Bureau',
    facts: [
      'The Ministry of Finance issued a directive to local governments instructing an immediate pause on discretionary distribution-oriented subsidy programs.',
      'The measures target uncoordinated cash relief and electricity tariff concessions to ensure fiscal discipline and curb administrative wastage.',
      'Treasury officials emphasize reallocating agricultural spending toward permanent irrigation infrastructure and cold-storage facilities.'
    ],
    fullStory: 'In a major policy move aimed at enforcing fiscal discipline across sub-national governments, Nepal\'s Ministry of Finance has directed local government bodies to halt distribution-oriented subsidy schemes. The ministry\'s directive specifically targets uncoordinated cash handouts and discretionary electricity tariff subsidies for individual farms that lack clear output metrics. Treasury officials noted that while targeted support for farmers remains essential, public funds must be shifted away from short-term handouts toward sustainable productive capital, such as irrigation canals, regional cold storage, and seed processing infrastructure. The decision is expected to streamline local expenditure and align municipal budgets with national economic priorities.'
  },
  {
    category: 'news',
    title: 'Nepal Cabinet Approves Procurement of 10 Million Biometric System Units for Civil Registration',
    date: '2026-07-25',
    author: 'SurkhetTimes Governance Desk',
    facts: [
      'The Cabinet approved the procurement of 10 million Automated Biometric Identification System (ABIS) units from French technology leader IN Groupe.',
      'The system upgrade will support the Department of National Identity and Civil Registration in expanding the National Identity Card roll-out.',
      'The technology procurement aims to enhance data security, streamline social security distribution, and prevent duplicate identity records.'
    ],
    fullStory: 'The Council of Ministers has formally approved a direct procurement contract for 10 million Automated Biometric Identification System (ABIS) licenses and hardware from French identity technology supplier IN Groupe. The project, managed by the Department of National Identity and Civil Registration (DoNICR), aims to accelerate the nationwide distribution of National Identity Cards to Nepalese citizens. Government officials emphasized that upgrading the central biometric database will enhance civil registration accuracy, eliminate fraudulent duplicate entries, and streamline digital authentication for government pensions, tax filing, and public service delivery across Nepal\'s 77 districts.'
  },
  {
    category: 'business',
    title: 'Nepal–India Trade Talks Focus on Regulating Record Rs 146 Billion Edible Oil Exports',
    date: '2026-07-25',
    author: 'SurkhetTimes Trade & Markets Bureau',
    facts: [
      'Bilateral trade discussions between Nepal and India focused on managing the surge in edible oil exports, which reached Rs 146 billion.',
      'Indian refiners raised concerns over duty-free re-exports, urging stricter rules of origin and domestic value-addition requirements.',
      'Nepalese trade officials are proposing joint inspection mechanisms to maintain smooth cross-border commercial ties.'
    ],
    fullStory: 'Bilateral commercial dialogues between Nepal and India have centered on regulating the unprecedented rise in Nepal\'s edible oil exports, which touched Rs 146 billion in recent trade figures. Indian industrial refiners have called for tighter customs oversight, arguing that duty-free preferential tariff access under SAFTA has fueled refined oil trade driven primarily by duty differentials rather than local agricultural processing. In response, Nepal\'s Ministry of Industry, Commerce and Supplies has proposed setting up joint quality inspection units and establishing clear value-addition standards to safeguard legitimate domestic processors while preserving strong trade relations with India.'
  },
  {
    category: 'news',
    title: 'Government to Amend Foreign Employment Act to Protect Migrant Workers from Debt Burdens',
    date: '2026-07-25',
    author: 'SurkhetTimes Labor & Employment Bureau',
    facts: [
      'The Ministry of Labour, Employment and Social Security announced comprehensive amendments to the Foreign Employment Act.',
      'The proposed revisions reinforce the "Free Visa, Free Ticket" scheme and penalize predatory recruitment agencies charging illegal fees.',
      'Enhanced pre-departure orientation programs and digitized recruitment monitoring systems will be introduced to safeguard overseas job seekers.'
    ],
    fullStory: 'Nepal\'s Ministry of Labour, Employment and Social Security has announced comprehensive legislative amendments to the Foreign Employment Act to better protect Nepalese migrant workers from exploitation and high recruitment debt. Key provisions of the proposed draft include stricter enforcement of the "Free Visa, Free Ticket" policy, heavy financial penalties for unregistered recruitment agents, and mandatory digital tracking of employment contracts. Minister for Labour highlighted that the reforms will establish a dedicated grievance redressal mechanism at Nepalese diplomatic missions abroad and ensure transparent banking channels for all recruitment transactions, protecting outward-bound workers from high-interest debt traps.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v6)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v6-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v6.json'),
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
