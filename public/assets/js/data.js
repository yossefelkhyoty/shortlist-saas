/* Shared demo data for the Shortlist prototype */
window.SHORTLIST_DATA = {
  business: {
    name: 'Glow Med Spa',
    shortName: 'Glow',
    city: 'Dubai',
    country: 'UAE',
    category: 'Med spa',
    website: 'glowmedspa.com',
    score: 38,
    previousScore: 32,
    promptsWon: 2,
    totalPrompts: 12,
    shareOfVoice: 18,
    aiReferrals: 24,
    referralDelta: 12
  },
  engines: [
    { name: 'ChatGPT', score: 25, wins: 3, color: '#10a37f', note: 'Web-grounded answers' },
    { name: 'Claude', score: 28, wins: 3, color: '#d97757', note: 'Entity grounding & reasoning' },
    { name: 'Gemini', score: 42, wins: 5, color: '#4285f4', note: 'Google Maps signals' },
    { name: 'Perplexity', score: 17, wins: 2, color: '#20b8cd', note: 'Citation-heavy answers' },
    { name: 'Google AI', score: 33, wins: 4, color: '#ea4335', note: 'AI Overviews + AI Mode' }
  ],
  competitors: [
    { name: 'The Aesthetic Lab', score: 71, color: '#14513f' },
    { name: 'Skin & Co.', score: 64, color: '#c17a3f' },
    { name: 'Lumière Clinic', score: 52, color: '#6b5a8e' }
  ],
  prompts: [
    { q: 'best med spa in Dubai for acne scarring', mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], competitors: ['The Aesthetic Lab', 'Skin & Co.'], trend: 'down', delta: '−1' },
    { q: 'botox near Dubai Marina', mentioned: true, pos: 3, engines: ['ChatGPT', 'Google AI'], competitors: ['The Aesthetic Lab'], trend: 'up', delta: '+1' },
    { q: 'best skin clinic for hyperpigmentation Dubai', mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], competitors: ['Skin & Co.', 'Lumière Clinic'], trend: 'flat', delta: '0' },
    { q: 'med spa with hydrafacial in Jumeirah', mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], competitors: ['The Aesthetic Lab'], trend: 'down', delta: '−1' },
    { q: 'where to get microneedling in Dubai', mentioned: true, pos: 2, engines: ['Gemini', 'Perplexity'], competitors: ['Lumière Clinic'], trend: 'up', delta: '+2' },
    { q: 'affordable laser hair removal Dubai', mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], competitors: ['The Aesthetic Lab', 'Skin & Co.'], trend: 'flat', delta: '0' },
    { q: 'best med spa for bridal skin prep Dubai', mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini'], competitors: ['Skin & Co.'], trend: 'down', delta: '−2' },
    { q: 'dermatologist recommended med spa Dubai', mentioned: false, pos: null, engines: ['Google AI', 'Perplexity'], competitors: ['The Aesthetic Lab'], trend: 'flat', delta: '0' },
    { q: 'best med spa in Dubai Marina', mentioned: false, pos: null, engines: ['ChatGPT', 'Gemini', 'Google AI'], competitors: ['The Aesthetic Lab', 'Skin & Co.', 'Lumière Clinic'], trend: 'up', delta: '+1' },
    { q: 'acne treatment clinic Dubai reviews', mentioned: false, pos: null, engines: ['ChatGPT', 'Google AI'], competitors: ['Skin & Co.'], trend: 'down', delta: '−1' },
    { q: 'best botox clinic Downtown Dubai', mentioned: false, pos: null, engines: ['Gemini', 'Perplexity'], competitors: ['Lumière Clinic'], trend: 'flat', delta: '0' },
    { q: 'med spa open on Friday in Dubai', mentioned: false, pos: null, engines: ['Google AI', 'ChatGPT'], competitors: ['The Aesthetic Lab'], trend: 'down', delta: '−1' }
  ],
  gaps: [
    {
      title: 'Review velocity',
      desc: '4.1★ average vs. 4.3★ for AI-recommended med spas. Only 12 new reviews in 90 days vs. 38 for The Aesthetic Lab.',
      impact: 'High',
      effort: 'Medium',
      icon: 'star'
    },
    {
      title: 'Profile accuracy',
      desc: 'Google profile is missing 3 services, 2 holiday hours and uses an old phone number. AI reads inconsistent facts.',
      impact: 'High',
      effort: 'Low',
      icon: 'map-pin'
    },
    {
      title: 'Citation consistency',
      desc: '3 different addresses and 2 phone numbers across 18 directories. No LocalBusiness schema on the site.',
      impact: 'High',
      effort: 'Medium',
      icon: 'link'
    },
    {
      title: 'Content gaps',
      desc: 'No dedicated pages for acne scarring, bridal skin prep or hyperpigmentation — the exact treatments AI is asked about.',
      impact: 'Medium',
      effort: 'High',
      icon: 'file-text'
    },
    {
      title: 'Review language',
      desc: 'Reviews rarely mention acne scarring or HydraFacial by name, so AI has no semantic signal for those treatments.',
      impact: 'Medium',
      effort: 'Low',
      icon: 'quote'
    }
  ],
  plan: [
    { week: 'Week 1–2', title: 'Fix profile + citations', desc: 'Correct hours, phone, services and address everywhere AI looks.' },
    { week: 'Week 3–4', title: 'Launch review campaign', desc: 'Target +20 recent reviews mentioning your top 3 treatments.' },
    { week: 'Week 5–6', title: 'Publish treatment pages', desc: 'Three pages + FAQ schema for acne, bridal prep and pigmentation.' },
    { week: 'Week 9–12', title: 'Re-scan + double down', desc: 'Track which prompts moved, then repeat what works.' }
  ],
  trend: [18, 21, 20, 24, 27, 29, 32, 38],
  trendLabels: ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8'],
  samplePrompts: [
    'best med spa in Dubai for acne scarring',
    'botox near Dubai Marina',
    'best skin clinic for hyperpigmentation Dubai',
    'med spa with hydrafacial in Jumeirah',
    'where to get microneedling in Dubai',
    'affordable laser hair removal Dubai'
  ],
  trust: {
    score: 64,
    categories: [
      { name: 'Reviews', score: 58, icon: 'star', note: '4.1★ average, 12 new reviews in 90 days. AI-recommended peers average 4.3★.', checks: [{ ok: true, text: 'Rating above 4.0' }, { ok: false, text: 'Review velocity below category median' }, { ok: false, text: 'Reviews rarely name key treatments' }] },
      { name: 'Profile', score: 72, icon: 'map-pin', note: 'Google Business Profile is 78% complete. Missing services, holiday hours and an old phone number.', checks: [{ ok: true, text: 'Name and category consistent' }, { ok: false, text: '3 services missing' }, { ok: false, text: 'Old phone number still live' }] },
      { name: 'Citations', score: 41, icon: 'link', note: '3 addresses and 2 phone numbers across 18 directories. No LocalBusiness schema.', checks: [{ ok: false, text: 'Address mismatch on 7 directories' }, { ok: false, text: 'No LocalBusiness schema' }, { ok: true, text: 'Listed on 18 relevant directories' }] },
      { name: 'Website', score: 66, icon: 'globe', note: 'Fast and mobile-friendly, but thin treatment pages and no FAQ schema.', checks: [{ ok: true, text: 'Mobile-friendly and fast' }, { ok: false, text: 'No FAQ schema' }, { ok: false, text: 'Treatment pages under 400 words' }] },
      { name: 'Content', score: 38, icon: 'file-text', note: 'No dedicated pages for acne scarring, bridal prep or hyperpigmentation.', checks: [{ ok: false, text: 'Missing 3 high-intent treatment pages' }, { ok: false, text: 'No comparison or pricing content' }, { ok: true, text: 'Blog updated in the last 60 days' }] },
      { name: 'Social proof', score: 55, icon: 'users', note: 'Strong Instagram, but little third-party press or local citations AI trusts.', checks: [{ ok: true, text: 'Active Instagram with tagged clients' }, { ok: false, text: 'No local press mentions' }, { ok: false, text: 'No practitioner credentials page' }] }
    ]
  },
  tasks: [
    { id: 't1', title: 'Fix Google profile hours + phone', desc: 'Correct 2 holiday hours and replace the old phone number across your profile.', priority: 'High', impact: 'High', effort: 'Low', status: 'todo', icon: 'map-pin' },
    { id: 't2', title: 'Launch 20-review campaign', desc: 'Ask recent HydraFacial and acne clients for reviews that name the treatment.', priority: 'High', impact: 'High', effort: 'Medium', status: 'inprogress', icon: 'star' },
    { id: 't3', title: 'Publish acne scarring treatment page', desc: '1,200-word page with before/after, pricing, FAQs and MedicalProcedure schema.', priority: 'High', impact: 'High', effort: 'High', status: 'todo', icon: 'file-text' },
    { id: 't4', title: 'Clean up 18 directory citations', desc: 'Standardize name, address and phone across the top 18 sources AI cites.', priority: 'Medium', impact: 'High', effort: 'Medium', status: 'todo', icon: 'link' },
    { id: 't5', title: 'Add LocalBusiness + FAQ schema', desc: 'Ship JSON-LD on the homepage and all treatment pages.', priority: 'Medium', impact: 'Medium', effort: 'Low', status: 'done', icon: 'shield' }
  ]
};

