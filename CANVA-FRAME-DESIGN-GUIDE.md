# Canva Frame Template Guide — SnapBloom v6

SnapBloom includes six built-in frames and supports uploaded Canva frame overlays. Hosts upload frame designs from **Host Studio → Frame template library**. Guests choose a design from the **Frames** tool or from **Preview & customize**. The chosen frame is composed into the finished PNG, download, and print sheets.

## Best Canva setup for photo cut-out frames

1. Create a custom-size Canva design using the matching dimensions in the table below.
2. Keep the background transparent. The areas where guest photos should show through must also be transparent; do not place a solid rectangle behind the photo windows.
3. Put the decorative artwork, border, text, date, event logo, and illustrations on the transparent overlay.
4. Export as **PNG with transparent background**. Do not export as JPG; JPG cannot preserve transparency.
5. In Host Studio, upload the PNG, give it a clear name, and choose the same layout that you used in Canva.
6. Choose **All events** for a reusable frame or select one event to limit it to that event.

### Recommended canvas sizes

| Layout | Canvas width × height |
|---|---:|
| 2 photos · Wide | 600 × 260 px |
| 2 photos · Strip | 600 × 1,580 px |
| 3 photos · Strip | 600 × 1,575 px |
| 4 photos · Classic strip | 600 × 1,560 px |
| 4 photos · Grid | 600 × 520 px |
| 4 photos · Square | 600 × 520 px |
| 6 photos · Strip | 600 × 1,548 px |
| 6 photos · Grid | 600 × 750 px |
| 9 photos · Grid | 600 × 540 px |

Larger canvas sizes are okay if their aspect ratio is the same. SnapBloom resizes your uploaded PNG to fit the corresponding output canvas. For the transparent windows to line up, the Canva design must use the selected layout and keep its photo openings in the matching slot positions.

## What does “Any layout” mean?

Select **Any layout · decorative overlay only** for a simple border, corner ornaments, confetti, or similar decoration that is stretched over the regular photo strip. Use a specific layout for designs with precisely positioned transparent photo windows. Specific-layout templates automatically select that layout before capture. If a session already has a different number of photos, SnapBloom asks the guest to use a matching frame/session rather than produce empty, misaligned slots.

## Frame library management

- **All events and personal booth**: the design appears on `/` and on event booth pages.
- **One event**: the design appears on that event's `/e/{slug}` page and is not shown to unrelated events.
- **Hide from guests**: keeps the uploaded file in the host library but removes it from public booth pickers.
- **Delete**: removes the template record and its uploaded PNG from public storage. Previously downloaded PNGs/prints are not changed.

## Troubleshooting

- If the PNG is missing in the picker, run `php artisan storage:link` and confirm the `public/storage` link exists.
- If Laravel says the frame-template table is missing, run `php artisan migrate` after merging v6.
- If the picture hides the captured photos, the PNG likely has a solid background or the photo openings were not actually transparent. Re-export with transparent background and cut-out areas.
- If the frame edges align but photo windows do not, confirm the selected layout and Canva aspect ratio. A frame created for a four-photo strip will not match a nine-photo grid.
