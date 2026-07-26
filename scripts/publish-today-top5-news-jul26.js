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
    title: 'Nepali Congress Ends Provincial Coalition; CPN-UML and NCP Agree on Power Sharing',
    date: '2026-07-26',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'The Nepali Congress officially ended its coalition agreement with the CPN-UML across all seven provincial assemblies.',
      'CPN-UML and the Nepal Communist Party (NCP) reached a new executive power-sharing arrangement in five provinces.',
      'Under the pact, CPN-UML will lead provincial governments in Koshi, Bagmati, and Lumbini, while NCP will lead in Karnali and Sudurpaschim.'
    ],
    fullStory: 'High-level political realignments swept through Nepal today as the Nepali Congress formally dissolved its governing alliance with the CPN-UML across all seven provinces. In response, CPN-UML leadership swiftly finalized a new provincial power-sharing arrangement with the Nepal Communist Party (NCP). Under the agreed political formula, CPN-UML will assume chief ministerial leadership in Koshi, Bagmati, and Lumbini provinces, while the NCP will head provincial executive cabinets in Karnali and Sudurpaschim. Cabinet reshuffles and confidence votes are scheduled across provincial assemblies in the coming days.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Relaxes Prohibition on Higher Denomination Indian Currency Notes',
    date: '2026-07-26',
    author: 'SurkhetTimes Economy Desk',
    facts: [
      'Nepal Rastra Bank (NRB) officially lifted restrictions on carrying ₹200 and ₹500 denomination Indian rupee bank notes.',
      'Travelers and cross-border traders are now permitted to carry up to ₹25,000 in higher denomination Indian currency notes per person.',
      'The regulatory decision ends restrictions enforced since 2016 and aims to bolster cross-border trade, medical tourism, and remittance flows.'
    ],
    fullStory: 'In a major economic policy adjustment, Nepal Rastra Bank (NRB) has officially lifted long-standing restrictions on higher-denomination Indian currency notes circulating within Nepal. Under the newly issued circular, travelers and traders crossing the Nepal-India border are permitted to carry Indian Currency (IC) bank notes of ₹200 and ₹500 denominations up to an aggregate limit of ₹25,000 per individual. The decision ends a strict prohibition enforced since 2016 following India\'s demonetization drive. Financial analysts and cross-border trade federations welcomed the decision, emphasizing that it will ease liquidity for border commerce, trade hubs, and visiting tourists.'
  },
  {
    category: 'news',
    title: 'Torrential Monsoon Rains Block BP, Araniko, and Mechi Highways Across Nepal',
    date: '2026-07-26',
    author: 'SurkhetTimes Infrastructure Bureau',
    facts: [
      'Continuous torrential rainfall triggered major landslides, halting transit along the BP, Araniko, and Mechi Highways.',
      'Local administrations imposed nighttime vehicle travel bans on vulnerable mountainous stretches including the Kantilokpath.',
      'Emergency response teams and heavy machinery from the Department of Roads have been deployed to clear landslide debris.'
    ],
    fullStory: 'Torrential monsoon rains hitting Nepal over the past 24 hours have triggered widespread landslides and flash floods, severely disrupting major transport networks. According to the Department of Roads, vital arterial highways—including the Mechi Highway in eastern Nepal, the Araniko Highway connecting to the northern border, and key sections of the BP Highway—have been completely blocked by falling boulders and mudslides. In response, local authorities enforced strict nighttime travel bans on high-risk mountainous corridors such as the Kantilokpath. Emergency security forces and road department crews equipped with heavy excavators are working continuously at disaster sites to clear debris and safely restore transit.'
  },
  {
    category: 'news',
    title: 'Dr. Govinda KC Admitted to ICU at Seti Provincial Hospital During 24th Hunger Strike',
    date: '2026-07-26',
    author: 'SurkhetTimes Health Desk',
    facts: [
      'Medical reformer Dr. Govinda KC was moved to the ICU at Seti Provincial Hospital as his health condition deteriorated on day three of his hunger strike.',
      'Dr. KC initiated his 24th satyagraha to demand health sector reforms, medical education quality control, and rural hospital expansion.',
      'Civil society groups and medical associations called on the government to engage in immediate dialogue to resolve his demands.'
    ],
    fullStory: 'Veteran medical activist Dr. Govinda KC was transferred to the Intensive Care Unit (ICU) at Seti Provincial Hospital in Dhangadhi today after his medical parameters deteriorated on the third day of his hunger strike. Dr. KC resumed his satyagraha to advocate for urgent reforms in medical education oversight, decentralization of tertiary health services to remote provinces, and implementation of past government agreements. Attending physicians reported a drop in Dr. KC\'s vital indicators, prompting civil society organizations and health worker unions to urge the Ministry of Health to urgently dispatch an empowered negotiation delegation to address his demands.'
  },
  {
    category: 'business',
    title: 'Nepal Welcomes Over 1.2 Million Foreign Tourists in Fiscal Year 2025/26',
    date: '2026-07-26',
    author: 'SurkhetTimes Tourism Bureau',
    facts: [
      'Nepal recorded 1,209,357 foreign tourist arrivals in the 2025/26 fiscal year, indicating strong tourism sector recovery.',
      'India remained the top source market with 25.76% of total arrivals, followed by the United States and China.',
      'Tourism officials credited expanded airline flight routes and targeted regional promotional campaigns for driving market growth.'
    ],
    fullStory: 'Official data published by the Nepal Tourism Board indicates that Nepal received 1,209,357 international visitors during the 2025/26 fiscal year, marking a robust recovery for the country\'s tourism and hospitality industry. Neighboring India retained its position as the primary source market, generating over a quarter of total foreign arrivals, while the United States and China ranked second and third respectively. Tourism authorities attributed the consistent growth to expanded international flight frequencies, active participation in regional travel expos, and sustained interest in Nepal\'s Himalayan trekking routes and UNESCO cultural heritage sites.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul26-v2-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26.json'),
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
