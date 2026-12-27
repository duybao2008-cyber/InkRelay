# InkRelay by DBEX
**One stroke, a whole sentence.** · ForgeHacks December 2026 · AI for Social Good

A visitor is still talking. The person in bed wants to say “I need a break.” Speaking is difficult, and asking them to write a note assumes that writing is easy. InkRelay starts with the message they want to share and offers a choice of movements to reach it.

The Care board is for people who can recognize a familiar message but may have difficulty speaking, writing or accurately tapping a small target. A visitor or support person can help prepare phrases. The person communicating chooses and confirms the message.

In a classroom, the same problem can last just a few seconds. A student typing “Please slow down” may miss the chance to ask. For someone who can repeat a simple movement, the drawing board offers a shortcut.

## See the model change in under a minute

Download and extract the repository. Open **index.html** in Chrome. No server, account, package installation or API key is required. The English Care board opens first. Keep the JavaScript and CSS files beside the page.

1. Open **Draw or teach**. Draw a vertical line down, then turn left in one motion. On a fresh board this hook should have no match.
2. Select **Please wait.** and press **Teach this card**. Try drawing an L, down and then right. The app rejects it because it already means “I need a break.”
3. Draw the hook three times. Draw it once more with a slight variation. Check that “Please wait.” appears in the preview. Choose **Show message** or **Choose again**.
4. Reload and try the hook again. The visit-specific samples should be gone. You can still tap the card or use Space.

![Three local examples created a shortcut for Please wait](learned.png)

The three starter routes to “I need a break” are touch, Space and the L stroke. Gestures are optional. The Care board starts with L and ∧. Each supported language has its own in-memory examples. The personal drawing board starts with three gestures and uses a separate browser store.

## How the parts connect

```text
                                 ┌─ clear match ───────┐
Stroke → 40 points → model.js ──┼─ close → user picks ├─ Preview → confirm → display → optional local speech
                                 └─ unknown → retry    │     ↑
Tap a card or select with Space ───────────────────────┘     └─ choose again
```

**care-ink.js** connects the classifier to the visit vocabulary. **care.js** manages language, cards, scanning and confirmation. **app.js** handles the persistent drawing board. **compare.js** runs a six-turn comparison. No patient data or external model files are bundled.

## One message, different ways to reach it

- **Tap** a large illustrated card. Six everyday messages are ready in English and Vietnamese. A helper can add the person's own wording for this visit without teaching a gesture.
- **Use one key** if aiming or drawing is difficult. Space starts a moving highlight. Press again to choose a card, then wait for the confirmation option and press once more. The first option is always “Choose again.” Waiting alone never confirms anything.
- **Draw** with **Draw or teach** on the Care board if a repeatable movement is comfortable. Its local classifier learns phrases from examples. The card and scanning modes work independently of recognition.

The board displays a confirmed message to someone nearby. Speech requires a separate action and a compatible device voice. It does not contact staff or replace a call bell.

After opening index.html locally, use **Tiếng Việt** or **Drawing board** in the header. GitHub displays HTML source in its file viewer.

![Care board with six illustrated messages](care.png)

## Try the Care board

Extract the full project. Open **index.html** in Chrome. Press Space to start scanning. At “I need a break,” press Space. Wait until “Show message” is highlighted and press Space again. Press Space to return. Escape stops scanning. The scan period ranges from 1.5 to 6 seconds per item. Holding Space does not keep selecting. Use the illustrated buttons directly if that is easier.

Switch languages with the top button. Custom cards stay in memory for the current language until reload. The separate drawing board uses persistent browser storage. Avoid private details on shared devices.

Scanning assumes the user can follow a moving highlight and make a timed selection. Reading and symbol comprehension vary. No physical adaptive switch, clinical population or patient data was used in testing. [ASHA describes direct and indirect selection in AAC](https://www.asha.org/practice-portal/professional-issues/augmentative-and-alternative-communication/). The prototype makes no clinical claims.

![InkRelay recognizes a V and previews Please slow down](preview.png)

## Try the personal drawing board

Download the repository as a ZIP, extract it, and open **index.html** in Chrome. No build, account, camera, server, keys, cloud inference or installation required. Choose **Drawing board** in the header.

1. Draw a V from the top left. Check the preview. Press **Show message**, then **Done**. Sound needs a separate click and a compatible local system voice.
2. Choose **Test a near miss**. A stroke between a V and an L runs against your current board. Choose either phrase or neither. To reproduce the two deliberately overlapping V shapes in the film, use **How it works → Replay video example**. That temporary fixture bypasses enrollment guards.
3. Draw a vertical line on the starter board. It should abstain.
4. Select **Teach**, type “Could you write that down?” and try a V. The board catches the conflict. Draw a hook three times instead, starting at the top, moving down and then left. Draw it once more to retrieve the sentence.
5. Reload to check persistence. Use **How it works** to forget an added phrase. Tab and Enter also open a card without drawing.

6. Try **Draw vs. tap**. Each of the three starter phrases appears once per method in shuffled phrase order, with alternating input modes and a randomized first mode. Confirm the target or skip. The browser measures time from prompt to confirmation, including retries. Skips count against completion and are excluded from the median. This optional exercise never speaks or saves results. Practice requires a direct match before confirmation.

## Why keep both methods?

A tap already works for people who can find and select a card. A large pad offers another route for someone who can repeat a stroke more easily than they can aim. Confirmation still requires a button. The comparison measures the whole action. The hypothesis remains open.

## Related work

[The University of Washington’s $1 recognizer](https://depts.washington.edu/acelab/proj/dollar/index.html) documents instance-based stroke recognition. [FaceSpeak](https://play.google.com/store/apps/details?id=dev.pgm.facespeak) maps facial gestures to phrases. InkRelay explores a different design question. Can a board help a person pick distinct pen movements before learning them, ask when two meanings compete, and let that person compare drawing against direct selection? No head-to-head performance claim is intended.

## What learns

This is instance-based machine learning. New examples change the decision boundary immediately without updating neural weights. Three starter classes have three authored example paths each. A new class is learned entirely from the user's three strokes.

- Pointer events → 40 equal arc-length samples → subtract centroid → divide by largest span. Translation and uniform scale are removed. Sampling reduces speed effects. Direction and orientation are intentional.
- For each phrase, average the two smallest mean Euclidean path distances among its examples. Comparing two neighbors reduces reliance on a single unusually close example.
- Abstain above 0.135 normalized distance. Otherwise request a choice when the gap to second place is below 0.076. Distances are not probabilities. No prediction speaks automatically.
- At enrollment, suggest the most separated of nine candidate gestures by maximizing its minimum class distance. Reject a sample within 0.16 of the board or more than 0.13 from another new example. Recheck predictions on stored examples before accepting the expanded board. This is a consistency check, not a generalization test.

The core design choice is to intervene twice. Help the person avoid ambiguous shortcuts while teaching, then surface ambiguity again at use time. The suggested shape may be uncomfortable. The user can draw another or tap a card.

## Reproduce the evaluation

Optional, with Node.js installed. Run from this folder.

```sh
node test.cjs 1729 0.205
node test.cjs 1729 0.135
node probe.cjs
```

The table below evaluates the three-class personal drawing board only. It does not evaluate the two-class Care model, physical switches or human participants. Synthetic traces, identical seed and perturbations for both settings. The initial run used seed 17. Threshold exploration used seed 81. The table uses a fresh seed with the same generator and shape families.

| Input | Distance limit | Correct previews | Wrong previews | Ask | Abstain |
|---|---:|---:|---:|---:|---:|
| Light variation, 300 | 0.135 | 300 | 0 | 0 | 0 |
| Heavy distortion, 300 | 0.205 | 153 | 32 | 33 | 82 |
| Heavy distortion, 300 | 0.135 | 96 | 29 | 15 | 160 |
| Six unseen shapes, 600 | 0.205 | — | 94 | 104 | 402 |
| Six unseen shapes, 600 | 0.135 | — | 0 | 0 | 600 |

The stricter setting avoided 94 false previews on this unseen set at the cost of 57 fewer correct previews under heavy distortion. A forced nearest-class decision would have been wrong 51 times in the heavy set. The generator varies scale, position, angle, vertices and sample jitter. It does not model any disability. These are engineering checks, not accuracy estimates for people.

## What the six unfamiliar shapes missed

Run **probe.cjs** for three deterministic sweeps of 101 paths each. These are related variants, not independent human observations.

| Path family | One preview | Ask | Abstain |
|---|---:|---:|---:|
| Interpolation from V to L | 70 | 31 | 0 |
| Rounded U with varying depth | 96 | 0 | 5 |
| Offset corner near the V/L boundary | 0 | 101 | 0 |

A rounded U may be an intended V or a completely different signal. Geometry cannot settle intent. The zero in the earlier table is specific to those six families. Even on known gestures, 29 of the 125 direct previews under heavy distortion were wrong. The separate confirmation step matters.

The probe also tests a new phrase on a fourth stroke and checks that the suggested shape changes after the hook is learned.

## Boundaries and next test

No human study has been conducted. A wrong preview remains possible. This is not an emergency channel or a clinically validated communication aid. Direct buttons may be faster. A drawing-board test would let consenting users choose their own phrases and compare buttons, typing and gestures on time to confirmed message, unintended messages, effort and preference across two days.

Only the personal drawing board stores added phrases and raw training paths in browser local storage, unencrypted. Care additions and samples stay in memory until reload. Avoid sensitive data on shared devices. File URL storage availability varies. Use the same browser and path. The app makes no network requests. Optional speech uses voices marked local by the browser. Visual communication works without speech.

## Check the Care workflow

The automated Chrome check verified that the hook was unknown before learning, a conflicting L was skipped, a fourth hook reached the intended card and reload removed the association. It also checked both languages, the confirmation step, held Space, no automatic speech and a narrow viewport. To repeat it optionally, use Node.js with Playwright and Chrome already available and run **node care-check.cjs** from this directory. Playwright is not needed to use InkRelay.

## Build and disclosure

Created from scratch during the December 2026 event. OpenAI Codex generated the prototype, synthetic tests, documentation and video production materials. The runtime classifier is implemented in model.js. It does not call a language model. No external datasets, pretrained weights or third-party runtime libraries are bundled.
