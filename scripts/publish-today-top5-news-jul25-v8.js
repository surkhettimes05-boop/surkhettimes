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
    title: 'Dr. Govinda KC Hospitalized in ICU as 24th Hunger Strike Health Deteriorates in Dhangadhi',
    date: '2026-07-25',
    author: 'SurkhetTimes Health Bureau',
    facts: [
      'Medical activist Dr. Govinda KC was admitted to the Intensive Care Unit (ICU) of Seti Provincial Hospital in Dhangadhi after his blood sugar plummeted to 50 mg/dL.',
      'Dr. KC began his 24th indefinite hunger strike on July 23 at Krishna Mandir Dharmashala, presenting a 5-point demand for medical education reforms.',
      'The protest opposes the appointment of a retired military officer to the Medical Education Commission and has faced local friction regarding the operationalization of Geta Health Sciences University.'
    ],
    fullStory: 'Senior orthopaedic surgeon and medical reform campaigner Dr. Govinda KC was admitted to the Intensive Care Unit (ICU) at Seti Provincial Hospital in Dhangadhi on Saturday after his health severely deteriorated during the third day of his 24th indefinite hunger strike. Medical personnel monitoring his condition reported critical drops in blood sugar levels down to 50 mg/dL, alongside severe muscle cramping and low blood pressure. Dr. KC initiated his fast on Thursday demanding transparent appointments in medical regulatory bodies, opposing the recent designation of a retired military official to the Medical Education Commission, and urging systemic reforms across provincial health education institutions.'
  },
  {
    category: 'politics',
    title: 'Prachanda Urges Reunification of Nepalese Communist Forces at Nar Bahadur Karmacharya Memorial',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'NCP coordinator Pushpa Kamal Dahal "Prachanda" addressed a program in Kathmandu commemorating the 13th memorial day of founding communist leader Nar Bahadur Karmacharya.',
      'Prachanda called for structural unity among leftist and progressive parties to defend national sovereignty and counter authoritarian tendencies.',
      'The leader emphasized that true revolutionary commitment requires lifelong adherence to ideological principles rather than temporary political compromises.'
    ],
    fullStory: 'Speaking at a commemorative ceremony in Kathmandu on Saturday marking the 13th memorial day of Nar Bahadur Karmacharya, a founding leader of the Communist Party of Nepal, NCP coordinator Pushpa Kamal Dahal "Prachanda" issued a strong call for the reunification of communist forces across the country. Addressing political cadres and representatives from various progressive factions, Prachanda stressed that consolidating leftist unity is imperative to safeguard national independence, protect democratic gains, and address current economic challenges. He urged party leaders to transcend internal factionalism and draw inspiration from the selfless dedication of pioneer leaders like Karmacharya and Pushpa Lal Shrestha.'
  },
  {
    category: 'politics',
    title: 'Parliamentary Committee Directs Government to Modernize Border Security along Nepal-India Border',
    date: '2026-07-25',
    author: 'SurkhetTimes National Desk',
    facts: [
      'The National Assembly\'s Federalism Enablement and National Concerns Committee directed the Ministry of Home Affairs to upgrade border infrastructure.',
      'Home Minister Sudan Gurung informed the committee of plans to deploy digital surveillance technology and enhance border post management.',
      'The committee highlighted the need to curb cross-border crime, illegal trade, and security vulnerabilities along the open southern border.'
    ],
    fullStory: 'The Federalism Enablement and National Concerns Committee under the National Assembly has instructed the Nepalese government to immediately modernize border security infrastructure along the open southern border with India. During a committee meeting in Kathmandu on Saturday, Home Minister Sudan Gurung briefed lawmakers on ongoing security assessments and plans to introduce digital monitoring systems, smart checkposts, and increased armed security personnel deployment. Committee members emphasized that upgrading border security technology is essential for combating cross-border crime, preventing revenue leakage from illegal smuggling, and ensuring effective regulation of international movement.'
  },
  {
    category: 'business',
    title: 'NEPSE Surges by 57 Points as Market Capitalization Expands by Rs 100 Billion',
    date: '2026-07-25',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'The Nepal Stock Exchange (NEPSE) index rallied strongly, registering a 57-point gain across major trading sub-indices.',
      'Total market capitalization increased by over Rs 100 billion, driven by heavy trading volume in commercial banks and hydropower shares.',
      'Financial analysts attribute the bullish momentum to improved liquidity in the banking system and favorable monetary policy expectations.'
    ],
    fullStory: 'Equity markets in Nepal witnessed strong buying enthusiasm as the Nepal Stock Exchange (NEPSE) index climbed 57 points, boosting total market capitalization by approximately Rs 100 billion. The market rally was led by robust turnover in hydropower, commercial banking, and insurance sectors, reflecting renewed investor confidence following encouraging liquidity indicators in the banking sector. Financial experts noted that favorable policy signals from Nepal Rastra Bank and sustained institutional buying have created a positive trajectory for domestic capital markets heading into the new financial quarter.'
  },
  {
    category: 'news',
    title: 'Department of Hydrology Issues Monsoon Alert for Heavy Rains Across Bagmati and Karnali Provinces',
    date: '2026-07-25',
    author: 'SurkhetTimes Weather & Environment Bureau',
    facts: [
      'The Meteorological Forecasting Division issued an active monsoon bulletin predicting heavy to very heavy rainfall across multiple provinces.',
      'Bagmati, Gandaki, Lumbini, and Karnali provinces face heightened risks of flash floods, landslides, and transport disruptions.',
      'National Disaster Risk Reduction and Management Authority (NDRRMA) advised riverbank residents and mountain travelers to exercise high caution.'
    ],
    fullStory: 'Nepal\'s Meteorological Forecasting Division has issued a widespread weather warning alerting citizens to active monsoon conditions expecting heavy to very heavy rainfall across Bagmati, Gandaki, Lumbini, and Karnali provinces over the weekend. Hydro-meteorological experts warned of elevated risks regarding flash floods in urban corridors and river basin settlements, as well as landslips along key highway corridors in hilly districts. The National Disaster Risk Reduction and Management Authority (NDRRMA) has urged local disaster management committees and security forces to remain on high alert and advised travelers to avoid night travel in landslide-prone terrain.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v8)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v8-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v8.json'),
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
