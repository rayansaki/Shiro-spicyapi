/**
 * Picture arrows: pressing the right arrow on the newest SpicyAPI picture of a message makes a new
 * version of it. Plain logic with no SillyTavern or browser dependency, so it can be tested.
 */

import { FRAMES, normalizeFrame } from './persona.js';

/** The index of the picture a message shows now (SillyTavern stores it as `extra.media_index`). */
export function shownIndex(message) {
    const media = message?.extra?.media;
    if (!Array.isArray(media) || !media.length) return -1;
    const index = message.extra.media_index;
    return Number.isInteger(index) && index >= 0 && index < media.length ? index : 0;
}

/** True for a picture this extension made: marked on the picture itself, or on its message. */
export function isSpicyPicture(message, item) {
    if (!item || typeof item !== 'object') return false;
    const type = String(item.type || 'image');
    if (type !== 'image') return false;
    if (item.spicyapi_task) return true;
    const extra = message?.extra;
    return Boolean(extra?.spicyapi || extra?.spicyapi_picture) && (item.source === undefined || item.source === 'generated');
}

/**
 * The picture a right-arrow press should make a new version of, or null when the arrow should
 * behave normally: another direction, not on the newest item, or not a SpicyAPI picture.
 * @returns {{item: object, index: number} | null}
 */
export function retryTarget(message, direction) {
    if (direction !== 'right') return null;
    const media = message?.extra?.media;
    const index = shownIndex(message);
    if (index < 0 || index !== media.length - 1) return null;
    const item = media[index];
    return isSpicyPicture(message, item) ? { item, index } : null;
}

/**
 * Who was in the picture, for "Include Persona?". Pictures made since 0.2.0-shiro.5 record it;
 * for older ones, a prompt that mentions Image 2 had the user in it.
 */
export function retryFrame(item) {
    const recorded = normalizeFrame(item?.spicyapi_frame);
    if (recorded) return recorded;
    return /\bimage\s*2\b/i.test(String(item?.title || '')) ? FRAMES.BOTH : FRAMES.CHARACTER;
}
