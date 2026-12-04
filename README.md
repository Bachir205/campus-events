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

## Lab 15 — Expo Services

Sources: the Expo documentation and Expo's pricing page only. Pricing page read on
**4 December 2026**.

### 1.1 The services

| Service | Older name | Problem it solves | Where you use it | Free plan |
|---|---|---|---|---|
| Expo Build | EAS Build | Without it I would need Android Studio, and a Mac with Xcode for iOS, to compile and sign the app myself; it builds and signs the binaries in the cloud. | `eas build`, with the profiles of `eas.json`; **Builds** page of the dashboard | 15 Android and 15 iOS builds, low-priority queue |
| Expo Submit | EAS Submit | Without it I would upload every `.aab` or `.ipa` by hand in Play Console or App Store Connect; it uploads a build to the store with one command. | `eas submit`, with the `submit` profiles of `eas.json`; **Submissions** page of the dashboard | *included* ("Submit to app stores") |
| Expo Update | EAS Update | Without it every JavaScript fix needs a new build and a new installation; it sends new JavaScript and assets to the apps that are already installed. | `eas update`, the `expo-updates` library, `runtimeVersion` and `updates.url` in `app.json`, `channel` in `eas.json` | Updates to 1,000 monthly active users (100 GiB of bandwidth, 20 GiB of storage) |
| Expo Workflows | EAS Workflows | Without it I would run builds, updates and submissions by hand, or maintain my own CI server; it runs them automatically, for example on a push. | YAML files in `.eas/workflows/`, `eas workflow:run` | 60 minutes of CI/CD; build jobs use the included builds |
| Expo Hosting | EAS Hosting | Without it I would need a separate web host for the web version of the app and its API routes; it deploys the web export of an Expo Router project. | `npx expo export --platform web`, then `eas deploy` | 100,000 requests per month, 1,000,000 CPU-ms, 1 GB of storage; no custom domain |
| Expo Observe | EAS Observe | Without it I only know how fast the app is on my own device during development; it measures startup and rendering times on users' devices in production. | The `expo-observe` library in the root layout, the `eas observe:` commands, the dashboard | 100K events per month, 90 days of data |
| Expo Insights | EAS Insights | Without it I would have no overview of how many people use each version of the app, or of how my workflows behave over time; it shows these trends in one place. | **Insights** page of the project in the dashboard | *not listed* as a service; "CI/CD Workflows insights" and "Maestro insights" are *not included* |
| Expo Metadata | EAS Metadata | Without it I would type the store listing (description, keywords, categories) into the store's web forms; it keeps that information in a file and pushes it from the terminal — for the App Store only, not for Google Play. | `store.config.json`, `eas metadata:push` and `eas metadata:pull` | *not listed* |
| Expo Simulators | EAS Simulator | Without it I need an emulator on my own computer, and a Mac for an iOS Simulator; it runs a remote Android Emulator or iOS Simulator on Expo's servers. | `eas simulator:start` and `eas simulator:stop`; the session's page in the browser | *not included* (simulator minutes: "Coming soon") |

Pages used: [service names](https://docs.expo.dev/eas-to-expo/) ·
[all services](https://docs.expo.dev/eas/) ·
[Build](https://docs.expo.dev/build/introduction/) ·
[Submit](https://docs.expo.dev/deploy/submit-to-app-stores/) ·
[Update](https://docs.expo.dev/eas-update/introduction/) ·
[Workflows](https://docs.expo.dev/eas/workflows/introduction/) ·
[Hosting](https://docs.expo.dev/eas/hosting/introduction/) ·
[Observe](https://docs.expo.dev/eas/observe/introduction/) ·
[Insights](https://docs.expo.dev/eas-insights/introduction/) ·
[Metadata](https://docs.expo.dev/eas/metadata/) ·
[Simulators](https://docs.expo.dev/eas/simulators/introduction/) ·
[pricing](https://expo.dev/pricing)

### 1.2 Campus Events examples

- **Update** — The *Career Fair* moves from *Main Hall* to another room the day before. The
  place is one line of `src/events.ts`: `eas update --channel preview` sends the corrected
  list to the installed apps, with no new build.
- **Hosting** — A student without the app who taps `https://bachir205.github.io/events/e2`
  only gets the `404.html` page. Deploying the web export of Campus Events with `eas deploy`
  would show the *Career Fair* page in the browser instead.
- **Workflows** — A file in `.eas/workflows/` publishes an update to the `preview` channel
  on every push to `main`: a corrected date for the *Hackathon Kick-off* reaches the testers
  without anyone running `eas update`.
- **Observe** — `campusevents://events/e3` starts a closed app directly on *Robotics Club
  Demo*. Observe would measure how long that start takes on students' phones, for the route
  `events/[id]`, and show whether an update made it slower.

Pages used: [Update](https://docs.expo.dev/eas-update/introduction/) ·
[Hosting](https://docs.expo.dev/eas/hosting/introduction/) ·
[Workflows](https://docs.expo.dev/eas/workflows/introduction/) ·
[Observe](https://docs.expo.dev/eas/observe/introduction/)

### 1.3 The `eas` name

The `eas` command and its subcommands (`eas build`, `eas update`…), the `eas-cli` package,
the `eas.json` file and the environment variables that start with `EAS_` keep the name. A
tutorial about *EAS Build* still works because only the names of the products changed: the
services, the commands and the configuration are the same, and a project needs no change.

Page used: [EAS and Expo service names](https://docs.expo.dev/eas-to-expo/)

### 1.4 Submitting Campus Events to Google Play

Before the first `eas submit`:

- a Google Play Developer account
- the app created in Google Play Console (*Create app*)
- a Google Service Account key, uploaded to Expo (dashboard › **Credentials**, or
  `eas credentials --platform android`), so that Expo Submit can upload in my name
- `android.package` in `app.json` (`org.daust.campusevents`), and EAS CLI installed and
  logged in
- a production build: an `.aab` from `eas build --platform android --profile production`.
  An `.apk`, such as the `preview` build of this lab, cannot be submitted

What `eas submit` does:

- it lets me choose a build, or takes the latest one, and uploads its `.aab` to Google Play
  Console with the service account key
- it places the build on the chosen track; for a new app, the first release goes to the
  internal testing track
- it records the submission and its logs on the **Submissions** page of the dashboard

What it does not do, and I must still do in Play Console:

- the store listing: description, screenshots, release notes — Expo Metadata does not
  manage Google Play either
- the remaining setup tasks: the app stays a draft until they are complete
- promoting the release from internal testing to production

Pages used: [Submit to app stores](https://docs.expo.dev/deploy/submit-to-app-stores/) ·
[Submit to the Google Play Store](https://docs.expo.dev/submit/android/)

### 1.5 Update or new build?

An update can deliver — the native layer of the installed build does not change:

1. Moving the *Career Fair* to another room in `src/events.ts`: the events are JavaScript
   data.
2. Changing the list's header title, as Update 1 and Update 2 do: a string in `_layout.tsx`.
3. Changing the About screen or the text of the registration notice: screens and styles
   are JavaScript, and they only use native modules that are already in the build.

A new build is needed — the native layer changes:

1. The `intentFilters` for `https://bachir205.github.io/events` (Lab 14, Step 13): they are
   written in `AndroidManifest.xml` when the native project is generated.
2. Installing a library with native code, for example `expo-camera` to scan a ticket — or
   `expo-updates` itself: its native code has to be compiled into the build.
3. Changing the `scheme`, the `android.package`, the name or the icon of the app, or
   upgrading the Expo SDK: they are read from `app.json` when the build is made.

Pages used: [Expo Update](https://docs.expo.dev/eas-update/introduction/) ·
[Runtime versions and updates](https://docs.expo.dev/eas-update/runtime-versions/)

## Lab 15 — Expo Update on Campus Events

- `expo-updates` is installed with `npx expo install expo-updates`.
- `app.json` has `"runtimeVersion": { "policy": "appVersion" }` and
  `"updates": { "url": "https://u.expo.dev/f77d6ac4-1c53-43d5-971d-22dfecbb912b" }`.
- In `eas.json`, the `preview` profile has `"distribution": "internal"` and
  `"channel": "preview"`.
- One build: `eas build --platform android --profile preview`, installed on the Android
  emulator (Pixel 10 Pro, Android 17).
- The About screen is `src/app/about.tsx`, reached by the link **About this app** under the
  list of events.

### Runtime version

- **Its value in my build:** `1.0.0`.
- **How it was set:** by a policy, not by a fixed value. `eas update:configure` wrote
  `"runtimeVersion": { "policy": "appVersion" }` in `app.json`: the runtime version is the
  `version` of the app, `1.0.0`.
- **If I installed a package with native code and published an update without a new
  build:** the policy only looks at `version`, so the update would still have the runtime
  version `1.0.0` and the installed build would accept it. Its JavaScript would then call
  native code that is not in the build: an error when the app starts or when that code is
  used, after which `expo-updates` tries to go back to the last update that worked. The
  right order is a new build with a new `version` first — or the `fingerprint` policy,
  which changes the runtime version by itself when the native code changes.

Page used: [Runtime versions and updates](https://docs.expo.dev/eas-update/runtime-versions/)

### The updates

| Step | Command | What the app shows |
|---|---|---|
| Update 1 | `eas update --channel preview --message "Update 1: list header title" --environment preview` | `Campus Events · Update 1` |
| Update 2, a mistake | `eas update --channel preview --message "Update 2: title with a typo" --environment preview` | `Campus Evnts · Update 2` |
| Going back | `eas update:rollback 192f2976-e30a-4073-afa0-8892359c6f15 --message "Go back to Update 1"` | `Campus Events · Update 1` again |

Going back needed no code. `eas update:rollback`, given the group of Update 2, publishes
again the update that came before it — Update 1 — as a new update, with a new id. The
other kind of rollback, to the embedded update, would have brought back the title
`Campus Events` of the build.

Page used: [Rollbacks](https://docs.expo.dev/eas-update/rollbacks/)

### The About screen

| Before any update | After Update 1 | After going back |
|---|---|---|
| ![About screen before any update: running the code embedded in the build](docs/lab15/about-1-before-any-update.png) | ![About screen after Update 1: update id 01a240ed](docs/lab15/about-2-after-update-1.png) | ![About screen after going back: update id 01a240f0](docs/lab15/about-3-after-going-back.png) |
| Embedded code | Update id `01a240ed-5d80-7757-a41e-9bf409be26f0` | A new update id, `01a240f0-bc6c-7231-bae7-c8b6e060179b` |

### Update history of the `preview` branch

`eas update:list --branch preview`, most recent first:

```text
"Go back to Update 1"           group 3e1e1532-4619-4c5d-9c9f-d40c3cad2787   runtime 1.0.0   android
"Update 2: title with a typo"   group 192f2976-e30a-4073-afa0-8892359c6f15   runtime 1.0.0   android
"Update 1: list header title"   group 76b2fb3c-87c9-44c2-aa38-133aed2c0e8b   runtime 1.0.0   android
```

**To add:** the screenshot of this history in the Expo dashboard
(https://expo.dev/accounts/bachir205/projects/campus-events/updates).

### Verify on a device

Done on 4 December 2026 with the preview build on the emulator, the development server
stopped.

| Check | Expected | Result |
|---|---|---|
| Open the preview build, development server **stopped** | The app opens: it does not need your computer | **pass** |
| About screen, before any update | Updates enabled, channel `preview`, the runtime version, *Running the code embedded in the build* | **pass** |
| Publish Update 1, then close and reopen the app (up to twice) | Title `Campus Events · Update 1`; the About screen shows an id and a date | **pass** — at the second reopening |
| Publish Update 2, close and reopen | Title `Campus Evnts · Update 2` | **pass** |
| Go back, close and reopen | Title `Campus Events · Update 1` again; the About screen shows a **new** id | **pass** — at the second reopening |
| Count your builds of Campus Events on the Expo dashboard | One build for this lab | **pass** — one build, counted with `eas build:list` |

### Stretch — show the update in the app

The list uses the `useUpdates()` hook: when an update has been downloaded
(`isUpdatePending`), it shows *A new version is available* with a **Restart** button, which
calls `Updates.reloadAsync()`. After Update 2 was published, the banner appeared at the
first reopening, and **Restart** switched the app to Update 2 without closing it.

![The list with the banner "A new version is available" and its Restart button](docs/lab15/stretch-new-version-banner.png)
