import test from 'node:test';
import assert from 'node:assert/strict';

import { COOLDOWN_NOTE, followUpNote, promptsToRestore, snapshotPrompts } from '../src/notes.js';

test('the follow-up note carries the picture prompt', () => {
    const note = followUpNote({ prompt: 'A 27-year-old woman  in a stone bathtub,\nsteam rising.' });
    assert.match(note, /^\[A picture of this moment is being made and will appear above your reply\. It shows: A 27-year-old woman in a stone bathtub, steam rising\. Continue the story from here so that it reaches the moment the picture shows/);
    assert.match(note, /Do not call the picture tool again in this reply, and do not describe the picture or mention it\.\]$/);
});

test('with Include Persona the note says which image is which', () => {
    const both = followUpNote({ prompt: 'The woman from Image 1 and the man from Image 2.', includePersona: true, frame: 'character_and_user', charName: 'Alice', userName: 'Rayan Nakano' });
    assert.match(both, /\(Image 1 is Alice; Image 2 is Rayan Nakano\.\)/);
    const pov = followUpNote({ prompt: 'POV looking down at the woman from Image 1.', includePersona: true, frame: 'user_pov', charName: 'Alice', userName: 'Rayan Nakano' });
    assert.match(pov, /\(Image 1 is Alice\.\)/);
    assert.doesNotMatch(followUpNote({ prompt: 'A woman.', charName: 'Alice' }), /Image 1 is/);
});

test('an IN FRAME line is not repeated in the note, and an empty prompt leaves out "It shows"', () => {
    assert.doesNotMatch(followUpNote({ prompt: 'IN FRAME: character\nA café.' }), /IN FRAME/);
    assert.doesNotMatch(followUpNote({ prompt: '' }), /It shows/);
    assert.equal(COOLDOWN_NOTE, '[A picture was shown recently. Do not call the picture tool in this reply.]');
});

test('one-off notes deleted since the picture call come back; notes still in place are left alone', () => {
    const atCall = {
        'SCRIPT_PROMPT_instruct': { value: '[Take the following into special consideration for your next message: skip to the late evening]', position: 1, depth: 0, scan: true, role: 1 },
        shuri_rulebook: { value: 'Where Alice stands now…', position: 1, depth: 0, scan: false, role: 1 },
        spicyapi_tool_note: { value: 'own note', position: 1, depth: 0, scan: false, role: 1 },
        empty: { value: '', position: 1, depth: 0, scan: false, role: 0 },
    };
    const snapshot = snapshotPrompts(atCall, ['spicyapi_tool_note']);
    assert.deepEqual(Object.keys(snapshot).sort(), ['SCRIPT_PROMPT_instruct', 'shuri_rulebook']);
    const now = {
        'SCRIPT_PROMPT_instruct': { value: '', position: 1, depth: 0, scan: true, role: 1 },
        shuri_rulebook: { value: 'Where Alice stands now (updated)…', position: 1, depth: 0, scan: false, role: 1 },
    };
    const restore = promptsToRestore(snapshot, now);
    assert.equal(restore.length, 1);
    assert.equal(restore[0][0], 'SCRIPT_PROMPT_instruct');
    assert.equal(restore[0][1].role, 1);
    assert.deepEqual(promptsToRestore(snapshot, {}).map(([key]) => key).sort(), ['SCRIPT_PROMPT_instruct', 'shuri_rulebook']);
});

import { anchorKey, followUpRecordFor, storablePrompts } from '../src/notes.js';

const msg = (extra = {}) => ({ is_user: false, is_system: false, mes: '', send_date: '2026-12-06T14:00:00.000Z', ...extra });

test('a swipe of the reply after a picture is recognised', () => {
    const anchor = msg({ mes: '', extra: { reasoning: 'thinking', media: [{ url: 'p.png' }] } });
    const reply = msg({ mes: 'The reply.', send_date: '2026-12-06T14:00:30.000Z' });
    const record = { anchor: anchorKey(anchor), note: '[A picture…]' };
    assert.equal(followUpRecordFor(record, [msg({ is_user: true, mes: 'hi', send_date: 'a' }), anchor, reply]), record, 'swipe: reply still there');
    assert.equal(followUpRecordFor(record, [msg({ is_user: true, mes: 'hi', send_date: 'a' }), anchor]), record, 'regenerate: reply already removed');
});

test('later replies, edits and other chats are not mistaken for it', () => {
    const anchor = msg({ is_user: true, mes: 'Rayan killed the engine.' });
    const record = { anchor: anchorKey(anchor), note: '[A picture…]' };
    const reply = msg({ mes: 'The reply.', send_date: 'b' });
    assert.equal(followUpRecordFor(record, [anchor, reply, msg({ is_user: true, mes: 'next', send_date: 'c' }), msg({ mes: 'later', send_date: 'd' })]), null);
    assert.equal(followUpRecordFor(record, [{ ...anchor, mes: 'edited text' }, reply]), null);
    assert.equal(followUpRecordFor(record, [anchor, msg({ is_system: true, mes: 'picture', send_date: 'e' })]), null, 'a picture message after the reply');
    assert.equal(followUpRecordFor({}, [anchor, reply]), null);
});

test('only plain values of the restored notes are kept', () => {
    const stored = storablePrompts([['SCRIPT_PROMPT_instruct', { value: '[Take the following…]', position: 1, depth: 0, scan: true, role: 1, filter: () => true }], ['empty', { value: '' }]]);
    assert.deepEqual(stored, { SCRIPT_PROMPT_instruct: { value: '[Take the following…]', position: 1, depth: 0, scan: true, role: 1 } });
});
