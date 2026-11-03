# SnapBloom Photo Booth — v11 UI refinement

This package builds on the existing v10 Laravel 13 installation. The UI update redesigns the floating live shot review and the Customize window while preserving capture and event features.

## What's improved

- **Photo wall review:** captured shots appear individually as tilted instant-photo prints on a transparent floating surface. There is no large enclosing card on the side.
- **Clear retake controls:** hover/focus each print for Retake/Replace and Remove actions; controls remain visible on narrow touch devices.
- **Organized customization:** the editor has four tabs—Layout, Frames, Look, and Text & stickers—with a persistent final preview on the left and one focused group of controls on the right.
- **Template alignment:** a frame with a fixed `layoutKey` automatically selects its matching layout and recomposes the final preview. A mismatch notice explains any unfilled slots or extra shots not included in the chosen design.
- **Preserved workflows:** Start Camera, separate capture, transparent prepare/countdown, sound, palm detection, frame templates and Canva uploads, retake, print setup, download, save and QR sharing remain in the application.

## Update an existing project

Use `photobooth-ui-redesign-v11-update.zip` to replace only:

- `resources/views/photobooth.blade.php`
- `public/css/photobooth-full.css`
- `public/js/photobooth-full.js`

Then run:

```bash
php artisan view:clear
php artisan optimize:clear
```

Refresh the app with Ctrl+F5. That earlier v11 UI-only bundle did not require a database migration. The current hands-free release documented below adds event-specific settings and requires its new migration. See `INSTALL-LARAGON.txt` for the general Laragon setup steps.

## Hands-free guest mode — October 2026 update

This update adds automatic face-in-frame capture for event guest screens, event-specific organizer settings, an optional voice-command fallback, a Screen Wake Lock request where supported, and a private photo-download fallback when the server upload fails.

### Apply the update

1. Back up your working project and keep your existing `.env`, database, `storage/app/private` captures, and uploaded frame artwork.
2. Copy the updated project files into your Laravel project.
3. Run the new migration:

   ```bash
   php artisan migrate
   php artisan view:clear
   php artisan optimize:clear
   ```

4. Sign in at `/studio/admin`, edit the event, and review its **Hands-free photo booth** settings.
5. Use the event dashboard’s **Guest preview** link. Guests tap **Start Photo Booth** once to grant camera permission; detection and multi-shot capture then run automatically when a face remains in frame.

### Expected behavior and limits

- Camera access must be allowed by the browser and normally requires HTTPS (localhost is permitted for development).
- Automatic face detection currently loads MediaPipe from a CDN, so the device needs internet access for that library unless the project is later configured to serve those assets locally.
- After capture, the finished strip is uploaded privately and a QR code is shown. In the guest screen, the QR dialog closes after 45 seconds so the next session can start without an organizer touching the kiosk. If the upload fails, a local **Download photo** fallback appears.
- Voice commands and screen wake lock are optional progressive enhancements; browser and operating-system support varies. Manual capture remains available if automatic detection cannot load.
- Before public deployment, test camera selection, guest reset, private QR sharing, and the chosen event settings on actual iOS, Android, tablet, and laptop devices.
