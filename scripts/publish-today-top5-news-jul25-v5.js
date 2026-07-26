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
    title: 'Nepal Achieves Record Rs 29.32 Billion Electricity Export Revenue in FY 2025/26',
    date: '2026-07-25',
    author: 'SurkhetTimes Energy & Economy Desk',
    facts: [
      'Nepal generated a landmark Rs 29.32 billion in revenue from exporting surplus power to India and Bangladesh in FY 2025/26.',
      'Power export earnings surged by 67.96% compared to the revenue collected during the preceding fiscal year.',
      'Nepal Electricity Authority attributed the growth to increased hydel output and expanded cross-border grid links.'
    ],
    fullStory: 'Nepal has achieved a historic financial milestone in its power sector, generating Rs 29.32 billion from surplus electricity exports to neighboring India and Bangladesh throughout the 2025/26 fiscal year. According to official data released by the Nepal Electricity Authority (NEA), export revenue surged by 67.96% compared to the previous fiscal year, driven by enhanced seasonal generation capacity and optimal utilization of cross-border transmission corridors. NEA officials highlighted that the successful commercial flow of electricity to Bangladesh via the Indian power grid further bolstered total earnings, cementing Nepal\'s emerging position as a key regional energy exporter in South Asia.'
  },
  {
    category: 'news',
    title: 'Supreme Court PIL Challenges State Funding for Lawmakers Personal Secretaries',
    date: '2026-07-25',
    author: 'SurkhetTimes Legal Affairs Desk',
    facts: [
      'A public interest litigation (PIL) writ petition was filed at the Supreme Court challenging personal secretarial allowances for parliamentarians.',
      'Petitioners argue that allocating state funds for personal secretarial staff without explicit statutory authorization is unconstitutional.',
      'The Supreme Court is set to conduct preliminary hearings on whether to issue a show-cause order to the executive cabinet.'
    ],
    fullStory: 'A public interest litigation (PIL) writ petition has been formally registered at the Supreme Court of Nepal, challenging the federal government\'s recent decision to allocate state funds for personal secretarial staff for members of parliament. The petitioners contend that providing state-funded personal secretaries to MPs lacks clear legislative framework and imposes an unconstitutional financial burden on the public treasury. Legal experts and civil society representatives behind the filing argue that state resources should be subject to strict statutory oversight, urging the apex court to stay the executive directive pending a full constitutional bench hearing.'
  },
  {
    category: 'news',
    title: 'Roads Department Surveys Alternative Trishuli Corridor Route Parallel to Narayanghat–Muglin Highway',
    date: '2026-07-25',
    author: 'SurkhetTimes Infrastructure Bureau',
    facts: [
      'The Department of Roads initiated detailed feasibility surveys for an alternative highway route along the Trishuli River corridor.',
      'The proposed bypass aims to mitigate frequent vehicular blockades caused by monsoon landslides on Narayanghat–Muglin highway.',
      'Technical survey teams are evaluating alignment options to ensure reliable year-round freight and passenger transit.'
    ],
    fullStory: 'In response to recurrent monsoon landslide disruptions along Nepal\'s vital commercial trunk route, the Department of Roads has commenced engineering and alignment surveys for an alternative bypass along the Trishuli River bank. The proposed corridor is designed to run parallel to the highly vulnerable Narayanghat–Muglin highway stretch, which experiences frequent slope failures during heavy monsoon downpours. Department officials stated that establishing a dual-corridor transit system along the Trishuli river valley will safeguard supply chains, prevent catastrophic traffic jams, and enhance overall road safety for passenger transport connecting the capital city to southern trade hubs.'
  },
  {
    category: 'business',
    title: 'Nepals Annual Trade Deficit Expands 16.63 Percent to Reach Rs 1.781 Trillion',
    date: '2026-07-25',
    author: 'SurkhetTimes Macroeconomic Bureau',
    facts: [
      'Nepal\'s total trade deficit widened by 16.63% during the 2025/26 fiscal year, topping Rs 1.781 trillion.',
      'Heavy imports of refined petroleum, industrial machinery, and consumer electronics significantly outpaced national exports.',
      'Financial analysts urge policy adjustments to bolster domestic production and enhance export competitiveness.'
    ],
    fullStory: 'Nepal\'s merchandise trade balance deteriorated further in the 2025/26 fiscal year as the national trade deficit expanded by 16.63% to reach Rs 1.781 trillion. Official customs statistics indicate that despite gains in power exports, heavy expenditures on imported petroleum products, machinery, hardware, and consumer goods continued to dominate the nation\'s import bill. Economists and commerce policy experts have advised the Ministry of Finance and the central bank to implement targeted measures for import substitution, enhance value-addition in domestic manufacturing, and expand market access for agricultural and industrial export products.'
  },
  {
    category: 'news',
    title: 'Nagdhunga Tunnel Fun Run Celebrates Milestone Opening Ahead of July 27 Commissioning',
    date: '2026-07-25',
    author: 'SurkhetTimes Metro & Events Desk',
    facts: [
      'Organizers held the Nagdhunga Tunnel Fun Run event celebrating the upcoming grand inauguration of the tunnel project.',
      'The landmark 2.68 km tunnel is scheduled for official commercial commissioning and inauguration on July 27.',
      'The tunnel will drastically reduce travel time and bypass severe traffic congestion at Nagdhunga mountain pass.'
    ],
    fullStory: 'Anticipation reached a high point in the Kathmandu Valley as hundreds of participants gathered for the Nagdhunga Tunnel Fun Run, celebrating the upcoming official opening of Nepal\'s first major road tunnel. The 2.68-kilometer Nagdhunga-Sisnekhola tunnel project, built to transform the primary western entry point into Kathmandu, is scheduled for grand inauguration on July 27. Transport officials highlighted that the operationalization of the tunnel will bypass steep mountain bends, reduce vehicular travel time by over 45 minutes, cut fuel consumption, and eliminate chronic bottlenecks that have plagued the Nagdhunga highway for decades.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v5)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v5-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v5.json'),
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
