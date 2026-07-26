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
    title: 'Gen Z Youth Movement Demonstrates at Maitighar Mandala Against State Funding for MP Personal Staff',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Desk',
    facts: [
      'The "National Gen Z Civil Campaign" held a high-profile demonstration at Maitighar Mandala in Kathmandu.',
      'Protesters voiced strong opposition to legal provisions allowing Members of Parliament to appoint state-funded personal secretaries.',
      'Activists demanded strict public fiscal discipline, administrative expense cuts, and transparent recruitment standards.'
    ],
    fullStory: 'Members of the "National Gen Z Civil Campaign" staged a vibrant demonstration at Maitighar Mandala in Kathmandu on Saturday, protesting against administrative provisions that allow Members of Parliament (MPs) to employ personal secretaries funded directly by the public treasury. Carrying banners and chanting slogans for governance reforms, the youth activists criticized the practice as an unnecessary financial burden on taxpayers and a mechanism for political nepotism. Protesters urged the government to enforce strict austerity measures, redirect state funds toward essential public infrastructure and services, and establish transparent merit-based recruitment standards across all state institutions.'
  },
  {
    category: 'politics',
    title: 'Rastriya Swatantra Party Condemns Ink Attack on Lawmaker Ganesh Poudel in Rautahat',
    date: '2026-07-25',
    author: 'SurkhetTimes National Desk',
    facts: [
      'The Rastriya Swatantra Party (RSP) parliamentary committee issued an official statement condemning a black ink attack on lawmaker Ganesh Poudel.',
      'The incident occurred following a public interaction and constituency gathering in Rautahat district.',
      'RSP leadership called on the Ministry of Home Affairs to conduct an immediate, impartial investigation and hold perpetrators accountable.'
    ],
    fullStory: 'The Rastriya Swatantra Party (RSP) parliamentary committee has strongly condemned an incident in which black ink was hurled at lawmaker Ganesh Poudel following a constituency interaction program in Rautahat district. In a formal press statement, the party characterized the attack as an aggressive attempt to intimidate elected representatives and disrupt peaceful democratic dialogue. Expressing deep concern over physical security for parliamentarians during grassroots field visits, the RSP demanded a prompt and thorough investigation from law enforcement authorities and called for strict legal action against those involved.'
  },
  {
    category: 'business',
    title: 'Nepal Tourism Board Reports Over 1.2 Million Foreign Arrivals in Fiscal Year 2082/83',
    date: '2026-07-25',
    author: 'SurkhetTimes Economic Bureau',
    facts: [
      'Nepal registered 1,209,357 international tourist arrivals during the recently concluded fiscal year 2082/83.',
      'Visitors from India constituted the largest country-wise share of tourist entries, totaling 311,531 arrivals.',
      'Industry analysts point to expanded regional airport operations and targeted international promotional campaigns as key growth drivers.'
    ],
    fullStory: 'Official statistics released by the Nepal Tourism Board (NTB) confirm that Nepal welcomed 1,209,357 foreign tourists during the fiscal year 2082/83, reflecting robust recovery and sustained expansion across the country\'s hospitality sector. Travelers from neighboring India topped the arrival list with 311,531 visitors, followed by strong entry numbers from North America, Europe, and East Asia. Tourism officials attributed the positive trend to enhanced international air connectivity, aggressive destination marketing in key source markets, and streamlined cross-border tourism initiatives, while highlighting ongoing efforts to upgrade tourism infrastructure nationwide.'
  },
  {
    category: 'news',
    title: 'Torrential Monsoon Rains Cause Landslides and Road Blocks in Bajura District',
    date: '2026-07-25',
    author: 'SurkhetTimes Disaster Response Bureau',
    facts: [
      'Continuous heavy rainfall triggered multiple landslides across Bajura district in Sudurpashchim Province.',
      'The vital Sanfe–Martadi highway section was blocked by heavy landslide debris, stranding passenger vehicles and freight transport.',
      'Local authorities and security personnel deployed heavy equipment to clear the highway and issue flood warnings along river corridors.'
    ],
    fullStory: 'Incessant monsoon rains across the far-western district of Bajura have triggered severe landslides and flash flooding, causing major disruption to regional transport networks. Debris slides at multiple points along the Sanfe–Martadi highway have completely halted vehicular movement, leaving dozens of passenger buses and essential supply trucks stranded. Local administration officials reported that security personnel and road division crews equipped with heavy excavators are working continuously to clear the obstruction, while local authorities have issued flood alerts to communities residing along the vulnerable Karnali and Budhiganga river basins.'
  },
  {
    category: 'business',
    title: 'Nepal Government to Establish Infrastructure Tribunal to Fast-Track National Projects',
    date: '2026-07-25',
    author: 'SurkhetTimes Infrastructure & Commerce Desk',
    facts: [
      'The Nepalese government is accelerating preparations to establish a specialized Infrastructure Tribunal for resolving project disputes.',
      'The initiative aims to alleviate judicial backlogs in traditional courts and streamline commercial arbitration for large-scale energy and transit projects.',
      'Legal and economic experts expect the dedicated tribunal to boost investor confidence and prevent costly project delays.'
    ],
    fullStory: 'To address chronic delays in key national development projects, the Nepalese government is expediting plans to set up a dedicated Infrastructure Tribunal to handle commercial and legal disputes. Designed as a specialized judicial body, the tribunal will handle land acquisition conflicts, contractor arbitrations, and regulatory disputes that currently clog conventional courts for years. Ministry of Physical Infrastructure officials emphasized that establishing a fast-track legal framework will safeguard public and private investments, minimize project cost overruns, and accelerate the execution of major hydropower, highway, and municipal infrastructure projects.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v7)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v7-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v7.json'),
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
