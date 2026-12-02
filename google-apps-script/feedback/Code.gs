/**
 * Grammar Quest feedback endpoint.
 * Attach this script to the existing Google Form using Extensions > Apps Script.
 * Deploy it as a web app that executes as the form owner.
 */
function doPost(e) {
  const requestId = String((e && e.parameter && e.parameter.requestId) || '');

  try {
    const data = (e && e.parameter) || {};
    const name = String(data.name || '').trim().slice(0, 120);
    const email = String(data.email || '').trim().slice(0, 254);
    const comments = String(data.comments || '').trim().slice(0, 5000);
    const screens = (e && e.parameters && e.parameters.screens) || [];

    // Silently accept honeypot submissions without adding them to the form.
    if (String(data.website || '').trim()) {
      return feedbackResultPage_(requestId, true);
    }

    if (!requestId || !email || !comments || !/^\S+@\S+\.\S+$/.test(email)) {
      throw new Error('Required feedback fields are missing or invalid.');
    }

    const form = FormApp.getActiveForm();
    if (!form) throw new Error('This script must be bound to the feedback form.');

    const nameItem = findFeedbackItem_(form, 'Your name', FormApp.ItemType.TEXT).asTextItem();
    const emailItem = findFeedbackItem_(form, 'Your email', FormApp.ItemType.TEXT).asTextItem();
    const screensItem = findFeedbackItem_(
      form,
      'Which Grammar Quest screens have you used?',
      FormApp.ItemType.CHECKBOX,
    ).asCheckboxItem();
    const commentsItem = findFeedbackItem_(
      form,
      'Did you experience any bugs, crashes or UI issues? Do you have any suggestions?',
      FormApp.ItemType.PARAGRAPH_TEXT,
    ).asParagraphTextItem();

    const response = form.createResponse();
    if (name) response.withItemResponse(nameItem.createResponse(name));
    response.withItemResponse(emailItem.createResponse(email));
    if (screens.length) response.withItemResponse(screensItem.createResponse(screens));
    response.withItemResponse(commentsItem.createResponse(comments));
    response.submit();

    return feedbackResultPage_(requestId, true);
  } catch (error) {
    console.error(error);
    return feedbackResultPage_(requestId, false);
  }
}

function findFeedbackItem_(form, title, itemType) {
  const item = form.getItems(itemType).find(function (candidate) {
    return candidate.getTitle().trim() === title;
  });
  if (!item) throw new Error('Feedback form question not found: ' + title);
  return item;
}

function feedbackResultPage_(requestId, ok) {
  const message = JSON.stringify({
    type: 'gq-feedback-result',
    requestId: requestId,
    ok: ok,
  }).replace(/</g, '\\u003c');
  const html = '<!doctype html><html><body><script>' +
    'window.parent.postMessage(' + message + ', "*");' +
    '</script></body></html>';

  return HtmlService.createHtmlOutput(html)
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
