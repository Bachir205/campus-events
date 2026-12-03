# Campus Events

A small Expo app that lists the events of the week at DAUST. Each event has its own link:
`campusevents://events/e2` opens the *Career Fair* screen directly, whether the app was closed
or already open.

```text
src/events.ts                 the events, and a check for an id
src/app/_layout.tsx           the stack and its anchor
src/app/index.tsx             the list of events
src/app/events/[id].tsx       one event: Register, Share, Open in Maps
src/app/+not-found.tsx        links that match no screen
src/app/+native-intent.tsx    old links (campusevents://event/<id>), rewritten
```

## Run

```bash
npm install
npx expo start
```

The app's own scheme needs a development build (`npx expo run:android`, or `eas build`).
Links are sent from the computer with `adb`:

```bash
npx uri-scheme open "campusevents://events/e2" --android
```

## Lab 14 — Part A: every outcome (Step 11)

Tested on 3 December 2026 in the **development build**, on an Android emulator
(Pixel 10 Pro, Android 17, API 37). The links were sent from the computer with
`npx uri-scheme open … --android`, or with the `adb shell am start` command it runs.

| Do this | Expected | Result |
|---|---|---|
| `campusevents://events/e1` with the app open | *Hackathon Kick-off* | **pass** |
| `campusevents://events/e3` with the app closed | The app starts on *Robotics Club Demo* | **pass** |
| Then press **Back** | The list of events | **pass** |
| `campusevents://` | The list of events | **pass** |
| `campusevents://events/e99` | *Event not found* and **See all events** | **pass** |
| `campusevents://events/hello` | *Event not found* — no crash | **pass** |
| `campusevents://tickets` | *Page not found* and **See all events** | **pass** |
| `campusevents://events/e2?register=1` | The notice; not registered until the tap | **pass** |
| **Share**, then open the shared link | The same event | **pass** |
| **Open in Maps** | The place, in maps or the browser | **pass** |
| `campusevents://event/e2` (old form) | *Career Fair* | **pass** |

Notes on the run:

- With the app closed, the development build shows its launcher first; after selecting the
  development server, the app opens on the linked screen.
- **Share** sends `Career Fair`, `Wed 10 Dec, 10:00` and `campusevents://events/e2`.
- **Open in Maps** opened the Google Maps application on the search *Main Hall, DAUST*.
- Also checked: `?register=yes` and `?register=1&register=1` show no notice, and
  `campusevents://events/e2` still works next to the old form.

## Lab 14 — Part B: an https link that opens the app

**Status: not finished.** The app's side is done; the website is written but not published.

| Step | State |
|---|---|
| 12 — website | Files ready and committed locally (`bachir205.github.io/`). **Not published**: the repository `bachir205.github.io` does not exist on GitHub yet |
| 13 — the app's statement | Done: `intentFilters` in `app.json`, development build rebuilt and installed |
| 14 — fingerprint and website's statement | Fingerprint read from the device and written in `.well-known/assetlinks.json`, committed locally. **Not published** |
| 15 — verify, then open | To do, once the website is published |
| 16 — observe the failures | To do |

GitHub Pages site (once published): `https://bachir205.github.io`

Output of `adb shell pm get-app-links org.daust.campusevents` **before** the website is
published — the state is not `verified` yet, and the https link opens the browser:

```text
org.daust.campusevents:
    ID: 52dc511b-e8d8-405a-9550-0d7aef68f584
    Signatures: [FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C]
    Domain verification state:
      bachir205.github.io: 1024
```

Step 16 table — to fill in after Step 15:

| Experiment | Expected | Result |
|---|---|---|
| Change one character of the fingerprint, push, wait a minute, `--re-verify`, `get-app-links` | Not `verified`; the link opens the browser | to do |
| Restore the fingerprint, push, `--re-verify` | `verified` again | to do |
| Uninstall the app, tap the link | The browser shows `404.html` | to do |
| Type the address into Chrome's address bar | The website, even with the app installed | to do |
| `https://bachir205.github.io/` (outside `/events`) | The website | to do |

## Answers to the lab's questions

**Step 1 — why is the parameter `unknown`?**
From Step 3 on, the id comes from the address of a link, read with `useLocalSearchParams`.
Any person or application can write a link, so the value can be missing, be any text, or be
an array when the key is repeated. `findEvent` checks it before using it.

**Step 4 — why does `campusevents://events/e2` not work in Expo Go?**
A scheme belongs to an installed application: Android reads it from the application's native
manifest at install. Expo Go is another application, which registers `exp://`, not
`campusevents://`. In Expo Go the project is reached through Expo Go's scheme and the
server's address: `exp://192.168.0.193:8081/--/events/e2`.

**Step 5 — which link does not reach the event screen?**
`events/e99` and `events/hello` both match the route `events/[id]`, because `[id]` accepts
any text: the event screen opens and has to check the id itself. `tickets` matches no file
in `src/app`, so no screen of mine is reached: Expo Router shows its own
*Unmatched Route — Page could not be found* screen, which `+not-found.tsx` replaces.

**Step 6 — how many screens are in the stack?**
Opened from the list, the stack holds two screens, the list and the event: Back shows the
list. Opened by a link from a closed app, it holds only the event: Back leaves the app.
With `unstable_settings.anchor = "index"`, the list is placed below the event in both cases.

**Step 7 — why must the link only prepare the registration?**
The person who taps a link did not write it and cannot see what it will do. If the link
registered by itself, someone could post `campusevents://events/e2?register=1` in a class
group as "see the photos", or put it behind a QR code, and everyone who tapped would be
registered without deciding it. The link shows the notice; only the button registers.

**Step 8 — compare the two shared links.**
The link that opens the event in Expo Go is `exp://192.168.0.193:8081/--/events/e2`; the
development build's link is `campusevents://events/e2`. The path `events/e2` is identical:
it is what the routes understand. What comes before it depends on where the app runs:
Expo Go's scheme, my computer's address and `/--/` in Expo Go; the app's own scheme in a
build. One thing I did not expect: on this setup (Expo SDK 58), **Share** in Expo Go also
produced `campusevents://events/e2`, because this Expo Go reports the execution environment
`bare` and `createURL` then uses the app's scheme. Expo Go cannot open that link.

**Step 8 — is the development build's link clickable in WhatsApp?**
It should not be: messaging applications turn `https://` addresses into links, not the
scheme of an application they do not know, so `campusevents://events/e2` stays plain text.
(Still to confirm on a phone: the emulator has no WhatsApp.) A real application shares an
`https://` address of its own website, which opens the app when it is installed and the
website otherwise — Part B.

**Step 10 — what if `redirectSystemPath` threw an error?**
It runs before any screen exists, so no screen could catch the error or show a message: a
person who taps a link would see the app fail to open, or close, instead of the event. The
function is wrapped in `try`/`catch` and returns the link unchanged when anything goes wrong.

**Step 13 — why does this change need a rebuild?**
`intentFilters` are written in `AndroidManifest.xml`, which is part of the native project:
it is compiled into the build and read by Android at install. The changes of Part A were
JavaScript, which the development server delivers to the build that is already installed.

**Stretch — a repeated key.**
`useLocalSearchParams` returns `string | string[]`: `?register=1&register=1` arrives as the
array `["1", "1"]`. The screen compares with `register === "1"`, so an array, `yes` or any
other value behaves like no `register` at all.
