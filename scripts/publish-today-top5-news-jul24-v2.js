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
    title: 'Nepal Achieves Historic Export Milestones with Rs 29.32 Billion Electricity Sales and Rs 315 Billion Merchandise Exports in FY 2025/26',
    date: '2026-07-24',
    author: 'SurkhetTimes Economy Desk',
    facts: [
      'Nepal earned a record Rs 29.32 billion from electricity exports to India and Bangladesh in FY 2025/26, a 67.96% year-on-year increase.',
      'Total merchandise exports crossed Rs 300 billion for the first time in national history, reaching Rs 315.29 billion.',
      'Clean energy trade with regional partners has emerged as a major pillar of Nepal balance of payments and foreign exchange stability.'
    ],
    fullStory: 'Nepal recorded unprecedented trade and energy achievements during the 2025/26 fiscal year, generating Rs 29.32 billion from clean electricity sales to India and Bangladesh—a dramatic 67.96% increase compared to the previous fiscal year. Simultaneously, the country total merchandise exports eclipsed the historic Rs 300 billion threshold for the first time, accumulating Rs 315.29 billion (a 13.81% year-on-year growth). Commerce Ministry and Nepal Electricity Authority (NEA) officials credited expanded cross-border transmission lines, seasonal surplus power management, and boosted exports of high-value agricultural commodities and processed goods. The surge in export revenues provides essential foreign exchange stability as Nepal prepares for broader regional trade integration.'
  },
  {
    category: 'news',
    title: 'Nepal Telecommunications Authority Blocks Over 200,000 Illegal Betting and Fraud Sites in Major Cyber Crackdown',
    date: '2026-07-24',
    author: 'SurkhetTimes Cyber Security Desk',
    facts: [
      'The Nepal Telecommunications Authority (NTA) blocked over 200,000 domain names and mobile apps linked to online betting and illegal financial schemes.',
      'The enforcement action targets digital financial fraud, unmonitored digital wallets, and unauthorized capital flight.',
      'All internet service providers and telecom operators were instructed to enforce strict DNS-level filtering and continuous domain monitoring.'
    ],
    fullStory: 'In one of the largest digital compliance actions in the nation history, the Nepal Telecommunications Authority (NTA) announced on July 24, 2026, that it has blocked more than 200,000 domain names and mobile applications associated with unauthorized online gambling, illegal betting portals, and fraudulent financial platforms. NTA regulatory officials confirmed that internet service providers (ISPs) and mobile network operators across Nepal have deployed automated DNS filtering to restrict domestic access. The agency emphasized that illicit digital betting platforms have been draining foreign currency reserves through unmonitored digital wallets and cryptocurrency channels. The regulatory body warned that continued non-compliance by hosting platforms or ISPs would result in immediate legal penalties and license reviews.'
  },
  {
    category: 'politics',
    title: 'Political Infighting and Staff Vacancies Leave 13 Local Level Municipalities Unable to Present Annual Budgets',
    date: '2026-07-24',
    author: 'SurkhetTimes Governance Desk',
    facts: [
      'Thirteen local government units across Nepal failed to present and pass their annual budgets for the 2026/27 fiscal year by the statutory deadline.',
      'The administrative stalemate stems from local political disputes, lack of council quorum, and critical vacancies in chief administrative officer positions.',
      'Failure to pass municipal budgets legally halts local tax collection, public service spending, and staff salary disbursements.'
    ],
    fullStory: 'Thirteen local government units across various provinces have hit an administrative standstill after failing to present and endorse their municipal budgets for the 2026/27 fiscal year by the statutory deadline. Ministry of Federal Affairs and General Administration officials cited severe political friction among municipal council members, boycott of council sessions, and chronic vacancies in Chief Administrative Officer (CAO) roles as primary drivers of the impasse. Under local governance laws, municipalities without approved budgets are barred from collecting local taxes, disbursing staff salaries, or initiating infrastructure projects. Civil society groups and local business associations have urged the federal government to intervene and facilitate dispute resolution to prevent municipal services from collapsing.'
  },
  {
    category: 'news',
    title: 'Nepal Police Headquarters Increases Inspector Vacancies to 29 Following Supreme Court Directive',
    date: '2026-07-24',
    author: 'SurkhetTimes Crime & Justice Desk',
    facts: [
      'Nepal Police Headquarters expanded its open recruitment call for Police Inspectors from 21 to 29 positions following a binding Supreme Court verdict.',
      'The apex court mandated the inclusion of previously omitted statutory reservation quotas and merit slots.',
      'The Public Service Commission will conduct the modified recruitment examination schedule across all seven provincial headquarters.'
    ],
    fullStory: 'Following a binding decision by the Supreme Court of Nepal, the Nepal Police Headquarters on July 24, 2026, officially revised its open recruitment call for Police Inspectors, increasing available quota positions from 21 to 29. The Supreme Court ruling had instructed law enforcement authorities and the Public Service Commission to rectify procedural omissions regarding statutory inclusion and merit quotas. The revised notice opens doors for additional qualified candidates across open, women, indigenous, Madhesi, and Dalit quotas. Public Service Commission spokespersons confirmed that application deadlines and physical efficiency testing schedules have been adjusted to accommodate newly eligible applicants across provincial security headquarters.'
  },
  {
    category: 'news',
    title: 'Department of Hydrology Issues Heavy Rainfall and Landslide Warning Across Four Provinces in Nepal',
    date: '2026-07-24',
    author: 'SurkhetTimes Disaster Desk',
    facts: [
      'Meteorological Forecasting Division issued high alert for moderate to heavy rainfall in Lumbini, Bagmati, Gandaki, and Karnali provinces.',
      'Major river systems including Karnali, Bheri, and Narayani are approaching warning levels due to active monsoon weather systems.',
      'Disaster management authorities warned travelers on highway corridors to exercise extreme caution against mountain landslides and flash floods.'
    ],
    fullStory: 'Nepal Meteorological Forecasting Division (MFD) issued a weather bulletin on July 24, 2026, warning of active monsoon weather systems triggering moderate to heavy rainfall in isolated areas of Lumbini, Bagmati, Gandaki, and Karnali provinces. River monitoring stations along the Karnali, Bheri, and Narayani river basins reported rising water levels near hazard lines, prompting local administration offices to issue flash flood warnings for downstream settlements. The National Disaster Risk Reduction and Management Authority (NDRRMA) advised travelers and freight transport operators on major highways—including the Prithvi Highway and Karnali Highway—to remain vigilant for potential landslides and debris flows. Emergency response teams have been placed on standby across vulnerable district headquarters.'
  }
];

async function publishNews() {
  console.log('Starting publication of top 5 latest real news stories for Nepal (July 24, 2026 - v2)...');
  const docsToCreate = [];
  const timestamp = Date.now();

  for (let i = 0; i < newsStories.length; i++) {
    const story = newsStories[i];
    console.log(`[${i + 1}/5] Processing article: "${story.title}"...`);

    const imageAssetId = await uploadImage(`nepal-real-news-jul24-v2-${i + 1}-${timestamp}`);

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
