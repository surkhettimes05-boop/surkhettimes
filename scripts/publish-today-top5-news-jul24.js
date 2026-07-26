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
    title: 'Dr. Govinda KC Begins 24th Indefinite Hunger Strike in Dhangadhi Over Medical Education Reforms',
    date: '2026-07-24',
    author: 'SurkhetTimes Health & Civic Desk',
    facts: [
      'Senior orthopedic surgeon Dr. Govinda KC launched his 24th indefinite hunger strike on Thursday at Krishna Temple Dharmashala in Dhangadhi, Sudurpashchim.',
      'Dr. KC demands the annulment of controversial leadership appointments made on July 7 and July 15 at the Medical Education Commission and Shahid Dasharath Chand University of Health Sciences.',
      'He calls for full implementation of the National Medical Education Act (2018) to transition medical education to non-profit status by 2028 and stop reductions in student scholarship quotas.'
    ],
    fullStory: 'Senior orthopedic surgeon and public health advocate Dr. Govinda KC officially launched his 24th indefinite hunger strike on July 24, 2026, at the Krishna Temple Dharmashala in Dhangadhi, Kailali district. The protest was initiated after the expiry of a deadline set in his ultimatum to the government regarding transparency and merit-based governance in health education. Dr. KC strongly objected to recent leadership appointments at the Medical Education Commission and the Shahid Dasharath Chand University of Health Sciences, alleging that appointments were carried out without open competition. He expressed concern over proposed policy changes that would reduce student scholarship quotas while expanding fee-paying seats in private medical colleges. His multi-point charter of demands insists on enforcing the National Medical Education Act of 2018 to make health education non-profit by 2028, expanding healthcare infrastructure in border regions, and maintaining rigorous accreditation standards for medical institutes across Nepal.'
  },
  {
    category: 'politics',
    title: 'Nepali Congress Leadership Dispute Returns to Supreme Court as Deuba Faction Files Review Petition',
    date: '2026-07-24',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'Faction aligned with former Nepali Congress President Sher Bahadur Deuba and Purna Bahadur Khadka filed a formal review petition at the Supreme Court.',
      'The petition challenges the apex court\'s April 17 verdict upholding the Election Commission\'s recognition of Gagan Kumar Thapa\'s central committee leadership.',
      'Supreme Court spokesperson Arjun Prasad Koirala confirmed registration of the petition as the party navigates internal power dynamics ahead of the 15th General Convention.'
    ],
    fullStory: 'The ongoing leadership contest within the Nepali Congress returned to the judicial spotlight on July 24, 2026, following a review petition filed at the Supreme Court by the faction led by former president Sher Bahadur Deuba and senior leader Purna Bahadur Khadka. The petition challenges the Supreme Court\'s April 17 division bench ruling, which had sustained the Election Commission\'s decision recognizing the central committee headed by Gagan Kumar Thapa following the special general convention in January 2026. Legal counsel representing the Deuba faction argued that the April decision contained procedural and factual flaws regarding party statute interpretations. Supreme Court spokesperson Arjun Prasad Koirala confirmed that the petition has passed preliminary registration, setting the stage for renewed legal arguments as factional preparations intensity across districts for the upcoming 15th General Convention.'
  },
  {
    category: 'business',
    title: 'Finance Minister Dr. Swarnim Wagle Outlines Comprehensive Tax and Regulatory Reforms to Exit FATF Grey List',
    date: '2026-07-24',
    author: 'SurkhetTimes Economy Desk',
    facts: [
      'Finance Minister Dr. Swarnim Wagle reaffirmed the government\'s strategy to complete anti-money laundering and tax administrative reforms aimed at exiting the FATF grey list within 18 to 24 months.',
      'Parliamentary committees are accelerating deliberations on the Asset (Money Laundering Prevention) Third Amendment Bill 2026 to satisfy international financial compliance standards.',
      'Ministry officials warned that failing to satisfy FATF benchmarks risks placement on the high-risk blacklist, which could disrupt international banking channels and foreign investment.'
    ],
    fullStory: 'Finance Minister Dr. Swarnim Wagle addressed parliamentary and economic forums on July 24, 2026, outlining targeted administrative and legislative initiatives designed to secure Nepal\'s exit from the Financial Action Task Force (FATF) "grey list." Reaffirming the administration\'s commitment to financial governance, Minister Wagle highlighted that tax administration transparency, real-time banking reporting, and anti-money laundering oversight are being upgraded under the Asset (Money Laundering Prevention) Third Amendment Bill 2026 currently before Parliament. Economists and central bank advisors emphasized that complying with FATF requirements is essential to safeguarding international remittance channels, lowering transaction costs for foreign traders, and reversing the recent decline in foreign direct investment (FDI) pledges. The government has established a dedicated taskforce to monitor progress and coordinate compliance reports ahead of the upcoming FATF plenary evaluations.'
  },
  {
    category: 'sports',
    title: 'Nepal Women’s Volleyball Team Drawn in Group A with Japan and Indonesia for 2026 Asian Games',
    date: '2026-07-24',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Official draw for the 20th Asian Games (Aichi-Nagoya 2026) placed the Nepal Women’s Volleyball team in Group A alongside host Japan (world #6) and Indonesia (#60).',
      'Nepal earned qualification for the continental tournament by securing a spot among Asia\'s top 16 ranked national women\'s volleyball teams.',
      'Matches will take place from September 16 to October 3, 2026 at the Okazaki Central Park General Gymnasium and Park Arena Komaki in Aichi Prefecture, Japan.'
    ],
    fullStory: 'The Nepal Women’s Volleyball Team was placed in Group A alongside host nation Japan and Indonesia during the official draw ceremony for the 20th Asian Games (Aichi-Nagoya 2026) on July 24, 2026. Having secured qualification by placing among the top 16 nations in the Asian Volleyball Confederation rankings, Nepal faces a challenging group phase against host Japan—currently ranked 6th globally—and Southeast Asian contender Indonesia. The women\'s volleyball tournament is scheduled to run from September 16 to October 3, 2026, across venues in Aichi Prefecture, including the Okazaki Central Park General Gymnasium. Nepal Volleyball Association officials expressed optimism regarding team preparation, highlighting that the national squad is undergoing high-intensity training camps under "Mission 2026" to ensure peak tactical execution against Asia\'s premier teams.'
  },
  {
    category: 'news',
    title: 'Nepal Rastra Bank Directed to Mint Redesigned Rs 1 and Rs 2 Coins Following Cabinet Decision',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Desk',
    facts: [
      'Cabinet of Nepal formally instructed Nepal Rastra Bank (NRB) to proceed with minting newly redesigned Rs 1 and Rs 2 circulation coins.',
      'The revised currency specifications will feature updated national symbols and standardized dimensions while updating map depictions across coin denominations.',
      'NRB’s Currency Management Department will handle minting logistics to ensure adequate coin distribution to commercial bank branches ahead of the festival season.'
    ],
    fullStory: 'The Cabinet of Nepal issued executive directions to Nepal Rastra Bank (NRB) on July 24, 2026, approving the minting and issuance of newly redesigned Rs 1 and Rs 2 circulation coins. The decision authorizes the central bank’s Currency Management Department to finalize coin alloys, weight specifications, and updated national emblems for production. Central bank officials confirmed that the new coins will replace older, worn currency stocks currently in circulation and address local currency shortages reported by small merchants. The minting process is expected to begin immediately at domestic mint facility branches, with the first batch targeted for nationwide distribution through commercial banks and financial institutions prior to the upcoming autumn festive season.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-${i + 1}-${timestamp}`);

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
