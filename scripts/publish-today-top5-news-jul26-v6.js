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
    title: 'CPN-UML Leaders Jagannath Thapaliya and Kiran Thapa Compete for Bagmati Chief Minister Nominee',
    date: '2026-07-26',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'Senior CPN-UML leaders Jagannath Thapaliya and Kiran Thapa presented competing claims for the parliamentary party leadership and Chief Minister nomination in Bagmati Province.',
      'The leadership contest intensified following political reshuffling and new coalition agreements between CPN-UML and provincial partner parties.',
      'Concurrently, Karnali Province initiated formal assembly proceedings to form a new cabinet following the resignation of Chief Minister Yam Lal Kandel.',
      'CPN-UML central standing committee members instructed provincial lawmakers to maintain party unity and complete executive transitions smoothly.'
    ],
    fullStory: 'Internal competition within the CPN-UML Bagmati Province parliamentary party reached a decisive stage on Sunday as provincial leaders Jagannath Thapaliya and Kiran Thapa presented competing bids to head the provincial executive. The leadership contest follows regional political realignments aimed at securing a robust legislative majority in Bagmati Province. Concurrently in Karnali Province, provincial assembly officials initiated candidate nomination procedures to form a new provincial cabinet following the formal resignation of Chief Minister Yam Lal Kandel. CPN-UML central standing committee members urged provincial lawmakers to avoid factional disputes and expedite government formation to preserve administrative stability.'
  },
  {
    category: 'business',
    title: 'Finance Minister Swarnim Wagle Appeals to Non-Resident Nepalis to Invest in National Infrastructure Bonds',
    date: '2026-07-26',
    author: 'SurkhetTimes Business Desk',
    facts: [
      'Finance Minister Swarnim Wagle called on Non-Resident Nepalis (NRNs) globally to direct investment into Nepal\'s energy, digital, and transport infrastructure sectors.',
      'The government introduced revised tax incentives, streamlined NRN bond mechanisms, and alternative financing frameworks to attract diaspora capital.',
      'Ministry data revealed a 16.2% increase in total imports over the past fiscal year, while customs revenues grew by 6.5%, prompting targeted tariff reforms.',
      'Parallel legislative steps are underway to establish a specialized Infrastructure Tribunal to resolve commercial construction disputes without legal delays.'
    ],
    fullStory: 'Addressing a high-level economic roundtable on Sunday, Finance Minister Swarnim Wagle called upon Non-Resident Nepalis (NRNs) across the diaspora to leverage newly introduced investment instruments, including specialized NRN bonds and venture funds. Minister Wagle outlined key structural reforms aimed at modernizing tax administration and reducing administrative bottlenecks for foreign capital influx into hydro, transportation, and digital technology projects. Highlighting recent trade statistics—which registered a 16.2 percent expansion in import volume alongside a 6.5 percent growth in customs receipts—the Finance Minister stressed the urgency of boosting domestic capital formation. Additionally, the government announced plans to table an Infrastructure Tribunal Bill to accelerate legal dispute resolution in national mega-projects.'
  },
  {
    category: 'news',
    title: 'Home Minister Sudan Gurung Inspects Rasuwagadhi Border and Oversees Trishuli River Rescue Operation',
    date: '2026-07-26',
    author: 'SurkhetTimes National Bureau',
    facts: [
      'Home Minister Sudan Gurung conducted an onsite inspection of the Rasuwagadhi border point to strengthen anti-smuggling protocols and customs enforcement.',
      'During his return transit along the Pasang Lhamu Highway, the Home Minister joined emergency personnel coordinating search efforts following a vehicle plunge into the Trishuli River.',
      'Police and Armed Police Force rescue teams deployed high-altitude diving units to locate missing 22-year-old driver Sabin Tamang.',
      'Ministry officials confirmed enhanced security measures along northern border corridors to curb illegal trade while expediting legitimate cargo processing.'
    ],
    fullStory: 'Home Minister Sudan Gurung visited the strategic Rasuwagadhi border point on Sunday to inspect customs security mechanisms, border monitoring units, and anti-smuggling checkpoints. During his return trip along the Pasang Lhamu Highway, Minister Gurung personally monitored emergency search and rescue operations following a serious vehicular accident where a container truck veered off the road into the fast-flowing Trishuli River. Security personnel, supported by Nepal Police and Armed Police Force diving teams, have been conducting intensive search operations to retrieve 22-year-old driver Sabin Tamang. Addressing local administrators, the Home Minister pledged immediate government support for disaster management infrastructure and emphasized strict compliance with customs laws at border trade hubs.'
  },
  {
    category: 'sports',
    title: 'Cricket Association of Nepal Confirms India A Tour as National Team Prepares for ICC CWC League 2',
    date: '2026-07-26',
    author: 'SurkhetTimes Sports Desk',
    facts: [
      'The Cricket Association of Nepal (CAN) officially announced that India \'A\' will play a three-match T20 series at the TU International Cricket Ground in Kirtipur this December.',
      'Nepal\'s national squad is currently competing in the ICC Cricket World Cup League 2 tri-series in the Netherlands.',
      'Meanwhile, Nepal was drawn into Group A alongside Afghanistan and Japan for the upcoming 2026 Asian Games men\'s cricket tournament.',
      'Asian Football Confederation (AFC) set deadlines regarding ANFA\'s international suspension status ahead of upcoming continental qualifiers.'
    ],
    fullStory: 'The Cricket Association of Nepal (CAN) confirmed on Sunday that the India \'A\' cricket team will tour Nepal in December 2026 for a three-match T20 international series at the Tribhuvan University Cricket Ground in Kirtipur. Matches are scheduled for December 9, 11, and 13, marking a major milestone for domestic international fixtures. Simultaneously, Nepal\'s national senior squad is battling in the ICC Cricket World Cup League 2 tri-series in the Netherlands, aiming to bounce back after tough opening matches against Namibia and the host country. In other global developments, Nepal was drawn in Group A with Afghanistan and Japan for the 2026 Asian Games men\'s cricket competition, setting up high-profile group stage encounters.'
  },
  {
    category: 'agriculture',
    title: 'Heavy Monsoon Rainfall Disrupts BP Highway as Ministry Accelerates Subsidized Fertilizer Distribution',
    date: '2026-07-26',
    author: 'SurkhetTimes Agriculture Desk',
    facts: [
      'Heavy monsoon downpours triggered landslides along the BP Highway and Kanti Highway, forcing authorities to impose night-time traffic restrictions for public safety.',
      'The Ministry of Agriculture and Livestock Development dispatched emergency supplies of Urea and DAP fertilizers to priority farming districts.',
      'Agricultural Inputs Company Limited (AICL) mobilized local distribution cooperatives to ensure fair distribution during peak paddy cultivation.',
      'Monitoring teams were deployed across provincial agricultural hubs to prevent artificial price hikes and unauthorized fertilizer stockpiling.'
    ],
    fullStory: 'Persistent monsoon rainfall across central and eastern regions triggered mudslides along key highway corridors on Sunday, prompting traffic authorities to enforce night-time vehicle bans on the BP Highway and Kanti Highway to prevent landslide accidents. Despite transportation challenges, the Ministry of Agriculture and Livestock Development assured farming communities that essential agricultural inputs are reaching local cooperatives on schedule. Agricultural Inputs Company Limited (AICL) has dispatched subsidized Urea and DAP fertilizer shipments to major rice-growing belts, where seasonal paddy planting is nearing completion. Regional inspection teams have been activated to audit cooperative registries and prevent merchant hoarding, safeguarding smallholder farmers during critical monsoon planting weeks.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 26, 2026)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-top5-jul26-v6-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul26-v6.json'),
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
