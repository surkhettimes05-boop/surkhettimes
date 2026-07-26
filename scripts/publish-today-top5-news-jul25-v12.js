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
    title: 'UML and Nepali Communist Party Sign Power-Sharing Agreement for Provincial Leadership',
    date: '2026-07-25',
    author: 'SurkhetTimes Political Bureau',
    facts: [
      'CPN (UML) Chairman KP Sharma Oli and Nepali Communist Party Coordinator Pushpa Kamal Dahal signed a high-level power-sharing agreement for provincial governments.',
      'Under the deal, CPN (UML) will lead state governments in Koshi, Bagmati, and Lumbini provinces.',
      'The Nepali Communist Party will head the provincial executive in Karnali and Sudurpashchim provinces, while leadership for Madhesh and Gandaki remains under consultation.'
    ],
    fullStory: 'In a major political development in Kathmandu today, CPN (UML) Chairman KP Sharma Oli and Nepali Communist Party Coordinator Pushpa Kamal Dahal (Prachanda) formally signed a power-sharing accord to realign leadership across Nepal\'s provincial governments. Under the newly established coalition agreement, CPN (UML) will assume executive leadership in Koshi, Bagmati, and Lumbini provinces, while the Nepali Communist Party will lead state governments in Karnali and Sudurpashchim. Consultations are ongoing regarding the final coalition leadership structure for Madhesh and Gandaki provinces to ensure administrative stability.'
  },
  {
    category: 'politics',
    title: 'Karnali Chief Minister Yam Lal Kandel Resigns Ahead of Planned Floor Test',
    date: '2026-07-25',
    author: 'SurkhetTimes Regional Bureau',
    facts: [
      'Karnali Province Chief Minister Yam Lal Kandel tendered his resignation today prior to a scheduled vote of confidence.',
      'The resignation followed the recent withdrawal of ministers representing the Nepali Congress from the provincial coalition government.',
      'The move paves the way for a new provincial government under the newly negotiated UML-NCP coalition agreement.'
    ],
    fullStory: 'Karnali Province Chief Minister Yam Lal Kandel officially stepped down today, tendering his resignation to the Provincial Head ahead of a scheduled floor test in Birendranagar. Chief Minister Kandel\'s decision came after ministers from the Nepali Congress resigned and withdrew confidence from the provincial administration. By resigning prior to the parliamentary vote, Kandel cleared the path for the formation of a fresh provincial cabinet under the leadership of the newly formed CPN (UML) and Nepali Communist Party alliance.'
  },
  {
    category: 'news',
    title: 'Nepal Urges India to Recognize National ID Card as Valid Travel Document',
    date: '2026-07-25',
    author: 'SurkhetTimes Foreign Desk',
    facts: [
      'Government of Nepal requested India to accept the National Identity (NID) card as an authorized travel document for Nepalese citizens visiting India.',
      'High-level bilateral discussions with the Indian Embassy in Kathmandu yielded a positive initial reception.',
      'The proposal aims to streamline border travel and verification while final bilateral formal approval is processed.'
    ],
    fullStory: 'The Ministry of Foreign Affairs has formally requested the Government of India to recognize Nepal\'s National Identity (NID) card as an officially valid travel document for Nepalese nationals traveling to India. Official diplomatic channels reported that preliminary talks held with representatives from the Indian Embassy in Kathmandu received a positive initial response. If formally ratified, recognizing the biometric NID card will facilitate easier cross-border travel, enhance security verification, and simplify administrative procedures for citizens moving between both neighboring nations.'
  },
  {
    category: 'news',
    title: 'Tragic Rolpa Landslide Claims Two Lives in Sunchhahari Rural Municipality',
    date: '2026-07-25',
    author: 'SurkhetTimes National Bureau',
    facts: [
      'Continuous rainfall triggered a massive landslide at Dhawang Lek in Rolpa district\'s Sunchhahari Rural Municipality-1.',
      'Two local women, 51-year-old Asauji Gharti Magar and 36-year-old Amara Gharti Magar, lost their lives in the disaster.',
      'A 60-year-old man sustained injuries during the landslide and is currently receiving medical treatment.'
    ],
    fullStory: 'Continuous monsoon torrential rains triggered a deadly landslide in Dhawang Lek, located within Sunchhahari Rural Municipality-1 of Rolpa district today, resulting in the tragic deaths of two local residents. Authorities identified the deceased as 51-year-old Asauji Gharti Magar and 36-year-old Amara Gharti Magar. Emergency response teams and local security personnel arrived at the scene to conduct search operations and assist a 60-year-old man who sustained injuries in the mudslide, transporting him to a regional healthcare facility for treatment.'
  },
  {
    category: 'news',
    title: 'GAVI Waives $308,000 Refund Request for Nepal and Adjusts Funds for Future Health Programs',
    date: '2026-07-25',
    author: 'SurkhetTimes Health & Policy Desk',
    facts: [
      'The Global Alliance for Vaccines and Immunization (GAVI) agreed not to seek a refund of $308,271 from the Nepalese government.',
      'The waived sum will instead be adjusted against future health and immunization cash assistance under the upcoming GAVI 6.0 program.',
      'Successful diplomatic and healthcare negotiations led by the Ministry of Health enabled the favorable financial resolution.'
    ],
    fullStory: 'Following effective diplomatic and administrative engagements led by the Ministry of Health and Population, the Global Alliance for Vaccines and Immunization (GAVI) has agreed to waive its previous demand for a $308,271 cash refund from Nepal. Rather than requiring direct financial reimbursement, GAVI confirmed that the amount will be offset against future fiscal disbursements allocated under the GAVI 6.0 health assistance framework. Health ministry officials welcomed the agreement, highlighting that preserved resources will directly support ongoing national vaccination drives and maternal healthcare initiatives.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v12)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v12-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v12.json'),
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
