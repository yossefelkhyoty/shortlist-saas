/**
 * Schema.org (JSON-LD) and Review Template Generator
 */

function generateSchema(payload) {
  payload = payload || {};
  const category = (payload.category || 'Local Business').trim();
  const businessName = (payload.businessName || 'My Business').trim();
  const city = (payload.city || 'Cairo').trim();
  const country = (payload.country || 'Egypt').trim();
  const website = (payload.website || 'https://example.com').trim();
  const phone = (payload.phone || '+20 100 000 0000').trim();

  let schemaType = 'LocalBusiness';
  if (/dent/i.test(category)) schemaType = 'Dentist';
  else if (/med|spa|clinic|dermatology/i.test(category)) schemaType = 'MedicalBusiness';
  else if (/law|attorney|legal/i.test(category)) schemaType = 'LegalService';
  else if (/home|plumb|roof|hvac/i.test(category)) schemaType = 'HomeAndConstructionBusiness';

  return {
    "@context": "https://schema.org",
    "@type": schemaType,
    "name": businessName,
    "description": `Premier ${category} in ${city}, ${country}. Recommended for exceptional service and trusted client results.`,
    "url": website.startsWith('http') ? website : `https://${website}`,
    "telephone": phone,
    "address": {
      "@type": "PostalAddress",
      "addressLocality": city,
      "addressCountry": country
    },
    "geo": {
      "@type": "GeoCoordinates",
      "latitude": country === 'Egypt' ? "30.0444" : "25.2048",
      "longitude": country === 'Egypt' ? "31.2357" : "55.2708"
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
}

function generateReviewTemplate(payload) {
  payload = payload || {};
  const businessName = payload.businessName || 'My Business';
  const service = payload.service || 'الخدمة';

  return {
    smsTemplateAr: `شكراً لزيارتك لـ ${businessName}! رأيك يهمنا جداً، لو عجبتك تجربة ${service} ياريت تدعمنا بتقييم على جوجل برابط: https://g.page/r/your-link`,
    smsTemplateEn: `Thank you for visiting ${businessName}! Loved your ${service}? Help others find us on Google: https://g.page/r/your-link`
  };
}

module.exports = {
  generateSchema,
  generateReviewTemplate
};
