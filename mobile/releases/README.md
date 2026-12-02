# MacroMate Android 1.0.3

[Download the APK](./MacroMate-Android-Preview-1.0.3.apk?raw=true)

This internal preview includes the cinnamon interface, MacroMate logo, circular camera control, product comparison table, shopping receipt, and reduced-motion-aware transitions.

- Android 7.0 or newer.
- Version 1.0.3, version code 4.
- Package `vn.momo.contest.macromate`.
- Uses the team's scan API at `https://macromate-momo.vercel.app`.
- Uses the same development signing certificate as the previous internal preview.

Download the file on Android, open it, and allow installation from that browser or file manager when Android asks. Install over the existing preview to retain saved data.

The matching source is in `mobile/` on the `Zam` branch. Website deployment is managed by the team.

Verified on an Android 15 emulator by upgrading from 1.0.2, retaining the basket and weekly targets, capturing a camera photo, selecting comparison metrics, and adding the recommended product to the basket. APK signature verification and 16 KB ZIP alignment passed. Android lint completed with 0 errors and 25 warnings, including five launcher-icon shape warnings. Live AI photo analysis was not exercised in this release check.

SHA-256 of the APK

```text
3f61b59caa1bb4ac4050164038591b81a0fe2bd4f7bb2bc9d26c79309066a68e
```
