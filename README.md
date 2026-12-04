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

GitHub Pages site: **https://bachir205.github.io** — repository
[`Bachir205/bachir205.github.io`](https://github.com/Bachir205/bachir205.github.io).

Tested on 3 and 4 December 2026 with the development build on the same emulator
(Android 17, Google Play system image).

| Checkpoint | Result |
|---|---|
| 12 — the home page is online, and `/.well-known/assetlinks.json` shows `[]` | **pass** |
| 13 — with `intentFilters` in the build and an empty statement, the https link opens the **browser** on `404.html` | **pass** |
| 14 — Google's Digital Asset Links service lists `org.daust.campusevents` and the fingerprint, with no error | **pass** |
| 15 — after `--re-verify` the state is `verified`, and the https link opens the app on *Career Fair* (app open, and app closed) | **pass** |

Output of `adb shell pm get-app-links org.daust.campusevents` (final state):

```text
org.daust.campusevents:
    ID: 2ad77573-90a3-4513-af70-307cfa6bab2e
    Signatures: [FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C]
    Domain verification state:
      bachir205.github.io: verified
```

The link is opened from the computer with the command that plays the role of a tap:

```bash
adb shell am start -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "https://bachir205.github.io/events/e2"
```

A real tap works too: the same address received in the emulator's Messages application
opens the app on *Career Fair*.

### Step 16 — observe the failures

| Experiment | Expected | Result |
|---|---|---|
| Change one character of the fingerprint, push, wait a minute, `--re-verify`, `get-app-links` | Not `verified`; the link opens the browser | **pass** — state `1024`, the browser opens on `404.html`; see the notes |
| Restore the fingerprint, push, `--re-verify` | `verified` again | **pass** — see the notes |
| Uninstall the app, tap the link | The browser shows `404.html` | **pass** |
| Type the address into Chrome's address bar | The website, even with the app installed | **pass** |
| `https://bachir205.github.io/` (outside `/events`) | The website | **pass** |

The final state is `verified`, and the https link opens the app again.

State observed with the wrong fingerprint on the website:

```text
org.daust.campusevents:
    ID: 2ad77573-90a3-4513-af70-307cfa6bab2e
    Signatures: [FA:C6:17:45:DC:09:03:78:6F:B9:ED:E6:2A:96:2B:39:9F:73:48:F0:BB:6F:89:9B:83:32:66:75:91:03:3B:9C]
    Domain verification state:
      bachir205.github.io: 1024
```

Notes — the first two experiments needed more than the lab describes:

- **One minute is not enough.** The website served the wrong fingerprint 20 seconds after the
  push, but the device does not read the website: it asks Google's Digital Asset Links
  service, which keeps its copy of the statement for about an hour (`maxAge` in its answer).
  Google's service started to answer with the wrong fingerprint about 40 minutes after the
  push, and with the restored one about 20 minutes after the second push.
- **`--re-verify` alone did not withdraw the verification.** While Google's service already
  reported the mismatch, the domain stayed `verified` after several `--re-verify`. It became
  `1024` only after resetting the state first, as Android's documentation describes:
  `adb shell pm set-app-links --package org.daust.campusevents 0 all`, then `--re-verify`.
  Going back from `1024` to `verified` needed only `--re-verify`.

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
No. Messaging applications turn `https://` addresses into links, not the scheme of an
application they do not know. The emulator has no WhatsApp, so I tried it in its Messages
application: `campusevents://events/e2` stays plain text and a tap does nothing, while
`https://bachir205.github.io/events/e2` is underlined and a tap opens the app. A real
application shares an `https://` address of its own website, which opens the app when it is
installed and the website otherwise — Part B.

**Step 10 — what if `redirectSystemPath` threw an error?**
It runs before any screen exists, so no screen could catch the error or show a message: a
person who taps a link would see the app fail to open, or close, instead of the event. The
function is wrapped in `try`/`catch` and returns the link unchanged when anything goes wrong.

**Step 13 — why does this change need a rebuild?**
`intentFilters` are written in `AndroidManifest.xml`, which is part of the native project:
it is compiled into the build and read by Android at install. The changes of Part A were
JavaScript, which the development server delivers to the build that is already installed.

**Step 15 — what changed, and where is the result stored?**
The website changed, not the app: it now publishes `/.well-known/assetlinks.json`, which
names the package `org.daust.campusevents` and the fingerprint of the key that signed the
installed build. Android checked this statement and recorded the domain as verified for the
application. The result is stored on the device, in Android's domain verification state —
what `pm get-app-links` prints — not in the app and not on the website.

**Stretch — a repeated key.**
`useLocalSearchParams` returns `string | string[]`: `?register=1&register=1` arrives as the
array `["1", "1"]`. The screen compares with `register === "1"`, so an array, `yes` or any
other value behaves like no `register` at all.
