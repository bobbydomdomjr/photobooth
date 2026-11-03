# Photo Booth UI Release Notes

## Enterprise workspace update

This release improves the guest-facing Photo Booth workspace for desktop, kiosk, and mobile use.

### What changed

- Introduced a clean, responsive enterprise styling layer with a restrained navy/blue palette, neutral surfaces, clearer contrast, and consistent control styling. Event accent colors remain configurable.
- Fixed the desktop workspace so opening a customization menu no longer adds a grid column or reduces the camera/filmstrip width. The panel floats over the left edge of the camera workspace, keeps its own scrollable content, and is constrained so the empty-state headline and camera controls remain visible.
- Corrected tablet/mobile grid assignments so the customization panel stacks above the camera and cannot push the camera into an off-screen implicit grid column.
- Kept captured-photo review in a dedicated filmstrip below the live camera rather than letting photo cards cover the camera image.
- Added numbered empty shot placeholders, visible capture progress, and accessible progress values so guests understand how many poses remain.
- Kept the existing capture, layout, frame, filter, event overlay, upload, retake, print, QR, and save controls connected to their existing handlers.
- Added cache-busting version updates for the UI script and enterprise stylesheet.


### Capture reliability fix

- Camera startup now waits until the browser reports drawable video data rather than treating a permission grant or stream object as proof that the camera is ready.
- The primary action waits for a live frame before starting classic, GIF, boomerang, or video capture, reducing blank-frame and no-op capture attempts during camera startup.
- Classic photo capture rechecks the camera immediately before every shot so a disconnected or blocked camera reports a clear recovery message.
- Added clearer status messages for denied permission, a missing camera, an already-busy camera, a removed device, and a stream that never delivers a frame.
- Incremented the JavaScript asset version to `v=14` to avoid stale capture logic in browser cache.

### UI files changed

- `resources/views/photobooth.blade.php`
- `public/css/photobooth-enterprise.css` (new)
- `public/js/photobooth-full.js`

## Applying this update to an existing installation

Back up the current app first. To apply only the UI update to an existing installation, copy the three files listed above into the matching paths. Keep the current `.env`, database, and `storage` directory; they may contain environment configuration, event records, and guest captures.

## Clean package and setup

This source archive intentionally does not ship the original `.env`, local SQLite data, app logs, cached Blade files, or private guest photos. The stale `package-lock.json` from the uploaded project was also omitted: it listed a `composer` npm dependency instead of the Vite/Tailwind dependencies in `package.json`. In an environment with npm registry access, run `npm install` to generate a matching lockfile, then run `npm run build` if your deployment uses the Vite-managed assets. Configure the application for the target environment using `.env.example`, install PHP dependencies as required by your deployment process, generate an application key, and run the project's migrations before use.

For a production deployment, set `APP_ENV=production` and `APP_DEBUG=false`, configure HTTPS and the intended database/storage/session/cache drivers, run migrations after a verified backup, and ensure uploaded guest photos are stored with the privacy and retention settings appropriate for the event.

## Validation performed

- PHP syntax check: passed for `resources/views/photobooth.blade.php`.
- JavaScript syntax check: passed for `public/js/photobooth-full.js`.
- Blade render smoke test: passed.
- Headless Chromium layout regression test: passed at 1297px, 1024px, 800px, and 390px viewport widths with no horizontal overflow.
- At desktop widths, measured camera and shot-review widths are identical with the settings panel open and closed; the camera headline stays clear of the floating panel. On tablet/mobile widths, the camera and shot-review remain on-screen in the one-column layout.
- Existing interaction smoke test: passed; four photo slots render, capture progress starts at `0 of 4`, and customization panels open and close.
- Full framework tests and the Vite production build could not be completed in the editing environment because the environment lacked required PHP extensions (`dom`, `mbstring`, and `xmlwriter`) and the installed `node_modules` did not include Vite. Validate the full deployment in the target server environment before public release.
