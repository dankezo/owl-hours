# Owl Hours

A bilingual sleep diary with a responsive jelly owl and a rotatable 3D studio.

[Open Owl Hours](https://dankezo.github.io/owl-hours/) · [Privacy](https://dankezo.github.io/owl-hours/privacy.html) · [Download the extension](https://dankezo.github.io/owl-hours/downloads/owl-hours-extension.zip)

## Use

- Record estimated sleep, sleepiness and a reason for staying up. Add task difficulty after starting the day. The optional evening flow records a wake constraint, a plan and a timestamp when trying to sleep.
- Review 7 or 14 days. Missing observations stay missing. The example report and offline community chart are fictional.
- The diary clears on reload unless you opt into device storage in Account. Use a private device. GitHub Pages projects on the same host share a browser storage boundary. There is no remote diary sync. The dedicated Supabase project uses its public browser key. Numeric email delivery is gated pending custom SMTP and template verification. The journal never requires login.
- Adult educational pilot only. No diagnosis, sleep prescription or driving clearance. Do not drive while sleepy.

## Platforms

Install the PWA via your browser menu or Add to Home Screen on iOS. First visit requires connectivity. In Chrome or Edge, extract the ZIP, enable developer mode in Extensions, then choose Load unpacked. The toolbar icon opens an app tab without browsing permissions.

Android bundles docs/ using AndroidX WebViewAssetLoader. See [build guide](android/README.md) and [release review](android/PLAY-STORE.md). No signing keys or production secrets belong here.

## Develop

Run from the repository root. No bundler required.

    python -m http.server 8080 --directory docs
    node tests/check.cjs
    node blender/audit_owl_glb.js
    python tools/package.py

Bump the cache version in docs/sw.js and update the version stamps in docs/index.html after changes. GitHub Pages serves main /docs. See [visual direction and asset credits](DESIGN.md), [3D workflow](blender/README.md), [optional login and poll](backend/README.md) and [methods](METHODS.md). Each chart links to its source. Answer notes are stored in docs/evidence.js.
