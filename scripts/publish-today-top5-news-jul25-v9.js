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
    title: 'Government Decides to Procure National ID Biometric System (ABIS) via G2G Deal with French IN Group',
    date: '2026-07-25',
    author: 'SurkhetTimes National Desk',
    facts: [
      'The Nepalese government finalized a decision to procure the Automated Biometric Identification System (ABIS) for the National Identity Card program through a direct government-to-government (G2G) deal with French state-owned firm IN Group.',
      'The agreement encompasses biometric records for up to 10 million citizens, starting with an initial deployment phase of 1.5 million licenses.',
      'Government representatives stated the G2G approach aims to ensure enhanced data security and technical standard compliance for national identity management.'
    ],
    fullStory: 'In a major step toward standardizing national identity infrastructure, the Ministry of Home Affairs and the Department of National ID and Civil Registration have finalized a government-to-government (G2G) deal to acquire the Automated Biometric Identification System (ABIS). Under the arrangement, French state-owned technology manufacturer IN Group will supply system software and support for 10 million biometric records, with an immediate operational rollout of 1.5 million user licenses. Officials noted that the direct G2G procurement model was selected to ensure state-level data security guarantees, streamline verification across government services, and accelerate the distribution of national identity cards nationwide.'
  },
  {
    category: 'politics',
    title: 'Speaker Dol Prasad Aryal Stresses Urgency of Passing Intangible Cultural Property Protection Bill',
    date: '2026-07-25',
    author: 'SurkhetTimes Parliamentary Desk',
    facts: [
      'Speaking at the 44th Chinnalata Song Award Distribution Ceremony, Speaker Dol Prasad Aryal highlighted key legislative goals of the Intangible Cultural Property (Protection) Bill, 2024.',
      'The bill, currently undergoing clause-by-clause scrutiny in the International Relations and Tourism Committee, introduces penalties for heritage infringement.',
      'The legislation aims to preserve traditional knowledge, indigenous arts, folklore, and local cultural practices across Nepal.'
    ],
    fullStory: 'Speaker of the House of Representatives Dol Prasad Aryal emphasized the critical need for a comprehensive legal framework to preserve Nepal\'s rich heritage while addressing the 44th Chinnalata Song Award Distribution Ceremony in Kathmandu. Highlighting the Intangible Cultural Property (Protection) Bill, 2024, currently under active review by the parliamentary International Relations and Tourism Committee, Speaker Aryal noted that the law will safeguard indigenous traditions, musical heritage, and community knowledge. The proposed legislation includes stringent penalty provisions for unauthorized exploitation or destruction of intangible cultural assets, ensuring long-term conservation for future generations.'
  },
  {
    category: 'news',
    title: 'Federation of Nepali Journalists Stages Maitighar Demonstration Demanding Press Freedom Protections',
    date: '2026-07-25',
    author: 'SurkhetTimes Media Desk',
    facts: [
      'The Federation of Nepali Journalists (FNJ) organized a protest rally at Maitighar Mandala in Kathmandu demanding legal protections for media personnel.',
      'Demonstrators called for immediate action against physical threats, cyber-harassment, and restrictive administrative measures targeted at reporters.',
      'FNJ leadership submitted a memorandum calling on the government to safeguard constitutional press freedoms and enact journalist safety legislation.'
    ],
    fullStory: 'Journalists, media advocates, and human rights activists gathered at Maitighar Mandala in Kathmandu under the banner of the Federation of Nepali Journalists (FNJ) to protest escalating challenges to press freedom. Demonstrators raised slogans calling for an end to administrative harassment, physical intimidations, and digital threats directed at working journalists across the country. FNJ office bearers emphasized that an independent press is essential for democratic accountability, urging parliament and the home ministry to pass dedicated journalist protection laws and withdraw controversial media directives.'
  },
  {
    category: 'business',
    title: 'Problematic Cooperatives Management Committee Begins Asset Liquidation to Refund Depositors',
    date: '2026-07-25',
    author: 'SurkhetTimes Business Bureau',
    facts: [
      'The Problematic Cooperatives Management Committee initiated asset valuation and liquidation processes for troubled savings cooperatives.',
      'The initiative aims to return trapped savings to small depositors in accordance with the Cooperative Act and Supreme Court directives.',
      'Financial authorities are coordinating with law enforcement to freeze collateral and auction real estate assets tied to defaulting cooperative promoters.'
    ],
    fullStory: 'In a significant relief to thousands of small depositors across Nepal, the high-level Problematic Cooperatives Management Committee has begun executing asset liquidation plans to return trapped funds. Following mandates under the Cooperative Act and binding directives from the Supreme Court, the committee, led by financial and legal experts, is currently conducting detailed audits of frozen real estate assets and promoter collateral. Officials confirmed that small-scale savers with deposits under Rs 500,000 will be prioritized in the first phase of payout distributions as seized properties are auctioned.'
  },
  {
    category: 'news',
    title: 'Meteorological Division Issues Fresh Monsoon Warnings for Heavy Rains Across Karnali and Bagmati',
    date: '2026-07-25',
    author: 'SurkhetTimes Weather & Environment Bureau',
    facts: [
      'The Meteorological Forecasting Division warned of active monsoon trough movement bringing heavy to very heavy rains across Bagmati, Gandaki, Lumbini, and Karnali provinces.',
      'Heavy rainfall is expected to trigger elevated flood levels in major river basins and landslips along hilly highway networks.',
      'NDRRMA issued safety travel advisories, urging local disaster response units and security personnel in high-risk zones to remain on standby.'
    ],
    fullStory: 'Nepal\'s Meteorological Forecasting Division has updated its weather warning, alerting citizens that active monsoon conditions will continue to bring moderate to heavy rainfall across Bagmati, Gandaki, Lumbini, and Karnali provinces over the weekend. Hydrologists warned of sudden water level rises in major river systems including the Karnali and Narayani, alongside increased risks of landslides along key mountain highway corridors. The National Disaster Risk Reduction and Management Authority (NDRRMA) has asked district disaster management committees, local administration units, and security forces to maintain full operational readiness and urged residents in low-lying riverbanks to stay vigilant.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 25, 2026 - v9)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul25-v9-${i + 1}-${timestamp}`);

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
      path.join(__dirname, 'last-published-jul25-v9.json'),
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
