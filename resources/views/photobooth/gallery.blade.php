<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ $event->title }} · Host Gallery</title>
    <link rel="stylesheet" href="{{ asset('css/photobooth-full.css') }}?v=13">
    <link rel="stylesheet" href="{{ asset('css/host-gallery.css') }}?v=1">
</head>
<body class="gallery-body">
    <header class="admin-top">
        <a class="brand" href="{{ route('photobooth.event', $event->slug) }}">
            <span class="brand-mark">✦</span><span>Snap<span>Bloom</span></span>
        </a>
        <nav class="top-actions" aria-label="Gallery actions">
            <a class="secondary-link" href="{{ route('photobooth.slideshow', $event->slug) }}" target="_blank" rel="noopener">Open live slideshow ↗</a>
            <a class="secondary-link" href="{{ route('photobooth.admin.dashboard') }}">Host Studio</a>
        </nav>
    </header>

    <main class="gallery-container">
        <p class="eyebrow">PRIVATE MASTER GALLERY</p>
        <h1>{{ $event->title }}</h1>
        <p>Approved event captures refresh automatically. Guests must opt in when saving, or the host can publish a saved capture from Host Studio.</p>

        <div class="gallery-toolbar">
            <span id="galleryStatus" role="status" aria-live="polite">{{ $captures->count() }} shared capture(s) · Live refresh starting</span>
            <button class="secondary-btn" id="refreshGalleryButton" type="button">Refresh now</button>
            <button class="primary-btn" id="launchSlideshowButton" type="button">Launch TV slideshow</button>
        </div>
        <p id="galleryFeedback" class="tiny-status" role="status" aria-live="polite" hidden></p>

        <div class="gallery-grid" id="galleryGrid" aria-live="polite">
            @forelse($captures as $capture)
                <article class="gallery-card" data-token="{{ $capture->token }}">
                    <a href="{{ route('photobooth.share', $capture->token) }}" target="_blank" rel="noopener" class="gallery-media">
                        @if($capture->isVideo())
                            <video src="{{ route('photobooth.media', $capture->token) }}" muted playsinline preload="metadata" onerror="this.closest('.gallery-media')?.classList.add('media-unavailable'); this.style.display='none';"></video>
                        @else
                            <img src="{{ route('photobooth.media', $capture->token) }}" alt="Saved event capture" loading="lazy" onerror="this.onerror=null; this.closest('.gallery-media')?.classList.add('media-unavailable'); this.style.display='none';">
                        @endif
                    </a>
                    <div class="gallery-card-foot">
                        <span>{{ strtoupper($capture->mode) }} · {{ $capture->created_at?->format('H:i') }}</span>
                        <a href="{{ route('photobooth.media', ['token' => $capture->token, 'download' => 1]) }}">Download ↓</a>
                    </div>
                </article>
            @empty
                <div class="empty-gallery" id="emptyGalleryState">
                    <span aria-hidden="true">♡</span>
                    <strong>No shared captures yet</strong>
                    <small>On the booth screen, check “Include in the host gallery” before selecting “Save &amp; make QR”. The choice is optional so guests stay in control of where their photos appear.</small>
                    <a class="secondary-link" href="{{ route('photobooth.event', $event->slug) }}">Open this event’s booth ↗</a>
                </div>
            @endforelse
        </div>
    </main>

    <script>
    (() => {
        const feedUrl = @json(route('photobooth.gallery.feed', $event->slug));
        const shareBase = @json(url('/share'));
        const grid = document.getElementById('galleryGrid');
        const status = document.getElementById('galleryStatus');
        const feedback = document.getElementById('galleryFeedback');
        const refreshButton = document.getElementById('refreshGalleryButton');
        const slideshowButton = document.getElementById('launchSlideshowButton');
        let refreshInProgress = false;

        function setFeedback(message, isError = false) {
            feedback.textContent = message;
            feedback.hidden = !message;
            feedback.classList.toggle('error', isError);
        }

        function showEmptyState() {
            if (grid.querySelector('.empty-gallery')) return;
            const empty = document.createElement('div');
            empty.className = 'empty-gallery';
            empty.id = 'emptyGalleryState';
            const icon = document.createElement('span');
            icon.setAttribute('aria-hidden', 'true');
            icon.textContent = '♡';
            const heading = document.createElement('strong');
            heading.textContent = 'No shared captures yet';
            const note = document.createElement('small');
            note.textContent = 'Guests must check “Include in the host gallery” before saving, or the host can publish an existing capture from Host Studio.';
            empty.append(icon, heading, note);
            grid.appendChild(empty);
        }

        function createCaptureCard(item) {
            const card = document.createElement('article');
            card.className = 'gallery-card gallery-card-enter';
            card.dataset.token = item.token;

            const link = document.createElement('a');
            link.className = 'gallery-media';
            link.href = `${shareBase}/${encodeURIComponent(item.token)}`;
            link.target = '_blank';
            link.rel = 'noopener';

            let media;
            if (String(item.mime_type || '').startsWith('video/')) {
                media = document.createElement('video');
                media.muted = true;
                media.playsInline = true;
                media.preload = 'metadata';
            } else {
                media = document.createElement('img');
                media.alt = 'Saved event capture';
                media.loading = 'lazy';
            }
            media.addEventListener('error', () => {
                link.classList.add('media-unavailable');
                media.style.display = 'none';
            }, { once: true });
            media.src = item.media_url;
            link.appendChild(media);

            const footer = document.createElement('div');
            footer.className = 'gallery-card-foot';
            const label = document.createElement('span');
            let timeLabel = '';
            if (item.created_at) {
                const date = new Date(item.created_at);
                if (!Number.isNaN(date.getTime())) {
                    timeLabel = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                }
            }
            label.textContent = `${String(item.mode || 'photo').toUpperCase()}${timeLabel ? ` · ${timeLabel}` : ''}`;
            const download = document.createElement('a');
            download.href = item.download_url;
            download.textContent = 'Download ↓';
            footer.append(label, download);
            card.append(link, footer);
            return card;
        }

        async function refreshGallery(manual = false) {
            if (refreshInProgress) return;
            refreshInProgress = true;
            refreshButton.disabled = true;
            if (manual) setFeedback('Checking for new captures…');

            try {
                const response = await fetch(feedUrl, {
                    method: 'GET',
                    credentials: 'same-origin',
                    cache: 'no-store',
                    headers: { 'Accept': 'application/json', 'Cache-Control': 'no-cache' }
                });

                if (response.status === 401 || response.status === 403) {
                    throw new Error('Gallery access expired. Reload this page and unlock the gallery with the event PIN again.');
                }
                if (!response.ok) {
                    throw new Error(`Gallery refresh failed (HTTP ${response.status}). Check that the event gallery is enabled, then retry.`);
                }

                const items = await response.json();
                if (!Array.isArray(items)) throw new Error('The gallery returned an unexpected response. Refresh the page and try again.');

                const received = new Set(items.filter(item => item && item.token).map(item => String(item.token)));
                const existing = new Map([...grid.querySelectorAll('.gallery-card[data-token]')].map(card => [card.dataset.token, card]));

                // Remove entries that the host has hidden or deleted since the previous refresh.
                existing.forEach((card, token) => {
                    if (!received.has(token)) card.remove();
                });

                // Add recently shared captures; existing cards are retained to avoid flicker.
                for (const item of items) {
                    if (!item || !item.token || !item.media_url || !item.download_url) continue;
                    const token = String(item.token);
                    if (!grid.querySelector(`[data-token="${CSS.escape(token)}"]`)) {
                        grid.prepend(createCaptureCard(item));
                    }
                }

                if (items.length) {
                    grid.querySelector('.empty-gallery')?.remove();
                } else {
                    showEmptyState();
                }

                const count = grid.querySelectorAll('.gallery-card[data-token]').length;
                status.textContent = `${count} shared capture${count === 1 ? '' : 's'} · Live refresh on`;
                setFeedback(manual ? 'Gallery refreshed.' : '');
            } catch (error) {
                setFeedback(error?.message || 'Could not refresh the host gallery. Check your connection and retry.', true);
                status.textContent = 'Gallery refresh needs attention';
            } finally {
                refreshInProgress = false;
                refreshButton.disabled = false;
            }
        }

        refreshButton.addEventListener('click', () => refreshGallery(true));
        slideshowButton.addEventListener('click', () => {
            window.open(@json(route('photobooth.slideshow', $event->slug)), '_blank', 'noopener');
        });
        refreshGallery(false);
        window.setInterval(() => refreshGallery(false), 5000);
    })();
    </script>
</body>
</html>
