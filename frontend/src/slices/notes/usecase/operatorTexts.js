import { INFO_TEXT_KEY } from '@/slices/info/framework/api/infoGateway.js';

/** Texts of the operator (tab "Info") as fixed entries of the notes tree; only ADMIN sees them. */
export const OPERATOR_TEXTS = Object.freeze([
    { key: INFO_TEXT_KEY.IN_WORK, title: 'TODO (In Arbeit)', todoForm: true, removable: false },
    { key: INFO_TEXT_KEY.PATCH_NOTES, title: 'Patchnotes', todoForm: false, removable: true },
]);

export const operatorText = (key) => OPERATOR_TEXTS.find((entry) => entry.key === key) ?? null;
