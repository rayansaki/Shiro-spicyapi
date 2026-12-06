import test from 'node:test';
import assert from 'node:assert/strict';

import { FRAMES } from '../src/persona.js';
import { isSpicyPicture, retryFrame, retryTarget, shownIndex } from '../src/retry.js';

const picture = (extra = {}) => ({ url: 'a.png', type: 'image', title: 'A woman in her late twenties.', source: 'generated', ...extra });
const message = (media, index, extra = {}) => ({ is_user: false, mes: '', extra: { media, media_index: index, media_display: 'gallery', ...extra } });

test('the right arrow on the newest SpicyAPI picture makes a new version', () => {
    const marked = message([picture({ spicyapi_task: 'job_1' })], 0);
    assert.equal(retryTarget(marked, 'right')?.index, 0);
    const two = message([picture({ spicyapi_task: 'job_1' }), picture({ spicyapi_task: 'job_2' })], 1);
    assert.equal(retryTarget(two, 'right')?.index, 1);
});

test('other presses are left to SillyTavern', () => {
    const two = message([picture({ spicyapi_task: 'job_1' }), picture({ spicyapi_task: 'job_2' })], 0);
    assert.equal(retryTarget(two, 'right'), null, 'not on the newest picture');
    assert.equal(retryTarget(message([picture({ spicyapi_task: 'job_1' })], 0), 'left'), null, 'left arrow');
    assert.equal(retryTarget(message([{ url: 'x.png', type: 'image', title: 'sd', source: 'generated' }], 0), 'right'), null, 'not a SpicyAPI picture');
    assert.equal(retryTarget(message([{ url: 'v.mp4', type: 'video', spicyapi_task: 'job_3' }], 0, { spicyapi: {} }), 'right'), null, 'a video');
    assert.equal(retryTarget({ extra: {} }, 'right'), null, 'no media');
});

test('pictures made before the marker are recognised by their message', () => {
    assert.equal(isSpicyPicture({ extra: { spicyapi: { taskId: 'old' } } }, picture()), true);
    assert.equal(isSpicyPicture({ extra: { spicyapi_picture: { taskId: 'old' } } }, picture()), true);
    assert.equal(isSpicyPicture({ extra: { spicyapi: {} } }, picture({ source: 'upload' })), false);
});

test('a missing picture index counts as the first picture', () => {
    assert.equal(shownIndex({ extra: { media: [picture()] } }), 0);
    assert.equal(shownIndex({ extra: { media: [] } }), -1);
});

test('a new version keeps who was in the picture', () => {
    assert.equal(retryFrame(picture({ spicyapi_frame: 'user_pov' })), FRAMES.POV);
    assert.equal(retryFrame(picture({ title: 'The woman from Image 1 and the man from Image 2 sit.' })), FRAMES.BOTH);
    assert.equal(retryFrame(picture()), FRAMES.CHARACTER);
});
