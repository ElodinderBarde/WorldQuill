// Pure rules of the support messages.

export const MAX_MESSAGE_LENGTH = 2000;
const QUOTE_LENGTH = 120;

/** The page with the support panel; the navigation button and the Info page lead here. */
export const SUPPORT_ROUTE = '/chat-manager';

/** Query parameter: conversation that the panel opens (ADMIN), and the feedback text that the answer quotes. */
export const SUPPORT_PARAM = { USER: 'supportUser', QUOTE: 'supportQuote' };

/** Link to the conversation with the author of a feedback entry, with the start of the entry as quote. */
export function supportLinkFor(userId, quotedText) {
    const params = new URLSearchParams({ [SUPPORT_PARAM.USER]: String(userId) });
    if (quotedText) params.set(SUPPORT_PARAM.QUOTE, quotedText);
    return `${SUPPORT_ROUTE}?${params.toString()}`;
}

/** Start of a new message that refers to a feedback entry: the first words of the entry in quotes. */
export function quoteDraft(quotedText) {
    const text = (quotedText ?? '').replace(/\s+/g, ' ').trim();
    if (!text) return '';
    const shortened = text.length > QUOTE_LENGTH ? `${text.slice(0, QUOTE_LENGTH)} …` : text;
    return `Zu deiner Meldung «${shortened}»:\n`;
}

/** The message comes from the other side (shown on the left, counts as unread for the reader). */
export const isFromOtherSide = (message, readerIsOperator) => message.fromAdmin !== readerIsOperator;

/** A message can be sent: text after trimming, not longer than the limit. */
export function canSend(text) {
    const trimmed = (text ?? '').trim();
    return trimmed.length > 0 && trimmed.length <= MAX_MESSAGE_LENGTH;
}
