# HevyLift

A strength training tracker for your phone: log workouts, follow routines, climb strength ranks and watch your muscle map light up.
Everything is stored on the device, so it works fully offline.

## Features

- **Workout logging** – sets with weight × reps, bodyweight (+/- load), reps-only, time and distance exercises; warm-up, drop and failure sets; RPE; notes; supersets; previous-session values shown inline; plate calculator.
- **Rest timer** – starts when you tick a set, per-exercise durations, ±15 s, sound and vibration, keeps the screen awake. In the Android app the countdown also shows in your notifications and an exact alarm vibrates when rest is over, even with the screen off or the app closed (web browsers pause apps when the phone is locked, so the web version can only alert while it's running).
- **Routines & programs** – build your own, save any finished workout as a routine, or add a ready-made program (Full Body, 5×5, Upper/Lower, Push Pull Legs, Bodyweight).
- **Strength ranks** – every ranked exercise is scored against strength standards for your bodyweight and sex. Nine tiers (Iron → Bronze → Silver → Gold → Platinum → Diamond → Champion → Titan → Olympian), each with divisions III, II and I.
- **Body graph** – front and back muscle map coloured by the rank of each muscle; tap a muscle to see what drives it. Muscle ranks feed an overall rank.
- **Progress** – per-exercise charts (estimated 1RM, heaviest weight, volume, reps), personal records, strength standards table, history calendar, weekly charts, bodyweight log.
- **XP & levels, weekly streaks and goals.**
- **297 built-in exercises** (machine, cable, grip and single-arm variants, calisthenics, conditioning) with pictogram icons and alternative names for search, plus your own custom exercises.
- **Form demos** – an animated figure shows every exercise, with the working muscles lit up, plus step-by-step cues and form tips (also one tap away during a workout).
- **Virtual gym** – 69 equipment items; mark what your gym has and the exercise list shows only what you can do there.
- **Import from notes** – paste a training log from Samsung Notes, Google Keep or any text (e.g. `Bench press 8x80, 8x80` or `3x10x26`); dates start new workouts, names are matched to the exercise library (English abbreviations and Czech names included), and your corrections are remembered.
- **Achievements** – badges for consistency, volume, records and ranks.
- **Backup** – export/restore JSON, export workouts to CSV.

## Install on your phone

### Option 1 – web app (recommended)

1. Open **https://andoryu07.github.io/HevyLift/** on your phone.
2. Android (Chrome): menu ⋮ → **Install app** / **Add to Home screen**.
   iPhone (Safari): Share → **Add to Home Screen**.
3. Open it once while online; after that it runs completely offline from the home screen.
   New versions download in the background and the app offers to update.

### Option 2 – Android APK

Every push to `main` builds an APK (**Actions → Build Android app → Artifacts**).
Pushing a tag such as `v0.1.0` also attaches the APK to a GitHub Release.

Without signing secrets the APK is debug-signed with a key that changes between builds,
so installing a newer build means uninstalling first – export a backup before you do.
To get stable, updatable builds add these repository secrets:

| Secret | Value |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | your `.jks` keystore, base64 encoded |
| `ANDROID_KEYSTORE_PASSWORD` | keystore password |
| `ANDROID_KEY_ALIAS` | key alias |
| `ANDROID_KEY_PASSWORD` | key password |

Create a keystore with:

```
keytool -genkey -v -keystore hevylift.jks -keyalg RSA -keysize 2048 -validity 10000 -alias hevylift
base64 -w0 hevylift.jks
```

## How ranks work

For each set the app estimates a one-rep max (Epley) or, for bodyweight exercises, converts the set into
bodyweight-rep equivalents, and compares it with standards for your sex and the bodyweight you had that day.

**Squat, bench press and deadlift** are calibrated on raw (unequipped) lifters aged 18+ from
[OpenPowerlifting](https://www.openpowerlifting.org), a public-domain archive of powerlifting meet results
(over a million lifters). For every percentile the script fits `1RM = a × bodyweight^b`, so standards scale
smoothly with bodyweight:

| Level | Meaning |
| --- | --- |
| Beginner / Novice | below the competitive range (42% / 67% of Intermediate) |
| Intermediate | weakest 5% of competitors at your bodyweight |
| Advanced | median competitor |
| Elite | top 10% of competitors |
| Top score | top 1% of competitors |

Other weighted exercises are scaled from the closest of those three lifts with fixed ratios
(e.g. overhead press ≈ 0.68 × bench press). Bodyweight and core exercises use simpler estimated standards.
For the three competition lifts the app also shows what share of raw competitors at your bodyweight you out-lift.

A muscle takes the best score of the exercises that train it (secondary muscles get 75%).
The overall rank is a weighted average over all muscles, so neglected muscles hold it back.

To rebuild the standards from a newer data dump:

```
python scripts/opl_standards.py openpowerlifting-latest.zip > src/data/oplStandards.json
```

## Development

```
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run icons      # regenerate icons from public/icon.svg
```

Android project (needs JDK 21 and the Android SDK):

```
npm run build
npx cap add android   # first time only
npx cap sync android
npx cap open android
```

Tech: React, TypeScript, Vite, vite-plugin-pwa (Workbox), IndexedDB, Capacitor.

## Credits

Strength standards are derived from OpenPowerlifting data (openpowerlifting.org), which is in the public domain.
