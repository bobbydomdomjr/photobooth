<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="dark">
    <title>{{ $event->title }} · Live Slideshow — SnapBloom</title>
    <link rel="stylesheet" href="{{ asset('css/photobooth-full.css') }}">
    <style>
        :root { color-scheme: dark; }
        body.slideshow-body { min-height:100vh; min-height:100dvh; overflow:hidden; background:radial-gradient(ellipse at 50% -15%,#553044 0,transparent 54%),#100d12; }
        .slideshow-top { flex:none; padding:18px clamp(16px,3vw,42px); border-bottom:1px solid #ffffff12; }
        .slideshow-top .brand { color:#fff; }
        .slideshow-heading { min-width:0; display:grid; gap:5px; }
        .slideshow-heading h1 { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .slideshow-heading .eyebrow { margin:0; }
        .slideshow-live { display:inline-flex; align-items:center; gap:8px; border:1px solid #ffffff20; border-radius:999px; padding:8px 11px; color:#f4e8ef; background:#ffffff08; font-size:11px; white-space:nowrap; }
        .slideshow-live-dot { width:7px; height:7px; border-radius:50%; background:#45d99a; box-shadow:0 0 0 4px #45d99a20; }
        .slideshow-main { flex:1; min-height:0; display:flex; flex-direction:column; }
        .slideshow-screen { flex:1; min-height:0; height:calc(100dvh - 150px); padding:clamp(14px,3vw,36px); display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .slideshow-screen img,.slideshow-screen video { max-width:100%; max-height:calc(100dvh - 235px); width:auto; height:auto; object-fit:contain; border-radius:12px; box-shadow:0 28px 90px #0008; animation:slideshow-in .45s cubic-bezier(.2,.75,.25,1) both; }
        .slideshow-screen .slideshow-video { width:auto; height:auto; max-width:min(100%,1400px); }
        .slideshow-screen.is-changing { animation:slideshow-glow .45s ease; }
        .slideshow-wait { max-width:460px; padding:26px; }
        .slideshow-wait span { display:inline-grid; place-items:center; width:78px; height:78px; border:1px solid #ff8fbd45; border-radius:25px; background:#ff4f9618; font-size:40px; }
        .slideshow-wait h2 { margin:18px 0 7px; }
        .slideshow-wait p { max-width:360px; margin:0 auto; color:#ab9ba9; font-size:13px; line-height:1.6; }
        .slideshow-bottom { flex:none; padding:14px clamp(16px,3vw,42px) max(14px,env(safe-area-inset-bottom)); border-top:1px solid #ffffff12; background:#100d12d9; }
        .slideshow-meta { min-width:0; display:grid; gap:4px; }
        .slideshow-meta strong { color:#fff; font-size:12px; letter-spacing:0; }
        .slideshow-meta small { color:#b9aab8; font-size:10px; }
        .slideshow-controls { display:flex; align-items:center; justify-content:flex-end; gap:8px; flex-wrap:wrap; }
        .slideshow-control { min-height:38px; border:1px solid #ffffff24; border-radius:11px; padding:9px 12px; color:#f8edf3; background:#ffffff0b; font-size:11px; font-weight:750; }
        .slideshow-control:hover { background:#ffffff17; }
        .slideshow-control-primary { color:#fff; border-color:var(--accent); background:var(--accent); }
        .slideshow-control-primary:hover { filter:brightness(1.06); }
        .slideshow-control:disabled { opacity:.35; cursor:not-allowed; }
        .slideshow-counter { min-width:50px; text-align:center; color:#f4d6e4; font-size:11px; font-variant-numeric:tabular-nums; }
        .slideshow-status { position:fixed; left:50%; bottom:85px; z-index:10; transform:translate(-50%,8px); max-width:calc(100% - 24px); padding:9px 13px; border:1px solid #ffffff20; border-radius:10px; background:#211923ed; color:#f8edf3; box-shadow:0 8px 30px #0004; font-size:11px; opacity:0; pointer-events:none; transition:opacity .2s,transform .2s; }
        .slideshow-status.visible { opacity:1; transform:translate(-50%,0); }
        @keyframes slideshow-in { from { opacity:0; transform:translateY(9px) scale(.985); } to { opacity:1; transform:translateY(0) scale(1); } }
        @keyframes slideshow-glow { 0% { filter:brightness(.7); } 100% { filter:brightness(1); } }
        @media (max-width:700px) {
            body.slideshow-body { overflow:auto; }
            .slideshow-top { align-items:flex-start; flex-wrap:wrap; padding:13px 15px; }
            .slideshow-heading { order:3; flex:1 0 100%; }
            .slideshow-heading h1 { font-size:17px; }
            .slideshow-live { margin-left:auto; }
            .slideshow-screen { min-height:55vh; height:calc(100dvh - 215px); padding:12px; }
            .slideshow-screen img,.slideshow-screen video { max-height:calc(100dvh - 300px); border-radius:8px; }
            .slideshow-bottom { align-items:flex-start; flex-direction:column; gap:12px; padding:12px 15px max(12px,env(safe-area-inset-bottom)); }
            .slideshow-controls { width:100%; justify-content:space-between; gap:6px; }
            .slideshow-control { flex:1; padding:9px 8px; }
            .slideshow-counter { min-width:45px; }
            .slideshow-status { bottom:118px; }
        }
        @media (prefers-reduced-motion:reduce) {
            .slideshow-screen img,.slideshow-screen video,.slideshow-screen.is-changing { animation:none; }
            .slideshow-status { transition:none; }
        }
    </style>
</head>
<body class="slideshow-body">
    <header class="slideshow-top">
        <a class="brand" href="{{ route('photobooth.gallery', $event->slug) }}" aria-label="Return to event gallery">
            <span class="brand-mark">✦</span><span>Snap<span>Bloom</span></span>
        </a>
        <div class="slideshow-heading">
            <p class="eyebrow">LIVE EVENT SLIDESHOW</p>
            <h1>{{ $event->title }}</h1>
        </div>
        <span class="slideshow-live"><span class="slideshow-live-dot" aria-hidden="true"></span><span id="connectionLabel">Connecting to gallery…</span></span>
    </header>

    <main class="slideshow-main">
        <section class="slideshow-screen" id="slideshowScreen" aria-label="Event photos" aria-live="polite">
            <div class="slideshow-wait" id="slideshowWait">
                <span aria-hidden="true">✦</span>
                <h2>Making memories together</h2>
                <p>Approved event photos will appear here automatically. The display refreshes as new captures are shared to the gallery.</p>
            </div>
        </section>
    </main>

    <footer class="slideshow-bottom">
        <div class="slideshow-meta">
            <strong id="slideCaption">Waiting for the first shared photo</strong>
            <small id="slideSubcaption">Gallery updates automatically every few seconds</small>
        </div>
        <div class="slideshow-controls" aria-label="Slideshow controls">
            <button class="slideshow-control" type="button" id="previousSlide" disabled aria-label="Previous photo">← Previous</button>
            <span class="slideshow-counter" id="slideCounter" aria-live="polite">0 / 0</span>
            <button class="slideshow-control" type="button" id="nextSlide" disabled aria-label="Next photo">Next →</button>
            <button class="slideshow-control" type="button" id="togglePlayback" aria-pressed="false">Ⅱ Pause</button>
            <button class="slideshow-control slideshow-control-primary" type="button" id="toggleFullscreen">⛶ Full screen</button>
        </div>
    </footer>
    <div class="slideshow-status" id="slideshowStatus" role="status" aria-live="polite"></div>

    <script>
        (() => {
            'use strict';

            const feedUrl = @json(route('photobooth.gallery.feed', $event->slug));
            const screen = document.getElementById('slideshowScreen');
            const waitPanel = document.getElementById('slideshowWait');
            const connectionLabel = document.getElementById('connectionLabel');
            const slideCaption = document.getElementById('slideCaption');
            const slideSubcaption = document.getElementById('slideSubcaption');
            const slideCounter = document.getElementById('slideCounter');
            const previousButton = document.getElementById('previousSlide');
            const nextButton = document.getElementById('nextSlide');
            const playbackButton = document.getElementById('togglePlayback');
            const fullscreenButton = document.getElementById('toggleFullscreen');
            const statusBox = document.getElementById('slideshowStatus');

            let captures = [];
            let currentIndex = 0;
            let paused = false;
            let lastFeedSuccess = 0;
            let rotateTimer = null;
            let statusTimer = null;

            function formatTime(value) {
                if (!value) return 'Recently shared';
                const date = new Date(value);
                return Number.isNaN(date.getTime()) ? 'Recently shared' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            }

            function notify(message) {
                statusBox.textContent = message;
                statusBox.classList.add('visible');
                window.clearTimeout(statusTimer);
                statusTimer = window.setTimeout(() => statusBox.classList.remove('visible'), 2600);
            }

            function renderSlide(animate = true) {
                const capture = captures[currentIndex];
                screen.replaceChildren();

                if (!capture) {
                    screen.appendChild(waitPanel);
                    waitPanel.hidden = false;
                    slideCaption.textContent = 'Waiting for the first shared photo';
                    slideSubcaption.textContent = 'New gallery captures will appear automatically';
                    slideCounter.textContent = '0 / 0';
                    previousButton.disabled = true;
                    nextButton.disabled = true;
                    return;
                }

                const isVideo = String(capture.mime_type || '').startsWith('video/');
                const media = document.createElement(isVideo ? 'video' : 'img');
                media.className = isVideo ? 'slideshow-media slideshow-video' : 'slideshow-media';
                media.src = capture.media_url;
                if (isVideo) {
                    media.muted = true;
                    media.autoplay = true;
                    media.loop = true;
                    media.playsInline = true;
                    media.setAttribute('aria-label', 'Shared event video');
                    media.addEventListener('error', () => notify('This video could not be loaded. Moving to another photo shortly.'));
                } else {
                    media.alt = 'Shared event photo';
                    media.decoding = 'async';
                    media.addEventListener('error', () => notify('This photo could not be loaded. Try refreshing the slideshow.'));
                }
                screen.appendChild(media);
                if (animate) {
                    screen.classList.remove('is-changing');
                    void screen.offsetWidth;
                    screen.classList.add('is-changing');
                }

                slideCaption.textContent = `${String(capture.mode || 'photo').replaceAll('_', ' ').toUpperCase()} · ${formatTime(capture.created_at)}`;
                slideSubcaption.textContent = 'Shared to the event gallery';
                slideCounter.textContent = `${currentIndex + 1} / ${captures.length}`;
                previousButton.disabled = captures.length < 2;
                nextButton.disabled = captures.length < 2;
            }

            async function refreshFeed() {
                try {
                    const response = await fetch(feedUrl, {
                        method: 'GET',
                        credentials: 'same-origin',
                        cache: 'no-store',
                        headers: { 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' }
                    });
                    if (response.status === 401 || response.status === 403) {
                        connectionLabel.textContent = 'Gallery access expired';
                        slideSubcaption.textContent = 'Return to the host gallery, unlock it again, and relaunch the slideshow.';
                        return;
                    }
                    if (!response.ok) throw new Error('Gallery feed unavailable');
                    const incoming = await response.json();
                    if (!Array.isArray(incoming)) throw new Error('Unexpected gallery response');

                    const currentToken = captures[currentIndex]?.token || null;
                    captures = incoming.filter(item => item && item.token && item.media_url && item.mime_type);
                    const preservedIndex = currentToken ? captures.findIndex(item => item.token === currentToken) : -1;
                    if (preservedIndex >= 0) currentIndex = preservedIndex;
                    else currentIndex = Math.min(currentIndex, Math.max(captures.length - 1, 0));

                    lastFeedSuccess = Date.now();
                    connectionLabel.textContent = 'Gallery connected';
                    renderSlide(false);
                } catch (error) {
                    connectionLabel.textContent = 'Reconnecting…';
                    if (!captures.length) {
                        slideSubcaption.textContent = 'Unable to reach the gallery feed. Checking again automatically.';
                    }
                }
            }

            function goTo(index) {
                if (captures.length < 2) return;
                currentIndex = (index + captures.length) % captures.length;
                renderSlide(true);
            }

            previousButton.addEventListener('click', () => goTo(currentIndex - 1));
            nextButton.addEventListener('click', () => goTo(currentIndex + 1));
            playbackButton.addEventListener('click', () => {
                paused = !paused;
                playbackButton.textContent = paused ? '▶ Play' : 'Ⅱ Pause';
                playbackButton.setAttribute('aria-pressed', String(paused));
                notify(paused ? 'Slideshow paused' : 'Slideshow resumed');
            });
            fullscreenButton.addEventListener('click', async () => {
                try {
                    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
                    else await document.exitFullscreen();
                } catch (error) {
                    notify('Full-screen mode is not available in this browser.');
                }
            });
            document.addEventListener('fullscreenchange', () => {
                fullscreenButton.textContent = document.fullscreenElement ? '⛶ Exit full screen' : '⛶ Full screen';
            });
            document.addEventListener('keydown', event => {
                if (event.key === 'ArrowRight') goTo(currentIndex + 1);
                else if (event.key === 'ArrowLeft') goTo(currentIndex - 1);
                else if (event.code === 'Space' && !['INPUT', 'TEXTAREA', 'BUTTON'].includes(document.activeElement?.tagName)) {
                    event.preventDefault();
                    playbackButton.click();
                } else if (event.key.toLowerCase() === 'f') fullscreenButton.click();
            });
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) return;
                refreshFeed();
            });

            window.setInterval(() => {
                if (!paused && !document.hidden && captures.length > 1) goTo(currentIndex + 1);
            }, 8000);
            window.setInterval(() => {
                if (!document.hidden) refreshFeed();
                if (lastFeedSuccess && Date.now() - lastFeedSuccess > 20000) connectionLabel.textContent = 'Reconnecting…';
            }, 5000);

            renderSlide(false);
            refreshFeed();
        })();
    </script>
</body>
</html>
