/**
 * Notes about the picture tool, and carrying other extensions' one-off notes over to the reply
 * after a background picture. Plain logic with no SillyTavern or browser dependency, so it can be
 * tested under Node.
 */

import { FRAMES, normalizeFrame, readFrameLine } from './persona.js';

/** Later replies while the cooldown (or today's limit for automatic pictures) would refuse a picture. */
export const COOLDOWN_NOTE = '[A picture was shown recently. Do not call the picture tool in this reply.]';

/**
 * The note for the reply right after a background picture. It carries the picture prompt, because
 * the AI cannot see it otherwise (no tool-call box, the picture is hidden from it and its caption
 * is never sent), so the reply can reach the moment the picture shows.
 * @param {{prompt?: string, includePersona?: boolean, frame?: string, charName?: string, userName?: string}} parts
 */
export function followUpNote({ prompt = '', includePersona = false, frame, charName = '', userName = '' } = {}) {
    const description = readFrameLine(String(prompt ?? '')).prompt.replace(/\s+/g, ' ').trim();
    let shows = '';
    if (description) {
        let who = '';
        if (includePersona && charName) {
            who = normalizeFrame(frame) === FRAMES.BOTH && userName
                ? ` (Image 1 is ${charName}; Image 2 is ${userName}.)`
                : ` (Image 1 is ${charName}.)`;
        }
        shows = ` It shows: ${description}${who}`;
    }
    return `[A picture of this moment is being made and will appear above your reply.${shows} Continue the story from here so that it reaches the moment the picture shows, keeping the details consistent with it. Do not call the picture tool again in this reply, and do not describe the picture or mention it.]`;
}

/**
 * A copy of the notes extensions have added to the prompt (SillyTavern's extension prompts), left
 * out the keys given. Taken when the AI calls the picture tool.
 * @param {Record<string, any>} prompts SillyTavern's extension prompts: key → {value, position, depth, scan, role, filter}
 * @param {Iterable<string>} excludeKeys
 */
export function snapshotPrompts(prompts, excludeKeys = []) {
    const exclude = new Set(excludeKeys);
    const copy = {};
    if (!prompts || typeof prompts !== 'object') return copy;
    for (const [key, entry] of Object.entries(prompts)) {
        if (exclude.has(key) || !entry || typeof entry !== 'object') continue;
        if (!String(entry.value ?? '').trim()) continue;
        copy[key] = { ...entry };
    }
    return copy;
}

/**
 * The notes from the copy that are gone now. SillyTavern deletes one-off notes (`/inject …
 * ephemeral=true`, used for example by Guided Generations) when the request that made the picture
 * ends, before the reply after it is asked for. Notes still in place are left alone.
 * @returns {Array<[string, object]>}
 */
export function promptsToRestore(snapshot, current) {
    const now = current && typeof current === 'object' ? current : {};
    return Object.entries(snapshot || {}).filter(([key]) => !String(now[key]?.value ?? '').trim());
}

/**
 * Identifies the message a reply follows, so a swipe or regenerate of the reply after a background
 * picture can be recognised later (also after a reload). Adding the picture to that message changes
 * neither its date nor its text, so the key stays the same.
 */
export function anchorKey(message) {
    if (!message || typeof message !== 'object') return '';
    return `${message.send_date ?? ''}|${message.is_user ? 1 : 0}|${String(message.mes ?? '').length}`;
}

/**
 * The saved record of the reply after a background picture, when the generation starting now
 * replaces that reply (a swipe or regenerate), otherwise null. Works whether SillyTavern has
 * already removed the old reply (regenerate) or not (swipe).
 * @param {{anchor?: string}} record
 * @param {any[]} chat
 */
export function followUpRecordFor(record, chat) {
    if (!record?.anchor || !Array.isArray(chat) || !chat.length) return null;
    const last = chat[chat.length - 1];
    const previous = chat.length > 1 ? chat[chat.length - 2] : null;
    if (anchorKey(last) === record.anchor) return record;
    if (previous && anchorKey(previous) === record.anchor && last && !last.is_user && !last.is_system) return record;
    return null;
}

/** The one-off notes to keep in the record: plain values only (no filter functions). */
export function storablePrompts(entries) {
    const copy = {};
    for (const [key, entry] of entries || []) {
        if (!entry || !String(entry.value ?? '').trim()) continue;
        copy[key] = { value: String(entry.value), position: entry.position, depth: entry.depth, scan: Boolean(entry.scan), role: entry.role };
    }
    return copy;
}
