/**
 * "Include Persona?": who is in a picture, as the AI says it. Plain logic with no SillyTavern or
 * browser dependency, so it can be tested under Node.
 *
 * - `character`: the character without the user (only the character avatar is sent).
 * - `character_and_user`: the user is visible too, face included; their persona avatar is sent as
 *   Image 2.
 * - `user_pov`: seen through the user's eyes; their face is never visible, so no second picture.
 */

export const FRAMES = Object.freeze({
    CHARACTER: 'character',
    BOTH: 'character_and_user',
    POV: 'user_pov',
});

export const FRAME_VALUES = Object.freeze([FRAMES.CHARACTER, FRAMES.BOTH, FRAMES.POV]);

// How each value is written on the "IN FRAME:" line of a prompt written by hand.
const LINE_LABELS = {
    [FRAMES.CHARACTER]: 'character',
    [FRAMES.BOTH]: 'character and user',
    [FRAMES.POV]: 'user pov',
};

/** A frame value from the tool or a line, or null when it is not one of the three. */
export function normalizeFrame(value) {
    const text = String(value ?? '').toLowerCase().replace(/[\s_-]+/g, ' ').trim();
    if (!text) return null;
    if (/\bpov\b|point of view/.test(text)) return FRAMES.POV;
    if (/\b(and|with)\b|[&+]/.test(text) && /\buser\b/.test(text)) return FRAMES.BOTH;
    if (/^(the )?character( only)?$/.test(text)) return FRAMES.CHARACTER;
    return null;
}

const FRAME_LINE = /^\s*[*_#>"'`]*\s*in[\s_-]*frame\s*[:=\-–—]\s*[*_"'`]*\s*(character\s*(?:and|&|\+|with)\s*(?:the\s+)?user|character_and_user|user[\s_-]*pov|pov|character(?:\s+only)?)\b[\s*_"'`.:;,\-–—)]*(?:\([^)\n]*\))?[\s*_"'`.:;,\-–—]*/i;

/**
 * Reads and removes an "IN FRAME: ..." line at the start of a prompt. Works whether or not the
 * line break survived, since the three values are fixed phrases.
 * @returns {{frame: string|null, prompt: string}} `frame` is null when there is no such line.
 */
export function readFrameLine(text) {
    const source = String(text ?? '');
    const match = FRAME_LINE.exec(source);
    if (!match) return { frame: null, prompt: source.trim() };
    return { frame: normalizeFrame(match[1]), prompt: source.slice(match[0].length).trim() };
}

/** A prompt with its "IN FRAME:" line on top, for the prompt editor. */
export function withFrameLine(frame, prompt) {
    const label = LINE_LABELS[normalizeFrame(frame) ?? FRAMES.CHARACTER];
    return `IN FRAME: ${label}\n${String(prompt ?? '').trim()}`;
}
