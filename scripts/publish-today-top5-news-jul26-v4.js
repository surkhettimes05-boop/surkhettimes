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
      'CPN-UML Chairman KP Sharma Oli and NCP Coordinator Pushpa Kamal Dahal finalized a formal agreement for provincial governments across Nepal.',
      'CPN-UML will lead executive governments in Koshi, Bagmati, and Lumbini provinces, while NCP will head Karnali and Sudurpaschim.',
      'Nepali Congress formally ended its provincial governing alliance with UML, shifting regional power equations significantly.',
      'Leadership competition flared up in Bagmati Province, where UML leaders Jagannath Thapaliya and Kiran Thapa compete for Chief Minister.'
    ],
    fullStory: 'In a major political restructuring following the dissolution of the provincial coalition with the Nepali Congress, the CPN-UML and the Nepal Communist Party (NCP) signed a formal power-sharing agreement for Nepal\'s provincial governments on Sunday. Under the terms agreed upon by CPN-UML Chairman KP Sharma Oli and NCP Coordinator Pushpa Kamal Dahal, CPN-UML will lead executive governments in Koshi, Bagmati, and Lumbini provinces, while the NCP will assume executive leadership in Karnali and Sudurpaschim. The decision prompted the Nepali Congress to formally withdraw from all provincial coalition arrangements. Following the announcement, intense leadership contests emerged in Bagmati Province, where UML parliamentary party leader Jagannath Thapaliya and former minister Kiran Thapa are vying for party nomination for the Chief Minister post.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Eases Restrictions on Carrying Indian Rupee ₹200 and ₹500 Notes',
    date: '2026-07-26',
    author: 'SurkhetTimes Business Desk',
    facts: [
      'Nepal Rastra Bank (NRB) issued an official notice permitting individuals to carry and transact Indian Rupee (INR) ₹200 and ₹500 notes up to ₹25,000.',
      'The regulatory update applies to currency notes issued after India\'s November 2016 demonetization, ending a multi-year restriction.',
      'Cross-border business operators, hoteliers, and tourism associations praised the easing as a major boost for Indian tourist transactions and border trade.',
      'NRB clarified that notes larger than ₹500 remain restricted under existing foreign exchange management regulations.'
    ],
    fullStory: 'Nepal Rastra Bank (NRB) has officially relaxed long-standing currency restrictions, issuing a notice that allows individuals to carry and use Indian Rupee (INR) notes of ₹200 and ₹500 denominations up to a cumulative limit of ₹25,000 per person. The central bank\'s decision applies to banknotes issued following India\'s demonetization exercise in November 2016, resolving years of uncertainty for travelers and commercial operators. Hospitality sector leaders, border traders, and tourism associations across major transit points like Birgunj, Belahiya, and Kakarbhitta welcomed the move, emphasizing that the elimination of cash transaction friction will enhance tourist spending and streamline cross-border trade operations.'
  },
  {
    category: 'news',
    title: 'Torrential Monsoon Rains and Landslides Disrupt Major Highway Corridors Across Nepal',
    date: '2026-07-26',
    author: 'SurkhetTimes Disaster Management Desk',
    facts: [
      'Widespread monsoon rainfall triggered fresh landslides and slope failures, blocking key arteries including BP Highway, Kantilokpath, Araniko Highway, and Mechi Highway.',
      'Transport authorities restricted night travel along vulnerable mountain road sections due to high risk of mudslides and river overflow.',
      'Emergency road clearance teams with heavy machinery were deployed by the Department of Roads to open single-lane traffic at major blockage points.',
      'Local disaster response committees in Bagmati and Koshi provinces issued flood warnings for communities residing near swelling river basins.'
    ],
    fullStory: 'Persistent torrential rainfall across eastern and central Nepal triggered severe landslides and debris flows on Sunday, causing major disruptions along several national highway corridors. Transport police reported critical blockages along the BP Highway, Kantilokpath connecting Hetauda and Lalitpur, Araniko Highway near Kodari, and sections of the Mechi Highway. In response to mounting flood risks and unstable hillsides, traffic authorities imposed mandatory nighttime travel restrictions on high-risk mountain routes. Heavy machinery and rapid clearance crews from the Department of Roads have been deployed to clear landslide debris, while local disaster management committees issued urgent safety advisories for settlements along river basins.'
  },
  {
    category: 'sports',
    title: 'Nepali Mountaineer Chatur Tamang Sets World Record With 200th Summit of Mount Elbrus',
    date: '2026-07-26',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Renowned Nepali mountain guide Chatur Tamang successfully completed his 200th summit of Europe\'s highest peak, Mount Elbrus (5,642m).',
      'Tamang reached the summit at 6:20 a.m. local time on July 25/26, unfurling the national flag of Nepal at the peak.',
      'Originally from Solukhumbu, Tamang has led international climbing expeditions on Elbrus since 2002 while holding multiple high-altitude records.',
      'Global mountaineering bodies and Nepal Tourism Board lauded the historic feat as a landmark achievement in high-altitude guiding history.'
    ],
    fullStory: 'Distinguished Nepali mountain guide Chatur Tamang etched his name in mountaineering history by completing his 200th successful summit of Mount Elbrus, Europe\'s highest peak at 5,642 meters. Tamang reached the summit early Sunday morning, unfurling the double-pennon Nepali national flag at the highest point in Europe. Hailing from Solukhumbu district, Tamang began his professional mountaineering career in 1995 and has been guiding international expeditions in the Caucasus region since 2002. Mountaineering federations, veteran climbers, and tourism officials commended Tamang\'s remarkable physical endurance and technical skill, celebrating his historic landmark as a moment of immense national pride for Nepal\'s global climbing community.'
  },
  {
    category: 'agriculture',
    title: 'Madhesh Province Paddy Planting Hits 79% Target as Fast-Track Fertilizer Imports Arrive',
    date: '2026-07-26',
    author: 'SurkhetTimes Agriculture Desk',
    facts: [
      'Madhesh Province achieved nearly 79% of its seasonal paddy planting target supported by consistent monsoon precipitation.',
      'Ministry of Agriculture and Livestock Development fast-tracked 210,000 metric tons of DAP and Urea fertilizers to sustain planting momentum.',
      'Agricultural Inputs Company Limited (AICL) activated local distribution centers to prevent shortages during peak cultivation weeks.',
      'Provincial agriculture authorities launched digital monitoring units to inspect fertilizer pricing and eliminate artificial market hoarding.'
    ],
    fullStory: 'Supported by steady monsoon rains across southern plains, Madhesh Province has completed nearly 79 percent of its seasonal paddy transplantation target for the current crop season. To support farmers through the crucial growth phase, the Ministry of Agriculture and Livestock Development accelerated supply chains, authorizing Agricultural Inputs Company Limited (AICL) to import and distribute 210,000 metric tons of chemical fertilizers, including Urea and DAP. Additionally, provincial agricultural inspectorates deployed digital monitoring teams to oversee retail distribution hubs and cooperative outlets, ensuring fair pricing and preventing black marketing during peak agricultural activity.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-top5-jul26-v4-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26-v4.json'),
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
