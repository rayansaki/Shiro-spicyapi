import test from 'node:test';
import assert from 'node:assert/strict';

import { FRAMES, normalizeFrame, readFrameLine, withFrameLine } from '../src/persona.js';

test('the tool values and line labels are understood', () => {
    assert.equal(normalizeFrame('character'), FRAMES.CHARACTER);
    assert.equal(normalizeFrame('character_and_user'), FRAMES.BOTH);
    assert.equal(normalizeFrame('Character and User'), FRAMES.BOTH);
    assert.equal(normalizeFrame('user_pov'), FRAMES.POV);
    assert.equal(normalizeFrame('user pov'), FRAMES.POV);
    assert.equal(normalizeFrame('something else'), null);
    assert.equal(normalizeFrame(undefined), null);
});

test('the IN FRAME line is read and removed', () => {
    assert.deepEqual(readFrameLine('IN FRAME: character and user\nThe woman from Image 1 sits.'), {
        frame: FRAMES.BOTH,
        prompt: 'The woman from Image 1 sits.',
    });
    assert.deepEqual(readFrameLine('IN FRAME: user pov\nHis hands rest on the table.'), {
        frame: FRAMES.POV,
        prompt: 'His hands rest on the table.',
    });
    assert.deepEqual(readFrameLine('**In frame:** character\n\nA café.'), { frame: FRAMES.CHARACTER, prompt: 'A café.' });
});

test('the line is read even when the line break was lost', () => {
    assert.deepEqual(readFrameLine('IN FRAME: character and user The woman from Image 1 laughs.'), {
        frame: FRAMES.BOTH,
        prompt: 'The woman from Image 1 laughs.',
    });
    assert.deepEqual(readFrameLine('IN FRAME: user pov (Rayan\'s face not visible) Her hand in his.'), {
        frame: FRAMES.POV,
        prompt: 'Her hand in his.',
    });
});

test('a prompt without the line is left alone', () => {
    assert.deepEqual(readFrameLine('A woman in her late twenties, in frame of a doorway.'), {
        frame: null,
        prompt: 'A woman in her late twenties, in frame of a doorway.',
    });
    assert.deepEqual(readFrameLine(''), { frame: null, prompt: '' });
});

test('the editor shows the line on top, and it reads back the same', () => {
    const text = withFrameLine(FRAMES.BOTH, 'The woman from Image 1.');
    assert.equal(text, 'IN FRAME: character and user\nThe woman from Image 1.');
    assert.deepEqual(readFrameLine(text), { frame: FRAMES.BOTH, prompt: 'The woman from Image 1.' });
    assert.equal(withFrameLine('nonsense', 'x'), 'IN FRAME: character\nx');
});
