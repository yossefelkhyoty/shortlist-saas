/**
 * Fix & Optimization Generator Controller
 */
const { parseJsonBody, sendJson, sendError } = require('../utils/httpUtils');
const { generateSchema, generateReviewTemplate } = require('../services/schemaGenerator');

async function handleGenerateFix(req, res) {
  try {
    const payload = await parseJsonBody(req);
    const type = payload.type || 'schema';
    let result = {};

    if (type === 'schema') {
      const schemaData = generateSchema(payload);
      result = {
        format: 'application/ld+json',
        code: JSON.stringify(schemaData, null, 2)
      };
    } else if (type === 'review_template') {
      result = generateReviewTemplate(payload);
    } else {
      return sendError(res, 400, 'Unsupported fix type. Use "schema" or "review_template".');
    }

    return sendJson(res, 200, { success: true, result });
  } catch (err) {
    return sendError(res, 400, 'Error generating fix: ' + err.message);
  }
}

module.exports = {
  handleGenerateFix
};
