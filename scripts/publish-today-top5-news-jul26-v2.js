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
    title: 'Nepali Congress Ends Provincial Alliance as CPN-UML and NCP Finalize New Power-Sharing Pact',
    date: '2026-07-26',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'Nepali Congress officially ended its provincial governing alliance with CPN-UML across all seven provinces.',
      'CPN-UML and the Nepali Communist Party (NCP) reached a new executive power-sharing arrangement.',
      'CPN-UML will lead provincial governments in Koshi, Bagmati, and Lumbini, while NCP will head governments in Karnali and Sudurpaschim.'
    ],
    fullStory: 'High-level political realignments reshaped Nepal\'s provincial governance landscape today as the Nepali Congress formally dissolved its governing alliance with CPN-UML across all seven provincial assemblies. Moving quickly to avert cabinet crises, CPN-UML leadership finalized a new power-sharing pact with the Nepali Communist Party (NCP). Under the agreed formula, CPN-UML will take executive leadership in Koshi, Bagmati, and Lumbini provinces, while the NCP will lead provincial cabinets in Karnali and Sudurpaschim. In Bagmati Province, internal competition for the Chief Minister post has intensified between CPN-UML parliamentary party leader Jagannath Thapaliya and Kiran Thapa.'
  },
  {
    category: 'business',
    title: 'Government Invites Rs 510 Million Bids for Kathmandu Ring Road Expansion Project',
    date: '2026-07-26',
    author: 'SurkhetTimes Infrastructure Desk',
    facts: [
      'The Ministry of Physical Infrastructure opened public bidding for widening a key 1-km stretch of Kathmandu Ring Road.',
      'The project is budgeted at Rs 510 million to upgrade the corridor from Chappal Karkhana to Dhobikhola bridge into an eight-lane highway.',
      'Civil construction is scheduled to commence prior to the upcoming Dashain festival season to relieve urban traffic bottlenecks.'
    ],
    fullStory: 'The Department of Roads under the Ministry of Physical Infrastructure and Transport officially issued public tender bids valued at Rs 510 million to widen a strategic one-kilometre section of the Kathmandu Ring Road. The expansion project targets the bottleneck stretch between Chappal Karkhana and the Dhobikhola bridge, transforming it into a high-capacity eight-lane urban corridor. Infrastructure officials confirmed that contract awards and preliminary ground construction are planned to begin ahead of the Dashain festival season, addressing chronic traffic congestion and enhancing urban transit safety in the capital valley.'
  },
  {
    category: 'news',
    title: 'Over 16,400 MW Hydropower Projects Face Stagnation Over Delayed Power Purchase Agreements',
    date: '2026-07-26',
    author: 'SurkhetTimes Energy Desk',
    facts: [
      '281 private and public sector hydropower projects totaling 16,400 MW capacity await Power Purchase Agreements (PPAs) with Nepal Electricity Authority.',
      'Delays are driven by low domestic industrial energy demand, limited transmission corridor capacity, and export constraints.',
      'Independent Power Producers\' Association Nepal (IPPAN) urged government intervention to prevent investor flight and project insolvency.'
    ],
    fullStory: 'Nepal\'s clean energy sector faces growing operational uncertainty as over 281 private and public hydropower projects, with a combined generation potential exceeding 16,400 megawatts, remain halted awaiting Power Purchase Agreements (PPAs) from the Nepal Electricity Authority (NEA). Energy industry representatives attribute the prolonged delay to lagging domestic off-take capacity, slow cross-border transmission corridor construction, and procedural bottlenecks in securing long-term export quotas with neighboring markets. The Independent Power Producers\' Association Nepal (IPPAN) called on the Ministry of Energy to establish a clear PPA roadmap to protect domestic investments and maintain momentum towards national renewable energy targets.'
  },
  {
    category: 'news',
    title: 'Government Proposes Civil Service Restructuring to Cut Over 600 Positions and 10 Secretarial Posts',
    date: '2026-07-26',
    author: 'SurkhetTimes National Bureau',
    facts: [
      'The Ministry of Federal Affairs and General Administration unveiled an administrative restructuring plan cutting over 600 federal posts.',
      'The proposal includes eliminating 10 secretary-level senior bureaucratic positions to streamline decision-making.',
      'The initiative aims to reduce fiscal overhead and empower local and provincial governance structures under federalism.'
    ],
    fullStory: 'The Ministry of Federal Affairs and General Administration released a comprehensive administrative reform proposal aiming to right-size federal bureaucracy by eliminating more than 600 civil service positions, including 10 senior secretary-level posts. The structural reform initiative is designed to decrease administrative overhead costs, eliminate overlapping departmental mandates, and redeploy civil service personnel toward provincial and local municipal administration. While federal finance officials commended the fiscal efficiency measure, civil service employee unions have expressed reservations, requesting transparent consensus-building before finalized legislation is tabled in Parliament.'
  },
  {
    category: 'sports',
    title: 'Nepal Cricket Team Faces Qualification Challenge in ICC World Cup League 2 Following Batting Struggles',
    date: '2026-07-26',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'Nepal national cricket team suffered consecutive top-order batting failures in the ongoing ICC Cricket World Cup League 2 series.',
      'The national squad was bowled out for 157 runs in recent fixtures against Namibia and the Netherlands.',
      'Head coach and team management announced specialized batting technical camps ahead of the next round of ODI matches.'
    ],
    fullStory: 'Nepal\'s national cricket team faces pressing challenges in its ICC Cricket World Cup League 2 qualification campaign following consecutive top-order batting collapses against competitive opposition. In recent ODI encounters against Namibia and the Netherlands, Nepal was restricted to matching team totals of 157 runs, highlighting ongoing vulnerabilities against disciplined pace bowling. Team head coach and Cricket Association of Nepal (CAN) officials announced immediate technical adjustments and dedicated middle-order training camps prior to upcoming fixtures, emphasizing the imperative to secure vital match points to maintain positioning in the league standings.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026 - Batch 2)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-top5-jul26-v2-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26-v2.json'),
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
