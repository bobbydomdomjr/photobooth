<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="theme-color" content="#ff4f91">
    <meta name="application-name" content="SnapBloom Photo Booth">
    <link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
    <meta name="description" content="Create beautiful photo strips, personalize them with frames and effects, and keep the moments worth remembering with SnapBloom Photo Booth.">
    <title>SnapBloom — Make a memory</title>
    <link rel="stylesheet" href="{{ asset('css/photobooth-landing.css') }}?v=2">
</head>
<body class="landing-page">
    <header class="landing-header">
        <nav class="landing-nav" aria-label="Main navigation">
            <a class="landing-brand" href="{{ route('photobooth.home') }}" aria-label="SnapBloom home">
                <span class="landing-brand-mark" aria-hidden="true">✦</span>
                <span>Snap<span class="brand-accent">Bloom</span></span>
            </a>
            <div class="landing-nav-links">
                <a href="#experience">Experience</a>
                <a href="#how-it-works">How it works</a>
                <a href="{{ route('photobooth.admin.login') }}">Organizer panel</a>
            </div>
            <a class="landing-nav-cta" href="{{ route('photobooth.booth') }}">Open Photo Booth <span aria-hidden="true">↗</span></a>
            <button class="landing-menu-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="landingMobileNav">
                <span></span><span></span><span></span>
            </button>
        </nav>
        <div class="landing-mobile-nav" id="landingMobileNav" hidden>
            <a href="#experience">Experience</a>
            <a href="#how-it-works">How it works</a>
            <a href="{{ route('photobooth.admin.login') }}">Organizer panel</a>
            <a href="{{ route('photobooth.booth') }}">Open Photo Booth ↗</a>
        </div>
    </header>

    <main>
        <section class="landing-hero" aria-labelledby="heroTitle">
            <div class="hero-copy">
                <div class="hero-eyebrow"><span class="eyebrow-dot"></span> YOUR MOMENT. YOUR STYLE.</div>
                <h1 id="heroTitle">Little moments.<br><span>Lovely memories.</span></h1>
                <p class="hero-description">Make a photo strip that feels like you. Capture the laughs, choose your look, and leave with something worth keeping.</p>
                <div class="hero-actions">
                    <a class="button-primary" href="{{ route('photobooth.booth') }}"><span class="button-icon" aria-hidden="true">▣</span> Start your photo booth <span aria-hidden="true">→</span></a>
                    <a class="button-secondary" href="#how-it-works">See how it works <span aria-hidden="true">↓</span></a>
                </div>
                <div class="hero-benefits" aria-label="Photo booth benefits">
                    <span><span aria-hidden="true">✓</span> No guest account needed</span>
                    <span><span aria-hidden="true">✓</span> Customize after capture</span>
                    <span><span aria-hidden="true">✓</span> Download and share</span>
                </div>
            </div>

            <div class="hero-art" aria-label="Illustration of a photo booth and finished photo strip">
                <div class="art-orbit orbit-one"></div>
                <div class="art-orbit orbit-two"></div>
                <div class="art-spark spark-one" aria-hidden="true">✦</div>
                <div class="art-spark spark-two" aria-hidden="true">✧</div>
                <div class="art-sticker sticker-heart" aria-hidden="true">♡</div>
                <div class="booth-demo">
                    <div class="demo-topbar">
                        <div class="demo-window-dots" aria-hidden="true"><i></i><i></i><i></i></div>
                        <span class="demo-brand">SNAPBLOOM STUDIO</span>
                        <span class="demo-ready"><i></i> READY</span>
                    </div>
                    <div class="demo-camera-scene">
                        <div class="scene-sun"></div>
                        <div class="scene-cloud cloud-one"></div>
                        <div class="scene-cloud cloud-two"></div>
                        <div class="scene-person scene-person-left"><i class="person-hair"></i><i class="person-head"></i><i class="person-body"></i></div>
                        <div class="scene-person scene-person-right"><i class="person-hair"></i><i class="person-head"></i><i class="person-body"></i></div>
                        <span class="scene-doodle doodle-one">✧</span>
                        <span class="scene-doodle doodle-two">♡</span>
                        <span class="scene-frame-corner corner-one"></span>
                        <span class="scene-frame-corner corner-two"></span>
                        <div class="demo-countdown">3</div>
                    </div>
                    <div class="demo-controls">
                        <div class="demo-mini-strip" aria-hidden="true"><i class="mini-shot mini-shot-one"></i><i class="mini-shot mini-shot-two"></i><i class="mini-shot mini-shot-three"></i><i class="mini-shot mini-shot-four"></i></div>
                        <span class="demo-shutter" aria-hidden="true"><i></i></span>
                        <span class="demo-control-menu" aria-hidden="true">•••</span>
                    </div>
                </div>
                <div class="floating-label label-layout"><span class="label-icon" aria-hidden="true">▥</span><span><strong>4-photo classic</strong><small>Your favorite layout</small></span></div>
                <div class="floating-label label-customize"><span class="label-check" aria-hidden="true">✓</span><span><strong>Make it yours</strong><small>Frames, colors & stickers</small></span></div>
                <div class="hero-art-caption">A little keepsake made in a few clicks.</div>
            </div>
        </section>

        <section class="experience-section" id="experience" aria-labelledby="experienceTitle">
            <div class="section-heading">
                <span class="section-eyebrow">MADE FOR THE MOMENTS THAT MATTER</span>
                <h2 id="experienceTitle">More than a photo.<br><span>A memory you can take with you.</span></h2>
                <p>From office celebrations to birthdays and reunions, SnapBloom makes the photo booth experience simple for everyone.</p>
            </div>
            <div class="feature-grid">
                <article class="feature-card">
                    <div class="feature-icon icon-camera" aria-hidden="true">⌁</div>
                    <h3>Capture with ease</h3>
                    <p>A clear live camera preview, friendly countdown, and flexible photo layouts keep every session simple.</p>
                    <span class="feature-index">01</span>
                </article>
                <article class="feature-card">
                    <div class="feature-icon icon-frame" aria-hidden="true">▣</div>
                    <h3>Customize your way</h3>
                    <p>After taking your photos, open Customize to choose a frame, adjust the look, and add fun details.</p>
                    <span class="feature-index">02</span>
                </article>
                <article class="feature-card">
                    <div class="feature-icon icon-share" aria-hidden="true">↗</div>
                    <h3>Keep and share</h3>
                    <p>Download your finished strip, prepare it for printing, or save it for a shareable QR link.</p>
                    <span class="feature-index">03</span>
                </article>
                <article class="feature-card">
                    <div class="feature-icon icon-event" aria-hidden="true">✳</div>
                    <h3>Ready for events</h3>
                    <p>Event hosts can set a theme and welcome message so every guest gets an experience that fits the occasion.</p>
                    <span class="feature-index">04</span>
                </article>
            </div>
        </section>

        <section class="steps-section" id="how-it-works" aria-labelledby="stepsTitle">
            <div class="steps-heading">
                <span class="section-eyebrow">THREE SIMPLE STEPS</span>
                <h2 id="stepsTitle">Strike a pose. We’ll handle the rest.</h2>
            </div>
            <div class="steps-grid">
                <article class="step-card"><span class="step-number">01</span><div><h3>Start your session</h3><p>Open the booth and allow camera access. Choose a layout that suits your moment.</p></div></article>
                <article class="step-card"><span class="step-number">02</span><div><h3>Capture the fun</h3><p>Get into position, follow the countdown, and let each shot add to your strip.</p></div></article>
                <article class="step-card"><span class="step-number">03</span><div><h3>Customize & keep it</h3><p>Open Customize to choose your frame and finishing touches, then download, print, or share.</p></div></article>
            </div>
            <div class="closing-cta">
                <div><span class="section-eyebrow">YOUR NEXT FAVORITE PHOTO STARTS HERE</span><h2>Ready for your photo moment?</h2><p>No complicated setup. Just you, your people, and a memory in the making.</p></div>
                <a class="button-primary" href="{{ route('photobooth.booth') }}">Launch Photo Booth <span aria-hidden="true">→</span></a>
            </div>
        </section>
    </main>

    <footer class="landing-footer">
        <a class="landing-brand" href="{{ route('photobooth.home') }}"><span class="landing-brand-mark" aria-hidden="true">✦</span><span>Snap<span class="brand-accent">Bloom</span></span></a>
        <p>Little moments. Lovely memories.</p>
        <a href="{{ route('photobooth.admin.login') }}">Host Studio ↗</a>
        <span class="footer-copy">© {{ date('Y') }} SnapBloom Photo Booth</span>
    </footer>

    <script>
        (() => {
            const toggle = document.querySelector('.landing-menu-toggle');
            const nav = document.getElementById('landingMobileNav');
            if (!toggle || !nav) return;
            toggle.addEventListener('click', () => {
                const isOpen = toggle.getAttribute('aria-expanded') === 'true';
                toggle.setAttribute('aria-expanded', String(!isOpen));
                nav.hidden = isOpen;
            });
            nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
                nav.hidden = true;
                toggle.setAttribute('aria-expanded', 'false');
            }));
        })();
    </script>
    <script src="{{ asset('js/photobooth-pwa.js') }}?v=1" defer></script>
</body>
</html>
