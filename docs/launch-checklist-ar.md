# قائمة الإطلاق والنشر — Shortlist

> **الهدف:** من الكود الموجود على جهازك إلى موقع حقيقي على الإنترنت، يستقبل زوارًا وعملاء خلال ٤٨–٧٢ ساعة.
>
> **مهم:** النسخة الحالية **عرض تجريبي (Demo)**. الفحص محاكاة ذكية وليس استدعاءً حيًّا لـ ChatGPT/Claude، ولوحة التحكم ببيانات تجريبية. لا تبيعها كمنتج SaaS جاهز قبل ربط المحركات الحقيقية والدفع والاستضافة الدائمة. الطريق الأسرع للربح هو بيع **تدقيق يدوي + Fix Sprint** الآن، ثم تحويله لاشتراك.

---

## ١. قرارات قبل ما تنشر

| القرار | التوصية | ملاحظات |
| --- | --- | --- |
| الدومين | `shortlist.ai` أو `getshortlist.com` أو `shortlistlocal.com` | تأكد إنه متاح ومش مسجل علامة تجارية. `.ai` غالي غالبًا؛ `.com` أفضل للثقة. |
| البريد | `hello@`, `sales@`, `support@` | Google Workspace أو Zoho Mail. |
| الكيان | شركة/فريلانس + طريقة فوترة | تحتاجه لبوابات الدفع والفواتير. |
| السوق الأول | القاهرة + دبي (عيادات أسنان/جلدية) أو وكالات | اختار سوق واحد لأول ٣٠ يوم. |
| العرض | فحص مجاني → تقرير → مكالمة ١٥ دقيقة → Fix Sprint | أبسط عرض يبيع من غير كود إضافي. |
| اللغة | عربي RTL + إنجليزي | الموقع جاهز بالنسختين. |

**لا تطلق قبل ما تحدد:**
- مين عميلك الأول بالاسم؟ (نوع النشاط + المدينة)
- إيه اللي هتقوله في أول ١٥ ثانية؟
- إيه السعر اللي هتعرضه؟ (ابدأ بـ $99–$499 للخدمة اليدوية)
- مين هيرد على الرسائل والمكالمات؟ (أنت في البداية)

---

## ٢. اللي هيتنشر بالضبط

| الملف | الرابط بعد النشر | الحالة |
| --- | --- | --- |
| Landing EN | `/` | جاهز |
| Landing AR | `/ar` | جاهز |
| Free scan | `/audit` | جاهز (Demo) |
| Dashboard | `/app` | جاهز (Demo data) |
| API health | `/api/health` | جاهز |
| Scan API | `POST /api/scan` | جاهز (Demo engine) |
| Fix API | `POST /api/generate-fix` | جاهز |

الموقع كله متوافق مع الموبايل، واتعمل له QA على ٣٩٠px و١٤٤٠px بدون أخطاء Console.

---

## ٣. النشر على Vercel — خطوة بخطوة

### ٣.١ جهّز الريبو

```powershell
cd D:\sass
git status
git add .
git commit -m "Shortlist launch build"
```

لو مفيش Remote:

```powershell
git remote add origin https://github.com/YOUR-USERNAME/shortlist.git
git branch -M main
git push -u origin main
```

### ٣.٢ اربط Vercel

**من الموقع:**
1. افتح <https://vercel.com/new>.
2. Import الريبو.
3. Framework Preset: **Other**.
4. Build Command: **اتركه فاضي**.
5. Output Directory: **`public`** (لو Vercel سأل).
6. Deploy.

**أو من الـ CLI:**

```powershell
npx vercel
npx vercel --prod
```

### ٣.٣ الدومين

من **Project → Settings → Domains**:

- أضف `shortlist.ai` و`www.shortlist.ai`.
- لو الدومين على Cloudflare/Namecheap:
  - Apex: `A 76.76.21.21`
  - `www`: `CNAME cname.vercel-dns.com`
- أو غيّر Nameservers لـ Vercel.
- استنى شهادة SSL تتفعل (٥–٣٠ دقيقة عادة).

### ٣.٤ Environment Variables

من **Settings → Environment Variables**:

| المتغير | مطلوب؟ | الاستخدام |
| --- | --- | --- |
| `LEAD_WEBHOOK_URL` | اختياري لكن مُوصى به | يبعت كل فحص مكتمل لـ Make/Zapier/Google Sheets/CRM. |
| `GEMINI_API_KEY` | لاحقًا | للمحرك الحي. غير مستخدم في الديمو. |
| `OPENAI_API_KEY` | لاحقًا | للمحرك الحي. |
| `PERPLEXITY_API_KEY` | لاحقًا | للمحرك الحي. |

بعد إضافة أي متغير: **Redeploy**.

### ٣.٥ تحقق بعد النشر

```powershell
Invoke-RestMethod https://YOUR-DOMAIN/api/health

$body = @{
  businessName = "Glow Med Spa"
  website      = "https://glowmedspa.com"
  category     = "Med spa"
  city         = "Dubai"
  country      = "UAE"
  email        = "owner@glowmedspa.com"
} | ConvertTo-Json

$r = Invoke-RestMethod -Uri "https://YOUR-DOMAIN/api/scan" `
  -Method Post -ContentType "application/json" -Body $body

$r.audit | Select-Object businessName, score, promptsWon, totalPrompts
```

افتح وتأكد من:
- `/` و`/ar` و`/audit` و`/app`
- ٤٠٤ صفحة مخصصة
- الفحص على الموبايل
- تبديل اللغة عربي/إنجليزي
- مفيش أخطاء في Console

---

## ٤. استقبال العملاء من أول يوم

### ٤.١ Webhook مجاني بـ Make.com

1. اعمل حساب Make مجاني.
2. Scenario جديد: **Webhook → Google Sheets → Add a Row**.
3. انسخ Webhook URL.
4. حطه في Vercel كـ `LEAD_WEBHOOK_URL`.
5. اعمل فحص تجريبي وتأكد إن الصف وصل.

**الأعمدة المقترحة في Google Sheets:**
`التاريخ | الاسم | الإيميل | النشاط | المدينة | الدولة | الدرجة | عدد الأسئلة الرابحة | أقوى منافس | مصدر`

### ٤.٢ بديل: Google Apps Script

```javascript
function doPost(e) {
  const sheet = SpreadsheetApp.openById('SHEET_ID').getSheetByName('Leads');
  const d = JSON.parse(e.postData.contents);
  sheet.appendRow([
    new Date(), d.businessName, d.email, d.category, d.city,
    d.country, d.score, d.promptsWon, d.topCompetitor
  ]);
  return ContentService.createTextOutput('ok');
}
```

Deploy كـ Web App، Access: **Anyone**. حط الرابط في `LEAD_WEBHOOK_URL`.

### ٤.٣ الحجز والمكالمات

- اعمل حساب **Cal.com** مجاني.
- غيّر أزرار "Talk to us" من `mailto:` لرابط الحجز.
- مدة المكالمة: ١٥ دقيقة.
- الأسئلة: إيه أهم خدمة؟ مين المنافس؟ مين بيدير التسويق؟ إيه الميزانية الشهرية؟
- ابعت تأكيد + رابط التقرير قبل المكالمة.

### ٤.٤ واتساب بيزنس

- رقم مخصص للشغل.
- رسالة ترحيب فيها رابط الفحص.
- رد سريع خلال ساعة في وقت العمل.
- احفظ الـ Opt-out: أي حد يقول "مش مهتم" متبعتلهوش تاني.

### ٤.٥ الموافقة والخصوصية

- ضيف Checkbox: "أوافق على التواصل بخصوص التقرير".
- ضيف رابط سياسة الخصوصية.
- اذكر إن البيانات: اسم النشاط، الموقع، النشاط، المدينة، الدولة، الإيميل، نتيجة الفحص.
- متبعتش إيميلات تسويقية بدون موافقة.
- وفّر طريقة لحذف البيانات: `privacy@`.

---

## ٥. التحليلات والقياس

اختار واحدة:

| الأداة | التكلفة | ليه |
| --- | --- | --- |
| Vercel Analytics | ضمن الخطة | سرعة + زوار، بدون Cookies معقدة. |
| Plausible | ~$9/شهر | خفيف، GDPR-friendly. |
| GA4 | مجاني | أحداث وتقارير، لكن أعقد. |
| Microsoft Clarity | مجاني | Heatmaps + تسجيل جلسات. |

**أحداث لازم تتقاس:**

- `scan_start`
- `scan_complete`
- `report_view`
- `cta_click` (مع المكان)
- `booking_click`
- `whatsapp_click`
- `pricing_view`
- `language_switch`

**Search Console + Bing Webmaster:**
- أضف الدومين.
- ارفع `sitemap.xml`.
- راقب الكلمات: "AI visibility", "ChatGPT local SEO", "GEO", "أفضل عيادة أسنان".

**UptimeRobot:** راقب `/api/health` كل ٥ دقائق.

---

## ٦. SEO والظهور العضوي

### ٦.١ أساسيات

- [ ] Title + Meta Description لكل صفحة.
- [ ] OG Image 1200×630.
- [ ] Canonical URLs.
- [ ] `hreflang` بين EN/AR.
- [ ] `robots.txt`.
- [ ] `sitemap.xml`.
- [ ] Schema `Organization` + `SoftwareApplication` على الصفحة الرئيسية.
- [ ] سرعة < ٣ ثواني على 4G.
- [ ] صور WebP + Alt text.

### ٦.٢ محتوى أول ٣٠ يوم

١. "ليه ChatGPT بيرشح ١.٢٪ بس من الشركات؟" — بيانات SOCi.
٢. "٣ إشارات ثقة بيقرأها الذكاء الاصطناعي قبل ما يرشحك".
٣. "إزاي تعرف إن عيادتك ظاهرة في ChatGPT — خطوة بخطوة".
٤. "الفرق بين SEO وGEO بالعربي".
٥. "Checklist: ١٢ سؤال لازم تسألهم لـ AI عن عيادتك".
٦. "أخطاء Schema بتخلي AI يتجاهل نشاطك".
٧. "إزاي تجمع ٢٠ تقييم حقيقي في ٣٠ يوم".
٨. "دراسة: أشهر عيادات الأسنان في القاهرة على ChatGPT".
٩. "دليل وكالات التسويق: ضيف GEO لريتينر عملائك".
١٠. "أسعار GEO في ٢٠٢٦: إيه المعقول؟".

### ٦.٣ صفحات برمجية (Programmatic SEO)

- Template: `/ai-visibility/[city]/[category]`
- مثال: `/ai-visibility/cairo/dental`
- المحتوى لازم يكون **فريد**: عدد العيادات المفحوصة، متوسط الدرجة، أكثر ٣ منافسين ظهورًا، ٣ نصائح.
- ابدأ بـ ٢٠–٥٠ صفحة، مش ٥٠٠.
- اضيف `ItemList` schema وCTA للفحص.
- متعملش صفحات مكررة أو Doorway pages.

### ٦.٤ Google Business Profile لـ Shortlist

- اعمل Profile لنشاطك.
- اختار Category: "Marketing agency" أو "Internet marketing service".
- انشر تحديثات أسبوعية.
- اطلب تقييمات من أول عملاء حقيقيين فقط — ممنوع Fake.

---

## ٧. الثقة والالتزام القانوني

- [ ] **Privacy Policy**: البيانات المجمعة، الغرض، مدة الاحتفاظ، الأطراف الثالثة (Vercel، Webhook، Analytics)، حقوق المستخدم، طريقة الحذف.
- [ ] **Terms of Service**: وصف الخدمة، عدم ضمان ترتيب معين في AI، الدفع، الاسترداد، حدود المسؤولية، القانون الحاكم.
- [ ] **Cookie Notice** لو بتستخدم GA4/Clarity.
- [ ] **Refund Policy** واضحة.
- [ ] **Data Processing Agreement** للوكالات.
- [ ] ممنوع: شهادات وهمية، شعارات عملاء لم تشتغل معهم، أرقام مبالغ فيها.
- [ ] كل شاشة Demo عليها Label واضح: "Demo data" أو "Sample report".

**ملاحظة:** دي قوالب توجيهية وليست استشارة قانونية. راجع محامي قبل الإطلاق التجاري.

---

## ٨. الدفع

| الخيار | مناسب لـ | ملاحظات |
| --- | --- | --- |
| Paddle | عالمي، Merchant of Record | يتولى الضرائب والفوترة. |
| Lemon Squeezy | عالمي، سهل | Merchant of Record. |
| Stripe | لو عندك كيان/حساب مؤهل | تحكم أكبر، ضرائب على عاتقك. |
| Paymob | مصر | بطاقات ومحافظ محلية. |
| تحويل بنكي/فودافون كاش | أول ١٠ عملاء | أسرع بداية، لكن نظّم الفواتير. |

**خطة البداية:**
1. أول ١٠ عملاء: فاتورة يدوية + تحويل.
2. بعد أول ١٠: فعّل Paddle/Lemon Squeezy.
3. اعمل ٣ خطط: Starter $49 / Growth $129 / Agency $299.
4. خصم سنوي ٢٠٪.
5. Fix Sprint من $499.

---

## ٩. قائمة فحص قبل الإطلاق (٣٠ دقيقة)

### الموقع
- [ ] كل الصفحات تفتح على ٣٩٠px و٧٦٨px و١٤٤٠px.
- [ ] مفيش Horizontal Scroll.
- [ ] Nav mobile شغال.
- [ ] تبديل اللغة بيحافظ على الصفحة والحالة.
- [ ] الأيقونات ظاهرة بعد تبديل اللغة.
- [ ] ٤٠٤ صفحة شغالة.
- [ ] Favicon ظاهر.
- [ ] مفيش Console Errors.

### الفحص والـ API
- [ ] Form validation شغال.
- [ ] `POST /api/scan` بيرجع ١٢ سؤال و٥ محركات.
- [ ] النتيجة ثابتة لنفس النشاط (Deterministic).
- [ ] Webhook بيوصل.
- [ ] `POST /api/generate-fix` بيرجع Schema صحيح.
- [ ] `/api/health` شغال.

### التحويل
- [ ] كل CTA بيوصل لمكانه.
- [ ] رابط الحجز شغال.
- [ ] واتساب شغال.
- [ ] الإيميل بيترد عليه.
- [ ] الـ OG preview ظاهر صح على LinkedIn/WhatsApp/Twitter.

### الثقة
- [ ] Demo labels واضحة.
- [ ] Privacy + Terms.
- [ ] مفيش أرقام أو شهادات غير حقيقية.
- [ ] الأسعار متسقة في كل الصفحات.

### التقني
- [ ] HTTPS.
- [ ] Domain redirect من `www` للـ apex أو العكس.
- [ ] Analytics events.
- [ ] UptimeRobot.
- [ ] Backup/Export للبيانات.
- [ ] `robots.txt` + `sitemap.xml`.

---

## ١٠. يوم الإطلاق

**الصبح:**
- انشر بوست LinkedIn شخصي: "بنيت أداة بتقولك إذا كان ChatGPT بيرشح نشاطك — جرّبها مجانًا".
- ابعت لـ ٢٠ شخص تعرفهم شخصيًا، واطلب رأيهم مش شراء.
- انشر في ٢–٣ جروبات متخصصة (بإذن الأدمن).
- فعّل Clarity وسجّل أول ١٠ جلسات.

**بالليل:**
- راجع الـ Funnel: كام زائر؟ كام فحص؟ كام إيميل؟ كام حجز؟
- صلّح أكبر ٣ مشاكل UX.
- ابعت تقرير شخصي لأول ٥ مستخدمين.

**ممنوع:**
- متقولش "مضمون".
- متعملش Fake urgency.
- متبعتش Bulk WhatsApp/Email بدون موافقة.

---

## ١١. أول ٧ أيام

| اليوم | المهمة |
| --- | --- |
| ١ | نشر + ٢٠ رسالة شخصية + ٥ مكالمات |
| ٢ | ٢٠ رسالة + تحليل أول ١٠ فحوصات |
| ٣ | نشر مقال + ٢٠ رسالة + ٣ مكالمات |
| ٤ | ٢٠ رسالة + تحسين صفحة الفحص |
| ٥ | ٢٠ رسالة + ١ وكالة |
| ٦ | محتوى + مراجعة الأرقام |
| ٧ | ملخص أسبوعي + خطة الأسبوع الجاي |

---

## ١٢. الميزانية

| البند | شهريًا |
| --- | --- |
| الدومين | ~$1 (سنوي $12) |
| Vercel | $0 |
| البريد (Zoho) | $0–$6 |
| Cal.com | $0 |
| Make.com | $0 |
| Plausible | $0–$9 |
| Canva | $0–$13 |
| Clarity | $0 |
| إعلانات اختبارية | $0–$50 |
| **الإجمالي** | **$0–$80** |

أول ٣٠ يوم: متصرفش على إعلانات قبل ما تعرف CAC من الـ Outbound.

---

## ١٣. المخاطر وخطة التعامل

| الخطر | التعامل |
| --- | --- |
| العميل فاكر إن الديمو منتج حقيقي | Demo label + توضيح في المكالمة + بيع خدمة يدوية. |
| وعد بترتيب معين في AI | قول بوضوح: "بنصلّح الإشارات ونقيس، مش بنضمن إجابة". |
| تغير محركات AI | راقب أسبوعيًا + ركّز على إشارات الثقة الثابتة. |
| Churn عالي | Onboarding قوي + تقرير شهري + Fix Sprint. |
| بيانات حساسة | اجمع أقل قدر + موافقة + حذف عند الطلب. |
| منافسة عالية | ركّز على التنفيذ المحلي والسعر واللغة العربية. |

---

## ١٤. مصادر مفيدة

- BrightLocal — Local Consumer Review Survey 2026: 45% من المستهلكين استخدموا AI للترشيحات المحلية.
- SOCi — Local Visibility Index 2026: ChatGPT يرشح 1.2% من المواقع مقابل 35.9% في Google 3-Pack.
- Market Decipher — GEO Market 2026: ~$1.09B بحلول 2026 ونمو ~40% سنويًا (توقعات vendors، خدها بحذر).
- Vercel Docs — Deployments & Domains.
- Google Search Central — SEO starter guide.

---

## ١٥. أول ٣ حاجات تعملها النهاردة

1. اشترِ الدومين واربطه بـ Vercel.
2. فعّل `LEAD_WEBHOOK_URL` على Google Sheets.
3. ابعت أول ١٠ رسائل واتساب لعيادات في منطقتك — بنص من `sales-scripts-ar.md`.

**بعد كده:** افتح `growth-playbook-ar.md` وامشي على خطة أول ١٠٠ عميل.
