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
    title: 'Karnali Provincial Assembly Convenes to Debate No-Confidence Motion Against Chief Minister Yamlal Kandel',
    date: '2026-07-25',
    author: 'SurkhetTimes Provincial Affairs Bureau',
    facts: [
      'The Karnali Provincial Assembly convened today at 3:00 PM to debate a no-confidence motion against Chief Minister Yamlal Kandel.',
      'The motion was filed by 16 lawmakers from the Nepali Congress and CPN (Maoist Centre) proposing Jeevan Bahadur Shahi as the next Chief Minister.',
      'Four Nepali Congress ministers previously resigned from the provincial cabinet on July 15, triggering the political crisis.'
    ],
    fullStory: 'The Karnali Provincial Assembly convened on Saturday, July 25, 2026, at 3:00 PM to formalize discussions on the no-confidence motion registered against Chief Minister Yamlal Kandel. Speaker Nanda Gurung scheduled the crucial floor debate after four provincial ministers belonging to the Nepali Congress tendered their resignations on July 15. The joint motion, backed by 16 lawmakers representing both the Nepali Congress and CPN (Maoist Centre), officially designates NC parliamentary party leader Jeevan Bahadur Shahi as the proposed successor to the chief ministership. Despite ongoing coalition negotiations at the central level in Kathmandu, provincial leaders in Surkhet have maintained a unified stance to test the government\'s majority on the assembly floor.'
  },
  {
    category: 'news',
    title: 'Government Firm on Security Deposit Bond Requirement for Educational Consultancies',
    date: '2026-07-25',
    author: 'SurkhetTimes Education Desk',
    facts: [
      'Minister for Education, Science, and Technology Sasmit Pokharel affirmed that the Rs 2.5 million security deposit requirement for educational consultancies will remain mandatory.',
      'The regulation aims to safeguard Nepalese students traveling abroad for higher studies from fraudulent agencies and financial risks.',
      'Minister Pokharel confirmed that the long-awaited School Education Bill is entering its final parliamentary approval phase.'
    ],
    fullStory: 'Speaking at a parliamentary press briefing in Kathmandu on July 25, 2026, Minister for Education, Science, and Technology Sasmit Pokharel reaffirmed the government\'s strict refusal to roll back the mandatory Rs 2.5 million security deposit requirement for foreign educational consultancies. Addressing concerns raised by private consultancy associations, Minister Pokharel emphasized that financial security bonds are essential to protect Nepalese students seeking overseas higher education from fraudulent institutions and predatory agency practices. Additionally, the minister highlighted that comprehensive structural reforms in primary and secondary education are under way as the School Education Bill reaches its final legislative stages in Parliament.'
  },
  {
    category: 'sports',
    title: 'Nepal Volleyball Team Faces Kazakhstan in CAVA Men’s Championship Opener',
    date: '2026-07-25',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Nepal\'s national men\'s volleyball team kicks off its campaign today against formidable opponent Kazakhstan in the Central Asian Volleyball Association (CAVA) Championship.',
      'The tournament features top regional squads including Uzbekistan, Turkmenistan, Kyrgyzstan, and host nation representatives.',
      'Head coach and team management expressed high confidence following an intensive month-long closed camp preparation in Kathmandu.'
    ],
    fullStory: 'Nepal\'s national men\'s volleyball team takes to the court today, July 25, 2026, to face powerhouse Kazakhstan in the opening fixture of the Central Asian Volleyball Association (CAVA) Men\'s Volleyball Championship. The high-stakes international tournament brings together top national teams from across the Central Asian region to compete for continental ranking points and championship honors. Head coach and team captain expressed strong confidence ahead of the match, noting that the squad underwent rigorous physical conditioning and tactical drills during a dedicated month-long closed camp hosted at the National Sports Council coverage hall in Kathmandu.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Mandates National Identity Card for High-Value Digital Financial Transactions',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial & Banking Bureau',
    facts: [
      'Nepal Rastra Bank (NRB) issued revised payment system directives mandating National ID verification for digital transactions above specific limits.',
      'The central bank aims to enhance anti-money laundering (AML) protocols and prevent cyber fraud across payment service providers (PSPs).',
      'Financial institutions and digital wallet operators have been given a structured timeline to integrate the national identity verification API.'
    ],
    fullStory: 'In a major regulatory push toward financial sector digitalization and security, Nepal Rastra Bank (NRB) released updated payment system guidelines on July 25, 2026, making the National Identity Card (NID) mandatory for high-value electronic fund transfers and digital wallet transactions. The central bank\'s directive requires all commercial banks, payment service providers (PSPs), and electronic payment gateways to integrate national biometric database verification into their KYC framework. Financial analysts note that the measure will significantly bolster Anti-Money Laundering (AML) safeguards, curb digital fraud, and streamline customer identification across Nepal\'s rapidly expanding fintech ecosystem.'
  },
  {
    category: 'news',
    title: 'Police Intercept 4 Kg Cannabis at Tribhuvan International Airport; Two Arrested',
    date: '2026-07-25',
    author: 'SurkhetTimes Crime & Security Bureau',
    facts: [
      'Narcotics Control Bureau (NCB) officers detained two foreign national women at TIA with 4 kilograms of concealed cannabis.',
      'The contraband was concealed inside false bottoms of personal luggage during routine international departure X-ray screening.',
      'Authorities have registered cases under the Narcotic Drugs (Control) Act and initiated broader network investigations.'
    ],
    fullStory: 'Security officials and Narcotics Control Bureau (NCB) personnel stationed at Tribhuvan International Airport (TIA) arrested two foreign national women on Saturday, July 25, 2026, after discovering 4 kilograms of processed cannabis hidden within their luggage. The illicit substance was intercepted during routine security check-ins at the international departure terminal while the suspects were attempting to board an outbound international flight. TIA security confirmed that the narcotics were wrapped in carbon paper and stashed in false bottom compartments. Both suspects are currently in police custody as law enforcement agencies expand investigations into international narcotics trafficking syndicates operating out of Kathmandu.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v3)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v3-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v3.json'),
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
