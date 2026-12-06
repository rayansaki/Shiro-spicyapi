# Changelog

## 0.2.0-shiro.10 (Rayan's fork)

- "Make pictures in the background" is on by default and marked "(Recommended)", with a hover note on when to untick it. The original flow stays available as a fallback in case a SillyTavern update breaks background pictures.
- The progress popup for background pictures no longer shows "Stop waiting": nothing waits for the picture, so stopping would only lose it. The original flow, videos and pictures started by hand keep it.

## 0.2.0-shiro.9 (Rayan's fork)

- Background pictures: a swipe or regenerate of the reply after a picture gets the same picture note and the same one-off notes from other extensions as the original reply (before, it got the cooldown note). The extension saves a small record in the chat's data (which message the reply follows, the note, the restored one-off notes), so this also works after a reload. Only the latest picture's reply is remembered; no new picture is made on a swipe.

## 0.2.0-shiro.8 (Rayan's fork)

- Background pictures: the reply after a picture gets back other extensions' one-off notes from the request that made the picture (for example Guided Generations' guided response, or any `/inject … ephemeral=true`). SillyTavern deletes those when that request ends, so the reply used to be written without them. Notes still in place are left alone, and the restored ones are removed again afterwards.
- The note for that reply now carries the picture prompt ("It shows: …", plus which image is which with Include Persona), so the reply reaches the moment the picture shows instead of going another way.

## 0.2.0-shiro.7 (Rayan's fork)

- The picture tool is offered on every request again, including the reply after a background picture. Leaving it out of one request changed the front of the prompt and invalidated Gemini's whole prompt cache for that reply.
- Notes at the end of the prompt (as user messages, which keeps the cache) tell the AI when not to use the tool: after a background picture ("A picture of this moment is being made … Do not call the picture tool again in this reply …"), and on later replies while the cooldown or today's limit would refuse a picture ("A picture was shown recently. Do not call the picture tool in this reply."). The cooldown note applies with background pictures on or off.
- If the AI calls the tool anyway in the reply after a background picture, no second picture is made: the empty message is removed and the reply asked for once more; a second time, it stops with a notice.

## 0.2.0-shiro.6 (Rayan's fork)

- Background pictures: the one-off note for the reply after a picture is sent as a user message instead of a system message. Gemini (through OpenRouter) merges system messages into the system instruction at the front of the prompt, so the note invalidated the whole prompt cache on that reply.

## 0.2.0-shiro.5 (Rayan's fork)

- **Picture arrows make new versions.** The right arrow on the newest SpicyAPI picture of a message opens the prompt editor, filled in with that picture's prompt, and adds the new picture to the same message as its newest version; the arrows then move between versions. Other pictures, videos and arrow presses behave as before. Needs User Settings > Image Swipe Behavior set to "Roll over" (otherwise SillyTavern's own image generation answers the arrow; a notice says so once). New versions count as pictures made by hand: no effect on the automatic cooldown or daily limit.
- New pictures record their task and, with "Include Persona?", who was in them, so a new version keeps that. Older pictures: a prompt that mentions Image 2 is taken as including the user.
- Fix: Animate on a picture added to a reply (background pictures) no longer marks that reply as this extension's own message, which would have stopped the cooldown counting it.

## 0.2.0-shiro.4 (Rayan's fork)

- New setting **Make pictures in the background** (off by default; off keeps the previous behaviour exactly). When ticked, the picture tool is a stealth tool: no tool-call box is saved, the AI's next reply starts straight away (the tool is not offered for that reply), and the picture is added under the reasoning-only message that asked for it once it is ready, with the prompt as its caption. If that message is gone, or SillyTavern would send attached media to the model while "Let the AI see generated pictures and videos" is off, the picture gets its own hidden message after the reply instead. The AI is not told whether the picture worked.

## 0.2.0-shiro.3 (Rayan's fork)

- New setting **Include Persona?** (off by default; off keeps the previous behaviour exactly). When ticked, the AI says who is in each picture: the character, the character and the user, or the user's point of view. When the user is in it, the persona avatar is sent as Image 2 next to the character avatar (Image 1), and the prompt refers to each person by image rather than by name. Pictures started by hand get an "IN FRAME:" line at the top of the prompt, which can be changed before generating. Needs a picture model that takes several pictures, such as Seedream 5.5 · Image Editing; otherwise the picture is made from the character avatar only, with a notice.

## 0.2.0-shiro.2 (Rayan's fork)

- The cooldown for automatic pictures counts hidden replies too, so hiding messages (for example MemoryBooks' auto-hide) no longer blocks pictures long after the cooldown or lets them through too soon. Fixes spicyapi-ai/sillytavern-spicyapi#1.

## 0.2.0 (unreleased)

The AI can show a picture when the story calls for it. Off by default.

- A function tool, `spicyapi_generate_image`, that chat models with tool calling can call with a description of the scene. The panel shows whether SillyTavern's function calling is on and can turn it on.
- A reply tag for chat APIs without tool calling: `<pic prompt="...">` (the tag name can be changed) is removed from the reply and the picture is posted right after it. A neutral instruction for the model can be added to the prompt automatically or copied.
- Limits for automatic pictures: at most one every N replies per chat, a daily limit kept in the browser, and a choice to ask or skip above the confirmation amount. The per-run limit still applies, and automatic runs only make pictures, never videos.
- Tests for the tag parser, the cooldown and the daily limit.

## 0.1.0 (unreleased)

First version.

- `/spicy-img`, `/spicy-video` (text to video, or `image=last` to animate a picture), `/spicy-task` and `/spicy-balance`.
- Wand menu entries and an Animate button on pictures in the chat.
- Prompts can be written by the connected chat model from the current scene and edited before generating.
- Picture, text-to-video and image-to-video models loaded live from the SpicyAPI catalogue, with prices, content policy and per-model settings.
- Every run is quoted first; a confirmation amount and a hard per-run limit guard spending.
- Results are saved in SillyTavern and attached to the chat, hidden from the AI by default.
- Optional character avatar as a reference picture.
- One-click setup of SillyTavern's Custom (OpenAI-compatible) chat source for SpicyAPI chat models.
- Direct browser connection, with SillyTavern's CORS proxy as an optional fallback.
