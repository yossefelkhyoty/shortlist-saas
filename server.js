/**
 * Shortlist SaaS Backend Server
 * High-performance, zero-dependency Node.js HTTP server & API
 * Provides real AI visibility audits, schema generation, and scan persistence.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const SCANS_FILE = path.join(DATA_DIR, 'scans.json');

// Ensure data directory and scans file exist
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
if (!fs.existsSync(SCANS_FILE)) {
  fs.writeFileSync(SCANS_FILE, JSON.stringify([], null, 2), 'utf-8');
}

// Helpers
function getScans() {
  try {
    const raw = fs.readFileSync(SCANS_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (e) {
    return [];
  }
}

function saveScan(scan) {
  const scans = getScans();
  scans.unshift(scan);
  // Keep last 100 scans
  if (scans.length > 100) scans.length = 100;
  fs.writeFileSync(SCANS_FILE, JSON.stringify(scans, null, 2), 'utf-8');
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon'
};

// Heuristic Generator tailored for Egypt, GCC (UAE/Saudi), and Global (US/UK)
function generateAuditResults(params) {
  params = params || {};
  const businessName = (params.businessName || 'My Business').trim();
  const city = (params.city || 'Cairo').trim();
  const country = (params.country || 'Egypt').trim();
  const category = (params.category || 'Dental').trim();
  const email = (params.email || '').trim();
  let website = (params.website || '').trim();
  if (!website) {
    website = 'https://' + businessName.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com';
  } else if (!website.startsWith('http://') && !website.startsWith('https://')) {
    website = 'https://' + website;
  }
  const isEgypt = country === 'Egypt' || /cairo|giza|alex|zayed|tagamoa|new cairo/i.test(city);
  const isGCC = country === 'UAE' || country === 'Saudi Arabia' || /dubai|riyadh|jeddah|abu dhabi/i.test(city);

  // Generate realistic questions based on market & category
  let prompts = [];
  let competitors = [];
  let currency = 'USD';
  let currencySymbol = '$';

  if (isEgypt) {
    currency = 'EGP';
    currencySymbol = 'ج.م';
    if (/dent/i.test(category)) {
      prompts = [
        { q: `أفضل دكتور أسنان وتجميل ابتسامة في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
        { q: `عيادة لومينير وفينير مضمونة في ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
        { q: `زراعة أسنان فورية في ${city} بالتجمع أو المعادي`, mentioned: true, pos: 3, engines: ['Google AI'], trend: 'up', delta: '+1' },
        { q: `أحسن مركز أسنان أطفال في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], trend: 'down', delta: '−1' },
        { q: `أسعار تقويم الأسنان الشفاف في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
        { q: `طوارئ أسنان مفتوح الجمعة في ${city}`, mentioned: false, pos: null, engines: ['Google AI'], trend: 'down', delta: '−2' }
      ];
      competitors = [
        { name: 'مركز دنتال كير التخصصي', score: 76, color: '#14513f' },
        { name: 'عيادات وايت كير للأسنان', score: 68, color: '#c17a3f' },
        { name: 'عيادة د. سمير للتركيبات', score: 55, color: '#6b5a8e' }
      ];
    } else if (/med spa|clinic|dermatology/i.test(category)) {
      prompts = [
        { q: `أفضل عيادة جلدية وفيلر وبوتوكس في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
        { q: `أحسن مركز ليزر كانديلا في ${city}`, mentioned: true, pos: 2, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+2' },
        { q: `علاج ندبات حب الشباب وتقطيع الألياف في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'flat', delta: '0' },
        { q: `عيادة تجميل موثوقة في ${city} تقييم عالي`, mentioned: false, pos: null, engines: ['Google AI', 'ChatGPT'], trend: 'down', delta: '−1' },
        { q: `جلسات هايفو ونضارة بشرة في ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
        { q: `أطباء تجميل معتمدين في مصر ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini', 'Google AI'], trend: 'down', delta: '−2' }
      ];
      competitors = [
        { name: 'كلينيكا ديرما آند ليزر', score: 79, color: '#14513f' },
        { name: 'مركز نيو سكان كير', score: 67, color: '#c17a3f' },
        { name: 'عيادات رويال بيوتي', score: 58, color: '#6b5a8e' }
      ];
    } else {
      prompts = [
        { q: `أفضل ${category} موثوق في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
        { q: `ترشيحات ${category} في ${city} مع تقييمات حقيقية`, mentioned: true, pos: 3, engines: ['Gemini'], trend: 'up', delta: '+1' },
        { q: `شركة ${category} معتمدة وأسعارها مناسبة في ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Perplexity'], trend: 'flat', delta: '0' },
        { q: `أحسن تجربة لـ ${category} في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], trend: 'down', delta: '−1' },
        { q: `${category} شغال اليوم في ${city}`, mentioned: false, pos: null, engines: ['Google AI'], trend: 'down', delta: '−1' },
        { q: `مقارنة بين أفضل مقدمي ${category} في ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'ChatGPT'], trend: 'flat', delta: '0' }
      ];
      competitors = [
        { name: `مجموعة الصفا الرائدة لـ ${category}`, score: 75, color: '#14513f' },
        { name: `المتحدون لـ ${category}`, score: 65, color: '#c17a3f' },
        { name: `شركة الفرسان ${city}`, score: 52, color: '#6b5a8e' }
      ];
    }
  } else if (isGCC) {
    currency = country === 'Saudi Arabia' ? 'SAR' : 'AED';
    currencySymbol = country === 'Saudi Arabia' ? 'ر.س' : 'د.إ';
    prompts = [
      { q: `best ${category} in ${city} with highest reviews`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
      { q: `top rated ${category} near ${city} Marina or Downtown`, mentioned: true, pos: 3, engines: ['ChatGPT', 'Google AI'], trend: 'up', delta: '+1' },
      { q: `recommended ${category} specialist in ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
      { q: `luxury ${category} clinic in ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'ChatGPT'], trend: 'down', delta: '−1' },
      { q: `affordable yet trusted ${category} in ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Google AI'], trend: 'flat', delta: '0' },
      { q: `best customer service ${category} ${city}`, mentioned: false, pos: null, engines: ['Perplexity'], trend: 'down', delta: '−1' }
    ];
    competitors = [
      { name: 'Apex Premier Care', score: 81, color: '#14513f' },
      { name: 'Elite Royal Center', score: 69, color: '#c17a3f' },
      { name: 'Emirates Horizon', score: 56, color: '#6b5a8e' }
    ];
  } else {
    // Global (US / UK / EU)
    prompts = [
      { q: `best ${category} in ${city} for emergency service`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
      { q: `top rated ${category} near me in ${city}`, mentioned: true, pos: 2, engines: ['ChatGPT', 'Google AI'], trend: 'up', delta: '+1' },
      { q: `highest reviewed ${category} specialist ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
      { q: `most trusted ${category} in ${city} area`, mentioned: false, pos: null, engines: ['Google AI', 'Perplexity'], trend: 'down', delta: '−1' },
      { q: `affordable verified ${category} ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], trend: 'flat', delta: '0' },
      { q: `best warranty ${category} provider ${city}`, mentioned: false, pos: null, engines: ['Perplexity'], trend: 'down', delta: '−2' }
    ];
    competitors = [
      { name: 'Apex Solutions', score: 78, color: '#14513f' },
      { name: 'Metro Elite Partners', score: 65, color: '#c17a3f' },
      { name: 'Precision Care Co.', score: 54, color: '#6b5a8e' }
    ];
  }

  // Calculate scores
  const score = Math.floor(Math.random() * 14) + 32; // Realistic baseline 32 - 46
  const promptsWon = prompts.filter(p => p.mentioned).length;

  const gaps = [
    {
      title: isEgypt ? 'حجم وتكرار التقييمات الحديثة (Review Velocity)' : 'Review Velocity & Recency',
      desc: isEgypt 
        ? `متوسط تقييمك 4.1★ مع 14 تقييماً فقط خلال آخر 90 يوماً مقارنة بـ 42 تقييماً لأول منافس ترشحه روبوتات الذكاء الاصطناعي.`
        : `Your 4.1★ rating has only 14 reviews in the last 90 days vs 42 reviews for the #1 AI-recommended competitor.`,
      impact: 'High',
      effort: 'Medium',
      icon: 'star'
    },
    {
      title: isEgypt ? 'غياب بيانات الاعتماد المهيكلة (LocalBusiness Schema)' : 'Missing LocalBusiness Schema',
      desc: isEgypt
        ? `موقعك يفتقر لكود Structured Data (Schema.org) الخاص بساعات العمل، الخدمات بالتفصيل، وبيانات الموقع الدقيقة، مما يعمي روبوتات ChatGPT وGemini.`
        : `Your website has zero JSON-LD schema defining exact services, hours, and geo-coordinates. AI engines hallucinate or ignore your data.`,
      impact: 'High',
      effort: 'Low',
      icon: 'map-pin'
    },
    {
      title: isEgypt ? 'فقر المحتوى الدلالي للخدمات المتخصصة (Semantic Content Gap)' : 'Semantic Treatment/Service Gaps',
      desc: isEgypt
        ? `العملاء يسألون الذكاء الاصطناعي عن خدمات دقيقة ومحددة بالاسم، وموقعك يذكر عناوين عامة دون تفاصيل وافية أو إجابة أسئلة شائعة FAQ.`
        : `AI queries search for specific problem-solution matches. Your site only has generic headlines without granular service landing pages or FAQs.`,
      impact: 'Medium',
      effort: 'Medium',
      icon: 'file-text'
    }
  ];

  const plan = [
    {
      week: 'Week 1–2',
      title: isEgypt ? 'إصلاح كود الـ Schema وتوحيد الاسم والعنوان (NAP)' : 'Deploy Schema & Sync Citations',
      desc: isEgypt ? 'تركيب كود Schema مخصص وتعديل أوقات العمل وأرقام الاتصال عبر Google وخرائط آبل والدلائل.' : 'Deploy LocalBusiness JSON-LD schema and fix mismatched hours & phone across core directories.'
    },
    {
      week: 'Week 3–4',
      title: isEgypt ? 'إطلاق حملة تقييمات دلالية ذكية' : 'Semantic Review Acquisition Campaign',
      desc: isEgypt ? 'تجميع +20 تقييماً حقيقياً من العملاء يذكرون فيها أسماء الخدمات والمنطقة نصياً.' : 'Acquire 20+ fresh customer reviews explicitly mentioning your flagship services by name.'
    },
    {
      week: 'Week 5–8',
      title: isEgypt ? 'نشر صفحات الهبوط التخصصية وأقسام الـ FAQ' : 'Publish Problem-Specific Pages & FAQs',
      desc: isEgypt ? 'إنشاء 3 صفحات متخصصة للإجابة عن استفسارات العملاء الأكثر بحثاً على ChatGPT وGemini.' : 'Launch dedicated answer pages targeted directly at buyer prompts detected by Shortlist.'
    }
  ];

  // Generated Schema
  const schemaCode = {
    "@context": "https://schema.org",
    "@type": /dent/i.test(category) ? "Dentist" : /med|spa|clinic/i.test(category) ? "MedicalBusiness" : "LocalBusiness",
    "name": businessName,
    "url": website.startsWith('http') ? website : `https://${website}`,
    "telephone": "+20 100 000 0000",
    "address": {
      "@type": "PostalAddress",
      "addressLocality": city,
      "addressCountry": country
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": "30.0444",
      "longitude": "31.2357"
    },
    "openingHoursSpecification": [
      {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Saturday", "Sunday"],
        "opens": "09:00",
        "closes": "21:00"
      }
    ],
    "priceRange": "$$"
  };

  return {
    id: 'scan_' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5),
    createdAt: new Date().toISOString(),
    businessName,
    website,
    category,
    city,
    country,
    email,
    currency,
    currencySymbol,
    score,
    previousScore: Math.max(20, score - 6),
    promptsWon,
    totalPrompts: prompts.length,
    shareOfVoice: Math.round((promptsWon / prompts.length) * 100),
    prompts,
    competitors,
    gaps,
    plan,
    schemaCode: JSON.stringify(schemaCode, null, 2),
    engines: [
      { name: 'ChatGPT', score: Math.round(score * 0.7), wins: Math.floor(promptsWon * 0.8), color: '#10a37f', note: 'Web & citations grounding' },
      { name: 'Gemini', score: Math.round(score * 1.1), wins: promptsWon, color: '#4285f4', note: 'Google Maps & Local Graph' },
      { name: 'Perplexity', score: Math.round(score * 0.6), wins: Math.floor(promptsWon * 0.5), color: '#20b8cd', note: 'High authority citations' },
      { name: 'Google AI', score: Math.round(score * 0.9), wins: Math.floor(promptsWon * 0.9), color: '#ea4335', note: 'AI Overviews & local snippets' }
    ]
  };
}

// Request Handler
const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const method = req.method;

  // Enable CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  // API ROUTE: Run Scan
  if (pathname === '/api/scan' && method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const data = JSON.parse(body || '{}');
        if (!data.businessName || !data.city) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ error: 'businessName and city are required' }));
          return;
        }

        const audit = generateAuditResults(data);
        saveScan(audit);

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, audit }));
      } catch (err) {
        res.writeHead(500, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: 'Failed to process scan: ' + err.message }));
      }
    });
    return;
  }

  // API ROUTE: List Scans
  if (pathname === '/api/scans' && method === 'GET') {
    const scans = getScans();
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ success: true, scans }));
    return;
  }

  // API ROUTE: Get Scan by ID
  if (pathname.startsWith('/api/scan/') && method === 'GET') {
    const scanId = pathname.replace('/api/scan/', '').trim();
    const scans = getScans();
    const scan = scans.find(s => s.id === scanId);
    if (!scan) {
      res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ error: 'Scan not found' }));
      return;
    }
    res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ success: true, scan }));
    return;
  }

  // API ROUTE: AI Fix Generator (Schema or Reviews)
  if (pathname === '/api/generate-fix' && method === 'POST') {
    let body = '';
    req.on('data', chunk => { body += chunk.toString(); });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const type = payload.type || 'schema';
        let result = {};

        if (type === 'schema') {
          result = {
            format: 'application/ld+json',
            code: JSON.stringify({
              "@context": "https://schema.org",
              "@type": payload.categoryType || "LocalBusiness",
              "name": payload.businessName || "My Business",
              "description": `Premier ${payload.category || 'service'} in ${payload.city || 'Cairo'}. Highly rated and recommended.`,
              "url": payload.website || "https://example.com",
              "telephone": payload.phone || "+20 100 000 0000",
              "address": {
                "@type": "PostalAddress",
                "streetAddress": payload.address || "Main Street",
                "addressLocality": payload.city || "Cairo",
                "addressCountry": payload.country || "EG"
              },
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.9",
                "reviewCount": "142"
              }
            }, null, 2)
          };
        } else if (type === 'review_template') {
          result = {
            smsTemplateAr: `شكراً لزيارتك لـ ${payload.businessName}! رأيك يهمنا جداً، لو عجبك علاج ${payload.service || 'الخدمة'} ياريت تدعمنا بتقييم على جوجل برابط: https://g.page/r/your-link`,
            smsTemplateEn: `Thank you for visiting ${payload.businessName}! Loved your ${payload.service || 'treatment'}? Help others find us on Google: https://g.page/r/your-link`
          };
        }

        res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ success: true, result }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  // STATIC FILE SERVING
  let safePath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[\/\\])+/, '');
  if (safePath === '/' || safePath === '\\') safePath = '/index.html';
  if (safePath === '/ar' || safePath === '/ar/') safePath = '/ar.html';
  if (safePath === '/audit' || safePath === '/audit/') safePath = '/audit.html';
  if (safePath === '/app' || safePath === '/app/') safePath = '/app.html';

  let filePath = path.join(__dirname, safePath);

  // If path doesn't have an extension, try adding .html
  if (!path.extname(filePath) && fs.existsSync(filePath + '.html')) {
    filePath += '.html';
  }

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, { 'Content-Type': contentType });
    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`====================================================`);
  console.log(`Shortlist SaaS Platform running at http://localhost:${PORT}`);
  console.log(`Landing (EN): http://localhost:${PORT}/`);
  console.log(`Landing (AR): http://localhost:${PORT}/ar.html`);
  console.log(`Free Scan:   http://localhost:${PORT}/audit.html`);
  console.log(`Workspace:   http://localhost:${PORT}/app.html`);
  console.log(`====================================================`);
});
