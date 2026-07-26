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
    title: 'Chief Justice Dr. Manoj Kumar Sharma Begins 5-Day Bilateral Visit to India for High-Level Judicial Exchange',
    date: '2026-07-24',
    author: 'SurkhetTimes Judiciary & Diplomatic Desk',
    facts: [
      'Chief Justice Dr. Manoj Kumar Sharma departed Kathmandu on July 23 for a 5-day official visit to India at the invitation of CJI Surya Kant.',
      'CJ Sharma participated in a high-level conference marking the 60th anniversary of UNCITRAL at the Supreme Court of India in New Delhi on July 24.',
      'The delegation includes spouse Uma Sharma and Co-Registrar Amit Upreti, with bilateral meetings and judicial observations scheduled through July 27.'
    ],
    fullStory: 'In a significant diplomatic and judicial engagement, Nepal\'s Chief Justice, Dr. Manoj Kumar Sharma, initiated a five-day official visit to India on July 24, 2026. Arriving in New Delhi following an invitation from Chief Justice of India Surya Kant, CJ Sharma is engaging in bilateral discussions focused on strengthening judicial cooperation, capacity building, and digital legal infrastructure exchange between the neighboring supreme courts. On Friday, July 24, Chief Justice Sharma attended a high-level international judicial conference hosted at the administrative complex of the Supreme Court of India to mark the 60th anniversary of the United Nations Commission on International Trade Law (UNCITRAL). Accompanied by his spouse, Uma Sharma, and Supreme Court Co-Registrar Amit Upreti, the Nepali delegation is scheduled to observe courtroom proceedings in New Delhi before concluding the official visit on July 27.'
  },
  {
    category: 'politics',
    title: 'Nepal Cabinet Extends Terms of Six Career Ambassadors to Prevent Diplomatic Vacuum Across Vacant Missions',
    date: '2026-07-24',
    author: 'SurkhetTimes Foreign Policy Desk',
    facts: [
      'The Cabinet instructed six serving career ambassadors to extend their tenures beyond August 2026 until formal replacements are named.',
      'The extension affects envoys in Bangladesh (Ghanshyam Bhandari), Austria (Bharat Raj Regmi), Myanmar (Harish Chandra Ghimire), Brazil (Nirmal Raj Kafle), Egypt (Sushil Lamsal), and Bahrain (Tirtharaj Wagle).',
      'With 17 diplomatic missions currently vacant and seven more facing tenure expirations by late August, the government acted to avert operational disruption.'
    ],
    fullStory: 'To avoid a serious administrative vacuum in foreign representation, the Government of Nepal officially extended the tenures of six senior career ambassadors serving in key global capitals. Decided during a Cabinet meeting on July 24, 2026, the directive instructs envoys Ghanshyam Bhandari (Bangladesh), Bharat Raj Regmi (Austria), Harish Chandra Ghimire (Myanmar), Nirmal Raj Kafle (Brazil), Sushil Lamsal (Egypt), and Tirtharaj Wagle (Bahrain) to remain in their posts until successors are formally appointed. Ministry of Foreign Affairs officials noted that 17 Nepali diplomatic missions remain headless, with another seven scheduled to complete their terms by the end of August. While an open competitive recruitment framework was initiated earlier this year, bureaucratic processing delays led the Cabinet to grant term extensions to maintain uninterrupted diplomatic operations.'
  },
  {
    category: 'news',
    title: 'Public School Students Charged Over Rs 2.5 Billion Annually in Fees Despite Constitutional Free Education Guarantee',
    date: '2026-07-24',
    author: 'SurkhetTimes Education & Society Desk',
    facts: [
      'National education reports reveal public school students in grades 9 through 12 pay over Rs 2.5 billion annually in mandatory fees.',
      'Charges collected include registration fees, terminal examination costs, and certificate issuance fees imposed by regional and national boards.',
      'Education rights advocates emphasize that persistent fee levies violate the Act Relating to Free and Compulsory Education and Article 31 of the Constitution.'
    ],
    fullStory: 'A detailed review of public education financing published on July 24, 2026, highlights a stark contradiction between Nepal\'s constitutional guarantees and local school administration practices. Despite Article 31 of the Constitution and the Act Relating to Free and Compulsory Education guaranteeing free secondary schooling, government data indicates that community school students in grades 9 to 12 pay upwards of Rs 2.5 billion collectively every year. Schools and examination boards continue to collect mandatory levies under approximately 20 distinct headings, including registration fees, examination fees, character certificates, and sports funds. Stakeholders and parent associations have demanded immediate parliamentary oversight and financial regulation to end unconstitutional fee collection from vulnerable families.'
  },
  {
    category: 'news',
    title: 'Construction of Rs 5.67 Billion Federal Parliament Complex Enters Seventh Year Amid Sixth Deadline Extension',
    date: '2026-07-24',
    author: 'SurkhetTimes National Infrastructure Desk',
    facts: [
      'Singha Durbar\'s modern federal Parliament complex remains unfinished nearly seven years after construction began in 2019.',
      'Authorities are finalizing a sixth official deadline extension for the Rs 5.67 billion state project without specifying a completion date.',
      'Federal House of Representatives and National Assembly sessions continue operating out of temporary, retrofitted multipurpose halls.'
    ],
    fullStory: 'Progress on Nepal\'s state-of-the-art Federal Parliament Building inside Singha Durbar has encountered another setback as authorities prepare a sixth deadline extension for the project. Originally contracted in 2019 with a planned three-year completion timeline of October 2022, the Rs 5.67 billion complex remains under construction seven years later. Neither the Ministry of Urban Development nor the Parliament Secretariat has committed to a firm operational handover date. House of Representatives sessions remain confined to temporary multipurpose halls converted for legislative meetings. House Speaker DP Aryal recently inspected the ongoing site work, warning contractors that financial penalties will be enforced daily if progress fails to accelerate.'
  },
  {
    category: 'business',
    title: 'Foreign Direct Investment Commitments Drop to Rs 58 Billion in FY 2025/26 Despite Rising Realized Inflows',
    date: '2026-07-24',
    author: 'SurkhetTimes Financial Desk',
    facts: [
      'Total pledged Foreign Direct Investment (FDI) fell to Rs 58 billion in the 2025/26 fiscal year amid investor caution.',
      'Economic experts attribute lower FDI commitments to persistent policy bottlenecks, land acquisition hurdles, and political debate.',
      'Despite lower new commitments, actual realized net FDI inflows experienced moderate year-on-year growth in renewable energy and IT sectors.'
    ],
    fullStory: 'Annual financial performance data released for fiscal year 2025/26 reveals a notable shift in Nepal\'s external investment landscape. Foreign Direct Investment (FDI) commitments approved by the Department of Industry dropped to Rs 58 billion over the past fiscal year. Economists point to lingering political uncertainties, delays in single-window regulatory clearances, and complex land ceiling rules as key factors tempering major international commitments. However, on an encouraging note, actual net FDI cash inflows into ongoing projects—particularly in hydropower generation, transmission infrastructure, and technology services—demonstrated steady growth compared to the previous year.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v5)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v5-${i + 1}-${timestamp}`);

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
  } catch (err) {
    console.error('ERROR: Sanity transaction failed:', err);
    process.exit(1);
  }
}

publishNews();
