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
    title: 'CIB Arrests Two Suspects Following Tribhuvan University MBS Exam Question Paper Leak',
    date: '2026-07-26',
    author: 'SurkhetTimes Education Desk',
    facts: [
      'The Central Investigation Bureau (CIB) of Nepal Police arrested two suspects on Sunday following the leak of the Tribhuvan University MBS first-semester examination paper.',
      'The question paper for Organizational Behavior (MGT 515) was circulated in a WhatsApp group named MBS 1st Sem Section C five minutes after the exam began.',
      'Minister for Education and Sports Sasmit Pokharel directed swift law enforcement action, declaring that academic leak perpetrators will face severe legal penalties.',
      'TU Faculty of Management formed a three-member probe committee led by Prof. Dr. Achyut Gyawali to submit an investigation report within seven working days.'
    ],
    fullStory: 'The Central Investigation Bureau (CIB) of Nepal Police on Sunday morning arrested two individuals in connection with the leak of a Tribhuvan University (TU) Master of Business Studies (MBS) examination question paper. The breach occurred during the first-semester examination for the Organizational Behavior (MGT 515) subject, when a PDF copy of the question paper was shared in a WhatsApp group named MBS 1st Sem Section C just five minutes after students were handed the papers. Acting on direct instructions from Minister for Education and Sports Sasmit Pokharel, CIB officers tracked down the primary account responsible for distributing the image. Meanwhile, the Faculty of Management at TU has instituted a three-member investigation committee headed by Prof. Dr. Achyut Gyawali. Officials confirmed that because the leak transpired after candidate entry and seating, the examination will not be cancelled, but strict legal and institutional actions will be enforced against the culprits.'
  },
  {
    category: 'politics',
    title: 'CPN-UML and NCP Seal Provincial Power-Sharing Accord as Nepali Congress Alliance Concludes',
    date: '2026-07-26',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'CPN-UML Chairman KP Sharma Oli and NCP Coordinator Pushpa Kamal Dahal agreed on a comprehensive executive leadership framework across Nepal\'s seven provinces.',
      'Under the agreement, CPN-UML will assume Chief Minister positions in Koshi, Bagmati, and Lumbini provinces, while NCP will head Karnali and Sudurpaschim.',
      'Nepali Congress announced a formal exit from all provincial executive coalitions, shifting parliamentary opposition dynamics.',
      'Intense intra-party discussions commenced in Bagmati Province as UML leaders compete for provincial executive nomination.'
    ],
    fullStory: 'In a pivotal political realignment across Nepal\'s provincial governance landscape, the CPN-UML and Nepal Communist Party (NCP) finalized a formal power-sharing agreement on Sunday. The deal, sealed during high-level consultations between CPN-UML Chairman KP Sharma Oli and NCP Coordinator Pushpa Kamal Dahal, establishes clear leadership divisions across five major provinces. Under the negotiated terms, CPN-UML will lead governments in Koshi, Bagmati, and Lumbini provinces, while the NCP will take executive charge of Karnali and Sudurpaschim provinces. The political shift prompted the Nepali Congress to officially pull out of provincial alliance arrangements, transitioning into opposition roles across several provincial assemblies.'
  },
  {
    category: 'business',
    title: 'Nepal Rastra Bank Eases Carrying Limit for Indian Rupee ₹200 and ₹500 Notes Up to ₹25,000',
    date: '2026-07-26',
    author: 'SurkhetTimes Business Desk',
    facts: [
      'Nepal Rastra Bank (NRB) issued a directive confirming that individuals can carry and transact Indian currency notes of ₹200 and ₹500 denominations up to ₹25,000.',
      'The regulatory clarification applies to banknotes issued on or after November 9, 2016, ending years of transaction ambiguity.',
      'Hoteliers, cross-border traders, and travel operators praised the move as a major catalyst for Indian tourist inflows and border commerce.',
      'NRB maintained that demonetized pre-2016 notes and currency exceeding the ₹25,000 threshold remain strictly regulated.'
    ],
    fullStory: 'Nepal Rastra Bank (NRB) has officially updated its foreign currency regulations, allowing travelers and citizens to carry Indian Rupee (INR) notes of ₹200 and ₹500 denominations up to a maximum limit of ₹25,000 per person. The central bank confirmed that the revised rule covers banknotes issued after India\'s November 2016 currency restructuring. Trade associations and hospitality representatives along border hubs such as Birgunj, Belahiya, and Kakarbhitta welcomed the clarification, stating that removing cash exchange friction will streamline regional commerce and boost ground tourist arrivals from India. NRB reiterated that high-denomination notes issued prior to late 2016 remain invalid for trade within Nepal.'
  },
  {
    category: 'sports',
    title: 'Mountaineer Chatur Tamang Sets World Record With 200th Successful Summit of Mount Elbrus',
    date: '2026-07-26',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Renowned Nepali high-altitude guide Chatur Tamang completed his 200th summit of Europe\'s highest peak, Mount Elbrus (5,642 meters).',
      'Tamang reached the summit on Sunday morning, unfurling Nepal\'s national flag at the highest elevation in Europe.',
      'Hailing from Solukhumbu district, Tamang has guided international mountain expeditions in the Caucasus region since 2002.',
      'The Nepal Tourism Board and international climbing federations praised the achievement as a monumental landmark in mountaineering history.'
    ],
    fullStory: 'Celebrated Nepali mountain guide Chatur Tamang recorded a historic milestone on Sunday by completing his 200th successful summit of Mount Elbrus, the highest mountain peak in Europe standing at 5,642 meters. Tamang reached the summit in the early morning hours, displaying Nepal\'s national flag at the top. Born in Solukhumbu, Tamang began his mountaineering journey in 1995 and has been leading international guiding expeditions across the Caucasus region for over two decades. Mountaineering organizations and tourism officials congratulated Tamang, highlighting his unparalleled resilience and contribution to elevating Nepal\'s global prestige in high-altitude guiding.'
  },
  {
    category: 'agriculture',
    title: 'Madhesh Paddy Planting Reaches 79% Target Supported by Monsoon Rains and Fast-Tracked Fertilizer',
    date: '2026-07-26',
    author: 'SurkhetTimes Agriculture Desk',
    facts: [
      'Madhesh Province recorded nearly 79% completion of seasonal paddy cultivation following consistent monsoon precipitation.',
      'Ministry of Agriculture and Livestock Development fast-tracked the dispatch of 210,000 metric tons of Urea and DAP fertilizers.',
      'Agricultural Inputs Company Limited (AICL) mobilized local distribution networks to ensure timely supply to farming communities.',
      'Provincial monitoring teams were deployed across local market hubs to prevent artificial hoarding and ensure price compliance.'
    ],
    fullStory: 'Paddy transplantation across Madhesh Province reached nearly 79 percent of its seasonal target on Sunday, boosted by favorable monsoon rainfall across Nepal\'s southern agricultural belt. To support farmers during peak cultivation weeks, the Ministry of Agriculture and Livestock Development accelerated supply chains, authorizing Agricultural Inputs Company Limited (AICL) to distribute 210,000 metric tons of essential Urea and DAP fertilizers. Furthermore, provincial agricultural authorities established digital inspection units to monitor distribution centers and cooperative outlets, preventing black marketing and ensuring smallholder farmers receive fertilizers at government-subsidized rates.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-top5-jul26-v5-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26-v5.json'),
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
