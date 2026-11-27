// Generic pure text functions.

export function truncate(text, maxLength, emptyText = '') {
    if (!text) return emptyText;
    return text.length > maxLength ? `${text.substring(0, maxLength)} ...` : text;
}

export function toOptions(values) {
    return (values || []).map((value) => ({ value, label: value }));
}
