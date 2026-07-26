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
    title: 'CPN-UML and NCP Seal Provincial Power-Sharing Deal as Nepali Congress Alliance Ends',
    date: '2026-07-26',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'CPN-UML chairman KP Sharma Oli and NCP coordinator Pushpa Kamal Dahal finalized a formal agreement for provincial governments.',
      'CPN-UML will lead executive governments in Koshi, Bagmati, and Lumbini, while NCP will head Karnali and Sudurpaschim.',
      'In Bagmati Province, internal competition flared up between Jagannath Thapaliya and former minister Kiran Thapa for Chief Minister.'
    ],
    fullStory: 'In a swift political restructuring following the dissolution of the provincial coalition with the Nepali Congress, CPN-UML and the Nepal Communist Party (NCP) signed a formal power-sharing agreement for Nepal\'s provincial governments. Under the terms agreed between CPN-UML Chairman KP Sharma Oli and NCP Coordinator Pushpa Kamal Dahal, CPN-UML will lead executive governments in Koshi, Bagmati, and Lumbini provinces, while the NCP will take charge in Karnali and Sudurpaschim. Following the announcement, leadership races flared up in Bagmati Province, where UML parliamentary party leader Jagannath Thapaliya and former health minister Kiran Thapa are competing to secure party endorsement for the Chief Minister position.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Eases Restrictions on Higher Denomination Indian Rupee Currency Notes',
    date: '2026-07-26',
    author: 'SurkhetTimes Business Desk',
    facts: [
      'Nepal Rastra Bank (NRB) issued updated guidelines allowing usage of Indian ₹200 and ₹500 currency notes up to ₹25,000 per person.',
      'The decision applies to currency notes issued after November 9, 2016, ending a long-standing monetary restriction.',
      'Trade associations and tourism operators welcomed the relaxation, anticipating smoother border commerce and travel transactions.'
    ],
    fullStory: 'Nepal Rastra Bank (NRB) has officially clarified and relaxed long-standing currency restrictions, permitting individuals to carry and transaction using Indian Rupee (INR) notes of ₹200 and ₹500 denominations up to a total limit of ₹25,000. The regulatory update applies to currency notes issued after India\'s November 2016 demonetization. Tourism entrepreneurs, cross-border traders, and hospitality businesses across major border hubs and tourist destinations welcomed the decision, noting it eliminates transaction friction for incoming Indian visitors and cross-border commercial operations.'
  },
  {
    category: 'news',
    title: 'Monsoon Floods and Landslides Disruption Blocks Major Highways Across Nepal',
    date: '2026-07-26',
    author: 'SurkhetTimes Disaster Management Desk',
    facts: [
      'Persistent heavy monsoon rainfall triggered multiple landslides, blocking key road networks including the BP Highway and Kanti Highway.',
      'Riverbank erosion and high water levels forced travel restrictions along sections of the Jomsom-Korala high-altitude road.',
      'Emergency road clearance units armed with heavy machinery were deployed while traffic authorities issued travel advisories.'
    ],
    fullStory: 'Continuous torrential monsoon rain across eastern and central Nepal has severely disrupted national road networks, causing landslides and debris flows along critical highways. Transport authority officials reported severe blockages along the BP Highway (Khurkot-Nepalthok section), Kanti Highway connecting Hetauda and Lalitpur, and high-altitude sections of the Jomsom-Korala corridor. Emergency road clearance teams equipped with heavy earthmoving machinery have been deployed to clear obstruction points, while traffic police issued travel advisories instructing commuters to avoid high-risk mountain passes during heavy rainfall.'
  },
  {
    category: 'sports',
    title: 'Nepali Climber Chatur Tamang Sets World Milestone Summiting Mount Elbrus 200 Times',
    date: '2026-07-26',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Acclaimed Nepali mountaineer Chatur Tamang reached Europe\'s highest peak, Mount Elbrus (5,642m), for the 200th time.',
      'The achievement establishes an international record for the highest number of ascents on Europe\'s highest mountain.',
      'Global mountaineering organizations recognized Tamang\'s extraordinary endurance and contributions to high-altitude guiding.'
    ],
    fullStory: 'Distinguished Nepali mountaineer Chatur Tamang created climbing history by successfully completing his 200th summit of Mount Elbrus, Europe\'s highest peak standing at 5,642 meters. Tamang reached the summit following an intensive expedition campaign, establishing a world record for the highest number of successful ascents on the mountain. Mountaineering associations and international climbing bodies praised Tamang\'s legendary endurance, expertise, and contribution to reinforcing Nepal\'s global prestige in high-altitude expedition leadership.'
  },
  {
    category: 'agriculture',
    title: 'Madhesh Province Reaches 79% Paddy Plantation Target as Fertilizer Shipments Accelerate',
    date: '2026-07-26',
    author: 'SurkhetTimes Agriculture Desk',
    facts: [
      'Madhesh Province achieved nearly 79% of its seasonal paddy planting target supported by favorable monsoon rains.',
      'Ministry of Agriculture initiated fast-track imports, targeting 210,000 metric tons of DAP and Urea fertilizers by mid-August.',
      'Digital tracking mechanisms and hotlines were established to monitor fertilizer distribution and prevent black marketing.'
    ],
    fullStory: 'Supported by widespread monsoon rainfall, Madhesh Province has achieved nearly 79 percent of its seasonal paddy cultivation target for the current agricultural cycle. To sustain planting momentum across major agricultural belts, the Ministry of Agriculture and Livestock Development accelerated distribution from Agricultural Inputs Company Limited (AICL), committing to import 210,000 metric tons of chemical fertilizer including Urea and DAP by mid-August. Furthermore, agriculture authorities implemented digital tracking systems and direct reporting hotlines to prevent artificial hoarding and ensure timely distribution to smallholder farmers.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-top5-jul26-v3-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26-v3.json'),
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
