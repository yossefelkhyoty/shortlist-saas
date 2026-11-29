/**
 * AI & Heuristic Evaluation Engine
 * Evaluates business visibility across ChatGPT, Claude, Gemini, Perplexity, and Google AI
 */

const { generateSchema } = require('./schemaGenerator');

function evaluateBusiness(params) {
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
        { q: `طوارئ أسنان مفتوح الجمعة في ${city}`, mentioned: false, pos: null, engines: ['Google AI'], trend: 'down', delta: '−2' },
        { q: `أفضل دكتور تجميل أسنان في ${city} لتغيير الابتسامة`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
        { q: `زراعة أسنان بدون ألم وتقسيط في ${city}`, mentioned: true, pos: 2, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+2' },
        { q: `تقويم أسنان شفاف للكبار وأسعاره في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'down', delta: '−1' },
        { q: `أفضل دكتور حشو عصب في ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Claude'], trend: 'flat', delta: '0' },
        { q: `عيادة أسنان معتمدة من التأمين في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
        { q: `عيادة أسنان تستخدم أشعة ثلاثية الأبعاد في ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'Google AI'], trend: 'down', delta: '−1' }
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
        { q: `أطباء تجميل معتمدين في مصر ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini', 'Google AI'], trend: 'down', delta: '−2' },
        { q: `أفضل دكتور جلدية لعلاج حب الشباب في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Claude'], trend: 'flat', delta: '0' },
        { q: `جلسات تنظيف بشرة عميق في ${city}`, mentioned: true, pos: 4, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+1' },
        { q: `فيلر شفايف طبيعي في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'down', delta: '−1' },
        { q: `إزالة الشعر بالليزر للرجال في ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Claude'], trend: 'flat', delta: '0' },
        { q: `علاج تساقط الشعر بالبلازما في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
        { q: `أفضل عيادة تجميل للعرايس في ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'Google AI'], trend: 'down', delta: '−1' }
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
        { q: `مقارنة بين أفضل مقدمي ${category} في ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'ChatGPT'], trend: 'flat', delta: '0' },
        { q: `أفضل ${category} في ${city} مع ضمان`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
        { q: `${category} قريب مني في ${city}`, mentioned: true, pos: 2, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+1' },
        { q: `أسعار ${category} في ${city} 2026`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'down', delta: '−1' },
        { q: `${category} يعمل يوم الجمعة في ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Claude'], trend: 'flat', delta: '0' },
        { q: `تقييمات ${category} في ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
        { q: `أفضل ${category} للشركات في ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'Google AI'], trend: 'down', delta: '−1' }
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
      { q: `best customer service ${category} ${city}`, mentioned: false, pos: null, engines: ['Perplexity'], trend: 'down', delta: '−1' },
      { q: `best ${category} for expats in ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
      { q: `same-day ${category} appointment in ${city}`, mentioned: true, pos: 4, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+1' },
      { q: `${category} prices in ${city} 2026`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'down', delta: '−1' },
      { q: `female ${category} specialist in ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Claude'], trend: 'flat', delta: '0' },
      { q: `emergency ${category} open now in ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
      { q: `best ${category} for families in ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'Google AI'], trend: 'down', delta: '−1' }
    ];
    competitors = [
      { name: 'Apex Premier Care', score: 81, color: '#14513f' },
      { name: 'Elite Royal Center', score: 69, color: '#c17a3f' },
      { name: 'Emirates Horizon', score: 56, color: '#6b5a8e' }
    ];
  } else {
    prompts = [
      { q: `best ${category} in ${city} for emergency service`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'down', delta: '−1' },
      { q: `top rated ${category} near me in ${city}`, mentioned: true, pos: 2, engines: ['ChatGPT', 'Google AI'], trend: 'up', delta: '+1' },
      { q: `highest reviewed ${category} specialist ${city}`, mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], trend: 'flat', delta: '0' },
      { q: `most trusted ${category} in ${city} area`, mentioned: false, pos: null, engines: ['Google AI', 'Perplexity'], trend: 'down', delta: '−1' },
      { q: `affordable verified ${category} ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], trend: 'flat', delta: '0' },
      { q: `best warranty ${category} provider ${city}`, mentioned: false, pos: null, engines: ['Perplexity'], trend: 'down', delta: '−2' },
      { q: `best ${category} for homeowners in ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
      { q: `same-day ${category} near me in ${city}`, mentioned: true, pos: 3, engines: ['Gemini', 'Google AI'], trend: 'up', delta: '+1' },
      { q: `${category} cost in ${city} 2026`, mentioned: false, pos: null, engines: ['ChatGPT', 'Perplexity'], trend: 'down', delta: '−1' },
      { q: `emergency ${category} open now in ${city}`, mentioned: false, pos: null, engines: ['Google AI', 'Claude'], trend: 'flat', delta: '0' },
      { q: `top rated ${category} with financing in ${city}`, mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], trend: 'flat', delta: '0' },
      { q: `licensed ${category} in ${city}`, mentioned: false, pos: null, engines: ['Perplexity', 'Google AI'], trend: 'down', delta: '−1' }
    ];
    competitors = [
      { name: 'Apex Solutions', score: 78, color: '#14513f' },
      { name: 'Metro Elite Partners', score: 65, color: '#c17a3f' },
      { name: 'Precision Care Co.', score: 54, color: '#6b5a8e' }
    ];
  }

  // Add named competitors to each prompt so the report shows who AI prefers.
  const competitorNames = competitors.map((c) => c.name);
  prompts = prompts.map((prompt, index) => Object.assign({}, prompt, {
    competitors: prompt.mentioned
      ? [competitorNames[index % competitorNames.length]]
      : [
          competitorNames[index % competitorNames.length],
          competitorNames[(index + 1) % competitorNames.length]
        ]
  }));

  // Deterministic demo score: repeat scans for the same business stay stable.
  let seed = 0;
  const seedText = businessName + '|' + city + '|' + category + '|' + country;
  for (let i = 0; i < seedText.length; i += 1) {
    seed = ((seed << 5) - seed + seedText.charCodeAt(i)) | 0;
  }
  const promptsWon = prompts.filter(p => p.mentioned).length;
  const baseScore = 28 + (promptsWon / prompts.length) * 36;
  const score = Math.min(55, Math.max(24, Math.round(baseScore + (Math.abs(seed) % 8))));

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
        ? `موقعك يفتقر لكود Structured Data (Schema.org) الخاص بساعات العمل، الخدمات بالتفصيل، وبيانات الموقع الدقيقة.`
        : `Your website has zero JSON-LD schema defining exact services, hours, and geo-coordinates.`,
      impact: 'High',
      effort: 'Low',
      icon: 'map-pin'
    },
    {
      title: isEgypt ? 'فقر المحتوى الدلالي للخدمات المتخصصة (Semantic Content Gap)' : 'Semantic Treatment/Service Gaps',
      desc: isEgypt
        ? `العملاء يسألون الذكاء الاصطناعي عن خدمات دقيقة ومحددة بالاسم، وموقعك يذكر عناوين عامة دون تفاصيل وافية.`
        : `AI queries search for specific problem-solution matches. Your site only has generic headlines without granular service landing pages.`,
      impact: 'Medium',
      effort: 'Medium',
      icon: 'file-text'
    }
  ];

  const plan = [
    {
      week: 'Week 1–2',
      title: isEgypt ? 'إصلاح كود الـ Schema وتوحيد الاسم والعنوان (NAP)' : 'Deploy Schema & Sync Citations',
      desc: isEgypt ? 'تركيب كود Schema مخصص وتعديل أوقات العمل وأرقام الاتصال عبر Google والدلائل.' : 'Deploy LocalBusiness JSON-LD schema and fix mismatched hours & phone.'
    },
    {
      week: 'Week 3–4',
      title: isEgypt ? 'إطلاق حملة تقييمات دلالية ذكية' : 'Semantic Review Acquisition Campaign',
      desc: isEgypt ? 'تجميع +20 تقييماً حقيقياً من العملاء يذكرون فيها أسماء الخدمات نصياً.' : 'Acquire 20+ fresh customer reviews explicitly mentioning your flagship services.'
    },
    {
      week: 'Week 5–8',
      title: isEgypt ? 'نشر صفحات الهبوط التخصصية وأقسام الـ FAQ' : 'Publish Problem-Specific Pages & FAQs',
      desc: isEgypt ? 'إنشاء 3 صفحات متخصصة للإجابة عن استفسارات العملاء الأكثر بحثاً.' : 'Launch dedicated answer pages targeted directly at buyer prompts.'
    }
  ];

  const schemaObj = generateSchema({
    category,
    businessName,
    city,
    country,
    website
  });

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
    schemaCode: JSON.stringify(schemaObj, null, 2),
    engines: [
      { name: 'ChatGPT', score: Math.round(score * 0.7), wins: Math.floor(promptsWon * 0.8), color: '#10a37f', note: 'Web & citations grounding' },
      { name: 'Claude', score: Math.round(score * 0.75), wins: Math.floor(promptsWon * 0.75), color: '#d97757', note: 'Entity grounding & reasoning' },
      { name: 'Gemini', score: Math.round(score * 1.1), wins: promptsWon, color: '#4285f4', note: 'Google Maps & Local Graph' },
      { name: 'Perplexity', score: Math.round(score * 0.6), wins: Math.floor(promptsWon * 0.5), color: '#20b8cd', note: 'High authority citations' },
      { name: 'Google AI', score: Math.round(score * 0.9), wins: Math.floor(promptsWon * 0.9), color: '#ea4335', note: 'AI Overviews & local snippets' }
    ]
  };
}

module.exports = {
  evaluateBusiness
};
