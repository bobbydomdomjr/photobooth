@php
    $builtinFrameTemplates = [
        ['id' => 'builtin-rose-gold', 'name' => 'Rose Gold', 'description' => 'Soft blush and rose-gold trim.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/rose-gold.svg'), 'source' => 'Included'],
        ['id' => 'builtin-midnight-gold', 'name' => 'Midnight Gold', 'description' => 'Navy and gold formal frame.', 'category' => 'Professional', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/midnight-gold.svg'), 'source' => 'Included'],
        ['id' => 'builtin-botanical', 'name' => 'Botanical', 'description' => 'Soft greenery for garden and wedding themes.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/botanical.svg'), 'source' => 'Included'],
        ['id' => 'builtin-birthday-pop', 'name' => 'Birthday Pop', 'description' => 'Colorful celebratory confetti.', 'category' => 'Birthday', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/birthday-pop.svg'), 'source' => 'Included'],
        ['id' => 'builtin-film-classic', 'name' => 'Film Classic', 'description' => 'Classic black film-border style.', 'category' => 'Party', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/film-classic.svg'), 'source' => 'Included'],
        ['id' => 'builtin-lilac-dream', 'name' => 'Lilac Dream', 'description' => 'Lilac outline with dreamy details.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/lilac-dream.svg'), 'source' => 'Included'],
        ['id' => 'builtin-couples-love', 'name' => 'Couples in Love', 'description' => 'Soft hearts and paired accents for date-night photos.', 'category' => 'Romance', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/couples-love.svg'), 'source' => 'Included'],
        ['id' => 'builtin-valentines-day', 'name' => 'Valentine Sweetheart', 'description' => 'Pink and red hearts for Valentine’s Day.', 'category' => 'Romance', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/valentines-day.svg'), 'source' => 'Included'],
        ['id' => 'builtin-wedding-elegance', 'name' => 'Wedding Elegance', 'description' => 'Classic ivory and gold-inspired wedding border.', 'category' => 'Romance', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/wedding-elegance.svg'), 'source' => 'Included'],
        ['id' => 'builtin-anniversary-gold', 'name' => 'Golden Anniversary', 'description' => 'Elegant gold rings and warm celebration details.', 'category' => 'Romance', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/anniversary-gold.svg'), 'source' => 'Included'],
        ['id' => 'builtin-birthday-pastel', 'name' => 'Pastel Birthday', 'description' => 'Pastel balloons for a sweet birthday party.', 'category' => 'Birthday', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/birthday-pastel.svg'), 'source' => 'Included'],
        ['id' => 'builtin-birthday-neon', 'name' => 'Neon Birthday Bash', 'description' => 'Bold neon party colors and confetti-style accents.', 'category' => 'Birthday', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/birthday-neon.svg'), 'source' => 'Included'],
        ['id' => 'builtin-kids-party', 'name' => 'Kids Party Fun', 'description' => 'Bright balloons and playful colors for kids’ parties.', 'category' => 'Birthday', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/kids-party.svg'), 'source' => 'Included'],
        ['id' => 'builtin-new-year-fireworks', 'name' => 'New Year Fireworks', 'description' => 'Midnight blue and fireworks for New Year celebrations.', 'category' => 'Holidays', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/new-year-fireworks.svg'), 'source' => 'Included'],
        ['id' => 'builtin-halloween-night', 'name' => 'Halloween Night', 'description' => 'Pumpkins, dark purple borders, and spooky accents.', 'category' => 'Holidays', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/halloween-night.svg'), 'source' => 'Included'],
        ['id' => 'builtin-christmas-holly', 'name' => 'Christmas Holly', 'description' => 'Classic evergreen and berry accents for Christmas.', 'category' => 'Holidays', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/christmas-holly.svg'), 'source' => 'Included'],
        ['id' => 'builtin-lunar-new-year', 'name' => 'Lunar New Year', 'description' => 'Lucky red and gold lantern-inspired decorations.', 'category' => 'Holidays', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/lunar-new-year.svg'), 'source' => 'Included'],
        ['id' => 'builtin-winter-snow', 'name' => 'Winter Wonderland', 'description' => 'Icy blue snowflakes for winter photos.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/winter-snow.svg'), 'source' => 'Included'],
        ['id' => 'builtin-easter-spring', 'name' => 'Easter Spring', 'description' => 'Pastel eggs and cheerful spring accents.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/easter-spring.svg'), 'source' => 'Included'],
        ['id' => 'builtin-summer-beach', 'name' => 'Summer Beach', 'description' => 'Sunny coastal colors for beach days and vacations.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/summer-beach.svg'), 'source' => 'Included'],
        ['id' => 'builtin-tropical-paradise', 'name' => 'Tropical Paradise', 'description' => 'Leafy green details and island-party colors.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/tropical-paradise.svg'), 'source' => 'Included'],
        ['id' => 'builtin-graduation-day', 'name' => 'Graduation Day', 'description' => 'Graduation cap accents for class celebrations.', 'category' => 'Milestones', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/graduation-day.svg'), 'source' => 'Included'],
        ['id' => 'builtin-baby-shower', 'name' => 'Baby Shower', 'description' => 'Soft clouds and pastel details for baby showers.', 'category' => 'Milestones', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/baby-shower.svg'), 'source' => 'Included'],
        ['id' => 'builtin-bridal-shower', 'name' => 'Bridal Shower', 'description' => 'Delicate rings and blush details for bridal showers.', 'category' => 'Milestones', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/bridal-shower.svg'), 'source' => 'Included'],
        ['id' => 'builtin-quinceanera', 'name' => 'Quinceañera Royal', 'description' => 'Regal purple and gold celebration ornament.', 'category' => 'Milestones', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/quinceanera.svg'), 'source' => 'Included'],
        ['id' => 'builtin-family-reunion', 'name' => 'Family Reunion', 'description' => 'Warm family-tree accents for group memories.', 'category' => 'Milestones', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/family-reunion.svg'), 'source' => 'Included'],
        ['id' => 'builtin-retro-disco', 'name' => 'Retro Disco', 'description' => 'Disco ball geometry and retro party colors.', 'category' => 'Party', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/retro-disco.svg'), 'source' => 'Included'],
        ['id' => 'builtin-fiesta-color', 'name' => 'Fiesta Color', 'description' => 'Colorful party bunting for fiestas and celebrations.', 'category' => 'Party', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/fiesta-color.svg'), 'source' => 'Included'],
        ['id' => 'builtin-corporate-elegant', 'name' => 'Corporate Classic', 'description' => 'Clean navy-and-silver styling for business events.', 'category' => 'Professional', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/corporate-elegant.svg'), 'source' => 'Included'],
        ['id' => 'builtin-travel-adventure', 'name' => 'Travel Adventure', 'description' => 'Compass and mountain details for travel memories.', 'category' => 'Travel', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/travel-adventure.svg'), 'source' => 'Included'],
        ['id' => 'builtin-pride-rainbow', 'name' => 'Pride Celebration', 'description' => 'Rainbow accents for pride and inclusive events.', 'category' => 'Celebrations', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/pride-rainbow.svg'), 'source' => 'Included'],
        ['id' => 'builtin-friendship-day', 'name' => 'Friendship Forever', 'description' => 'Friendly paired shapes and bright accents.', 'category' => 'Celebrations', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/friendship-day.svg'), 'source' => 'Included'],
        ['id' => 'builtin-floral-garden', 'name' => 'Floral Garden', 'description' => 'Blooming floral details for garden parties and spring.', 'category' => 'Seasonal', 'layoutKey' => 'any', 'imageUrl' => asset('images/photobooth-frames/floral-garden.svg'), 'source' => 'Included'],
    ];
    $uploadedFrameTemplateData = ($frameTemplates ?? collect())->map(fn ($frame) => [
        'id' => 'custom-' . $frame->id,
        'recordId' => $frame->id,
        'name' => $frame->name,
        'description' => $frame->description,
        'category' => 'Custom',
        'layoutKey' => $frame->layout_key,
        'imageUrl' => \Illuminate\Support\Facades\Storage::disk('public')->url($frame->image_path),
        'source' => 'Event template',
    ])->values()->all();
    $availableFrameTemplates = array_merge($builtinFrameTemplates, $uploadedFrameTemplateData);
    $handsFreeSettings = array_merge([
        'enabled' => true,
        'face_stability_seconds' => 2,
        'countdown_seconds' => 3,
        'idle_reset_seconds' => 180,
        'camera_facing_mode' => 'user',
        'voice_commands_enabled' => false,
        'wake_lock_enabled' => true,
    ], $event?->hands_free_settings ?? []);
@endphp
<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="theme-color" content="{{ $event?->theme_color ?? '#ff4f91' }}">
    <meta name="application-name" content="SnapBloom Photo Booth">
    <link rel="manifest" href="{{ asset('manifest.webmanifest') }}">
    <title>{{ $event?->title ?? 'SnapBloom Photo Booth' }}</title>
    <link rel="stylesheet" href="{{ asset('css/photobooth-full.css') }}?v=15">
    <link rel="stylesheet" href="{{ asset('css/photobooth-enterprise.css') }}?v=15">
    <link rel="stylesheet" href="{{ asset('css/gallery-opt-in.css') }}?v=1">
    <link rel="stylesheet" href="{{ asset('css/photobooth-camera-fullscreen.css') }}?v=3">
    <script src="https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/selfie_segmentation.js" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js" crossorigin="anonymous" defer></script>
    <script src="https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/face_detection.js" crossorigin="anonymous" defer></script>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js" defer></script>
</head>
<body style="--accent:{{ $event?->theme_color ?? '#ff4f91' }};--page-bg:{{ $event?->background_color ?? '#f4f6fb' }};--event-font:{{ $event?->overlay_font ?? 'Inter' }}">
<header class="topbar">
    <a class="brand" href="{{ route('photobooth.home') }}"><span class="brand-mark">✦</span><span>Snap<span>Bloom</span></span></a>
    <div class="top-event">
        <strong>{{ $event?->welcome_title ?: ($event?->title ?? 'PHOTO BOOTH STUDIO') }}</strong>
        <small>{{ $event?->venue ?: ($event ? 'EVENT PHOTO EXPERIENCE' : 'YOUR MOMENT, YOUR STYLE') }}</small>
    </div>
    <nav class="top-actions">
        <span class="network-status" id="networkStatus" data-state="online" role="status" aria-live="polite"><span class="network-status-dot" aria-hidden="true"></span><span id="networkStatusText">Online</span></span>
        <button class="text-link guest-preview-btn" id="guestPreviewButton" type="button" aria-pressed="false">Guest live preview</button>
        <button class="text-link kiosk-mode-btn" id="kioskModeButton" type="button" aria-pressed="false">Enter kiosk mode</button>
        @if($event)
            <a class="text-link" href="{{ route('photobooth.gallery', $event->slug) }}">Host gallery</a>
        @endif
        <a class="text-link organizer-panel-link" href="{{ route('photobooth.admin.login') }}">Organizer panel</a>
    </nav>
</header>
<button class="kiosk-exit" id="exitKioskButton" type="button" aria-label="Exit kiosk mode" title="Exit kiosk mode" hidden>×</button>
<main class="studio-wrap" id="studio" data-event-id="{{ $event?->id ?? '' }}" data-event-title="{{ $event?->title ?? 'SnapBloom' }}" data-event-overlay="{{ $event?->overlay_text ?? '' }}">
    <section class="welcome-strip">
        <div>
            <p class="eyebrow">MAKE A MEMORY</p>
            <h1>{{ $event?->welcome_title ?: 'Little moments. Lovely memories.' }}</h1>
            <p>{{ $event?->welcome_message ?: 'Choose a look, strike a pose, and make a photo strip worth keeping.' }}</p>
        </div>
        @if($event?->welcome_media_url)
            @php($welcomeExt = strtolower(pathinfo((string) parse_url((string) $event->welcome_media_url, PHP_URL_PATH), PATHINFO_EXTENSION)))
            @if(in_array($welcomeExt, ['mp4', 'webm', 'ogg']))
                <video class="welcome-art" src="{{ $event->welcome_media_url }}" autoplay muted loop playsinline aria-label="Event welcome video"></video>
            @else
                <img class="welcome-art" src="{{ $event->welcome_media_url }}" alt="Event welcome artwork">
            @endif
        @else
            <div class="welcome-stickers" aria-hidden="true"><span>✦</span><span>♡</span><span>✧</span></div>
        @endif
    </section>

    <section class="editor-frame" aria-label="Photo booth workspace">
        <aside class="tool-rail" aria-label="Customization sections">
            <button class="tool-btn active" data-tool="grid" type="button" aria-controls="customPanel" aria-expanded="false"><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M5 8h14M5 13h14M5 18h14"/></svg><span>Grid</span></button>
            <button class="tool-btn" data-tool="filters" type="button" aria-controls="customPanel" aria-expanded="false"><svg viewBox="0 0 24 24"><circle cx="8" cy="8" r="5"/><circle cx="16" cy="8" r="5"/><circle cx="12" cy="16" r="5"/></svg><span>Filters</span></button>
            <button class="tool-btn" data-tool="glow" type="button" aria-controls="customPanel" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M8 17h8M9 21h6M6 14a8 8 0 1 1 12 0c-1.3 1-2 2-2 3H8c0-1-.7-2-2-3Z"/><path d="M12 1v2M3 5l2 1M21 5l-2 1"/></svg><span>Glow</span></button>
            <button class="tool-btn" data-tool="overlay" type="button" aria-controls="customPanel" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M4 5h16v14H4zM8 9h8M8 12h5M8 15h7"/></svg><span>Event</span></button>
        </aside>

        <section class="custom-panel closed" id="customPanel" aria-label="Customization options">
            <div class="custom-head"><h2 id="panelTitle">Grid</h2><button class="close-panel" id="closePanel" type="button" aria-label="Close panel">×</button></div>
            <div class="panel-content" id="gridPanel">
                <p class="panel-help">Choose how your photos will be arranged. The final image updates as you customize.</p>
                <div class="preset-grid" id="presetGrid">
                    <button class="preset" data-layout="two-landscape"><span class="preset-preview"><i class="mini-grid cols-2 rows-1"><b></b><b></b></i></span><span class="preset-label">2 Photos · Wide</span></button>
                    <button class="preset" data-layout="two-strip"><span class="preset-preview"><i class="mini-grid cols-1 rows-2 narrow"><b></b><b></b></i></span><span class="preset-label">2 Photos · Strip</span></button>
                    <button class="preset" data-layout="three-strip"><span class="preset-preview"><i class="mini-grid cols-1 rows-3 narrow"><b></b><b></b><b></b></i></span><span class="preset-label">3 Photos · Strip</span></button>
                    <button class="preset selected" data-layout="four-strip"><span class="preset-preview"><i class="mini-grid cols-1 rows-4 narrow"><b></b><b></b><b></b><b></b></i></span><span class="preset-label">4 Photos · Classic</span></button>
                    <button class="preset" data-layout="four-grid"><span class="preset-preview"><i class="mini-grid cols-2 rows-2"><b></b><b></b><b></b><b></b></i></span><span class="preset-label">4 Photos · Grid</span></button>
                    <button class="preset" data-layout="four-wide"><span class="preset-preview"><i class="mini-grid cols-2 rows-2 open"><b></b><b></b><b></b><b></b></i></span><span class="preset-label">4 Photos · Square</span></button>
                    <button class="preset" data-layout="six-strip"><span class="preset-preview"><i class="mini-grid cols-1 rows-6 narrow"><b></b><b></b><b></b><b></b><b></b><b></b></i></span><span class="preset-label">6 Photos · Strip</span></button>
                    <button class="preset" data-layout="six-grid"><span class="preset-preview"><i class="mini-grid cols-2 rows-3"><b></b><b></b><b></b><b></b><b></b><b></b></i></span><span class="preset-label">6 Photos · Grid</span></button>
                    <button class="preset" data-layout="nine-grid"><span class="preset-preview"><i class="mini-grid cols-3 rows-3"><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b><b></b></i></span><span class="preset-label">9 Photos · Grid</span></button>
                </div>
                <div class="field-card">
                    <h3>Capture settings</h3>
                    <div class="field-row"><label for="cameraDevice">Camera device</label><select id="cameraDevice"><option value="">Default camera</option></select></div>
                    <div class="field-row"><label for="countdownTime">Countdown</label><select id="countdownTime"><option value="2">2 seconds</option><option value="3">3 seconds</option><option value="4">4 seconds</option><option value="5" selected>5 seconds</option><option value="10">10 seconds</option></select></div>
                    <div class="field-row"><label for="prepareDelay">Prepare before each shot</label><select id="prepareDelay"><option value="0">Off</option><option value="1">1 second</option><option value="2" selected>2 seconds</option><option value="3">3 seconds</option></select></div>
                    <label class="option-check"><input id="countdownSound" type="checkbox" checked> Sound countdown and shutter</label>
                    <div class="palm-control-card" id="palmControlCard">
                        <div class="palm-control-title"><span class="palm-icon" aria-hidden="true">✋</span><div><strong>Hands-free palm control</strong><small>Start or take photos without touching the screen.</small></div></div>
                        <label class="option-check palm-enable"><input id="palmGestureEnabled" type="checkbox"> Enable palm detection</label>
                        <div class="field-row palm-action-row"><label for="palmGestureAction">When I show an open palm</label><select id="palmGestureAction"><option value="start">Start the whole photo session</option><option value="each-shot">Take one shot at a time</option></select></div>
                        <div class="palm-gesture-status" id="palmGestureStatus" data-state="off" role="status" aria-live="polite"><span class="palm-status-dot" aria-hidden="true"></span><span id="palmGestureStatusText">Off. Turn this on to use palm gestures.</span></div>
                        <p class="palm-help">How to use: face your open hand toward the camera and hold it steady for about 1 second. For “one shot at a time,” lower your hand completely between shots. Detection runs on this device; an internet connection is needed to load the hand-detection model.</p>
                    </div>
                    <div class="field-row"><label for="photoSpacing">Photo spacing</label><span id="spacingValue">8 px</span></div><input class="range" id="photoSpacing" type="range" min="0" max="24" value="8">
                    <label class="option-check"><input id="mirrorCapture" type="checkbox" checked> Mirror the preview and final photo</label>
                </div>
            </div>
            <div class="panel-content" id="filtersPanel" hidden>
                <p class="panel-help">Select a look for your camera preview and final export.</p>
                <div class="filter-grid">
                    <button class="filter-option active" data-filter="original"><span class="filter-thumb">☀</span><span>Original</span></button>
                    <button class="filter-option" data-filter="mono"><span class="filter-thumb">◐</span><span>Glam Mono</span></button>
                    <button class="filter-option" data-filter="honey"><span class="filter-thumb">✦</span><span>Honey</span></button>
                    <button class="filter-option" data-filter="vintage"><span class="filter-thumb">◒</span><span>Vintage</span></button>
                    <button class="filter-option" data-filter="soft"><span class="filter-thumb">☁</span><span>Soft</span></button>
                    <button class="filter-option" data-filter="dreamy"><span class="filter-thumb">✧</span><span>Dreamy</span></button>
                    <button class="filter-option" data-filter="blush"><span class="filter-thumb">♡</span><span>Blush</span></button>
                    <button class="filter-option" data-filter="mint"><span class="filter-thumb">❋</span><span>Mint</span></button>
                </div>
                <div class="field-card"><h3>Glam skin smoothing</h3><div class="field-row"><label for="smoothness">Soft focus</label><span id="smoothnessValue">25%</span></div><input class="range" id="smoothness" type="range" min="0" max="60" value="25"></div>
            </div>
            <div class="panel-content" id="glowPanel" hidden>
                <p class="panel-help">Tune the glow around each printed frame.</p>
                <div class="field-card"><div class="field-row"><label for="glowAmount">Glow strength</label><span id="glowValue">14 px</span></div><input class="range" id="glowAmount" type="range" min="0" max="40" value="14"></div>
                <h3 class="section-label">Glow color</h3>
                <div class="glow-colors">
                    <button class="color-swatch active" data-glow="#ff8fc2" style="--swatch:#ff8fc2" aria-label="Cotton candy"></button>
                    <button class="color-swatch" data-glow="#b9a6ff" style="--swatch:#b9a6ff" aria-label="Lavender"></button>
                    <button class="color-swatch" data-glow="#ffc36b" style="--swatch:#ffc36b" aria-label="Golden hour"></button>
                    <button class="color-swatch" data-glow="#8edfc9" style="--swatch:#8edfc9" aria-label="Mint"></button>
                    <button class="color-swatch" data-glow="#ffffff" style="--swatch:#ffffff" aria-label="White"></button>
                </div>
                <div class="field-card"><h3>Frame color</h3><div class="color-row">
                    <button class="color-swatch frame-swatch active" data-frame="#ffffff" style="--swatch:#ffffff" aria-label="White frame"></button>
                    <button class="color-swatch frame-swatch" data-frame="#fff0f6" style="--swatch:#fff0f6" aria-label="Pink frame"></button>
                    <button class="color-swatch frame-swatch" data-frame="#f6e4fb" style="--swatch:#f6e4fb" aria-label="Lilac frame"></button>
                    <button class="color-swatch frame-swatch" data-frame="#fce8d9" style="--swatch:#fce8d9" aria-label="Peach frame"></button>
                    <button class="color-swatch frame-swatch" data-frame="#172033" style="--swatch:#172033" aria-label="Navy frame"></button>
                </div></div>
                <div class="field-card"><h3>Background color</h3><div class="color-row">
                    <button class="color-swatch bg-swatch active" data-bg="#fff4f8" style="--swatch:#fff4f8" aria-label="Pink background"></button>
                    <button class="color-swatch bg-swatch" data-bg="#ffffff" style="--swatch:#ffffff" aria-label="White background"></button>
                    <button class="color-swatch bg-swatch" data-bg="#f6e4fb" style="--swatch:#f6e4fb" aria-label="Lilac background"></button>
                    <button class="color-swatch bg-swatch" data-bg="#fce8d9" style="--swatch:#fce8d9" aria-label="Peach background"></button>
                    <button class="color-swatch bg-swatch" data-bg="#20131d" style="--swatch:#20131d" aria-label="Dark background"></button>
                </div></div>
                <div class="field-card"><h3>Green screen / background</h3><p class="panel-help">AI subject cutout uses MediaPipe from a CDN and needs internet access. It is an assistive segmentation effect, not guaranteed studio-grade removal.</p><div class="field-row"><label for="aiBackground">Background color</label><input id="aiBackground" type="color" value="#eac7f7"></div><label for="aiBackgroundFile">Or use your own background image</label><input id="aiBackgroundFile" type="file" accept="image/*"><button class="secondary-btn full" type="button" id="toggleAI">Enable AI background</button><p class="tiny-status" id="aiStatus">AI background is off.</p></div>
            </div>
            <div class="panel-content" id="overlayPanel" hidden>
                <p class="panel-help">Add event branding to your final photo export. Event defaults are prefilled when available.</p>
                <div class="field-card"><h3>Strip personalization</h3><label for="overlayText">Caption / event name</label><input class="text-input" id="overlayText" maxlength="80" value="{{ $event?->overlay_text ?? 'A LITTLE MEMORY' }}"><div class="field-row"><label for="overlayFont">Typeface</label><select id="overlayFont"><option>Inter</option><option>Arial</option><option>Georgia</option><option>monospace</option></select></div><label for="overlayGraphicFile">Custom overlay graphic (transparent PNG works best)</label><input id="overlayGraphicFile" type="file" accept="image/*"><p class="tiny-status">The graphic is composed in your browser and uploads only when you save the finished capture.</p>
                    <h3 class="sticker-heading">Digital stickers</h3><p class="tiny-status">Apply a playful sticker to the corner of every photo.</p><div class="sticker-picker" id="stickerPicker">
                        <button type="button" class="sticker-option active" data-sticker="none" aria-label="No sticker">×</button><button type="button" class="sticker-option" data-sticker="✨" aria-label="Sparkles">✨</button><button type="button" class="sticker-option" data-sticker="♡" aria-label="Heart">♡</button><button type="button" class="sticker-option" data-sticker="⭐" aria-label="Star">⭐</button><button type="button" class="sticker-option" data-sticker="🎉" aria-label="Party popper">🎉</button><button type="button" class="sticker-option" data-sticker="😎" aria-label="Cool glasses">😎</button><button type="button" class="sticker-option" data-sticker="🌸" aria-label="Flower">🌸</button><button type="button" class="sticker-option" data-sticker="🎀" aria-label="Ribbon">🎀</button><button type="button" class="sticker-option" data-sticker="💖" aria-label="Sparkling heart">💖</button>
                    </div></div>
                <div class="field-card"><h3>Capture mode</h3><label for="captureMode">Choose a mode</label><select id="captureMode" class="full-select"><option value="classic">Classic photo strip</option><option value="gif">Animated GIF</option><option value="boomerang">Boomerang loop</option><option value="glam">Glam / black & white</option><option value="slowmo">Slow-motion video</option></select><p class="panel-help">First press Start to open the camera. Nothing is captured yet. When you are ready, press Take Photos, Create GIF, or Start Recording.</p><button class="secondary-btn full upload-alternative-btn" type="button" id="uploadPhotosAlternative">Choose existing photos instead</button><p class="tiny-status">Use this only if you already have photos on your device.</p></div>
                <div class="field-card"><h3>Smart sharing & props</h3><p class="panel-help">After saving a capture, create a QR code and optionally send an email or SMS from its share page. Event hosts can add a physical prop checklist in Host Studio.</p><a class="secondary-link" href="{{ route('photobooth.admin.login') }}">Open organizer panel ↗</a></div>
            </div>
            <div class="panel-foot"><span id="photoCount" class="micro-copy">0 photos added</span><button class="text-button" type="button" id="resetEdits">Reset edits</button></div>
        </section>

        <section class="camera-stage" id="cameraStage">
            <video id="cameraVideo" autoplay playsinline muted></video>
            <canvas id="aiCanvas" aria-label="AI background preview"></canvas>
            <div class="stage-dim"></div>
            <div class="live-frame-overlay" id="liveFrameOverlay" hidden aria-hidden="true">
                <img class="live-frame-art" id="liveFrameImage" alt="" aria-hidden="true" hidden>
                <span class="live-frame-corner live-frame-corner-tl"></span><span class="live-frame-corner live-frame-corner-tr"></span>
                <span class="live-frame-corner live-frame-corner-bl"></span><span class="live-frame-corner live-frame-corner-br"></span>
                <span class="live-frame-label" id="liveFrameLabel">FRAME PREVIEW</span>
            </div>
            <div class="stage-placeholder" id="cameraPlaceholder"><div><span class="camera-emoji">📸</span><strong>Your photo moment starts here</strong><small>Press Start to open your camera. Nothing will be captured until you press Take Photos.</small></div></div>
            <div class="stage-info"><span class="status-dot" id="cameraDot"></span><span id="cameraStatus">Camera not started</span></div>
            <div class="guest-framing-guide" id="guestFramingGuide" aria-hidden="true"><span class="guest-face-oval"></span><small>STAND HERE</small></div>
            <div class="guest-preview-hud" id="guestPreviewHud" hidden>
                <div class="guest-preview-branding">
                    <span class="guest-preview-eyebrow">SNAPBLOOM · LIVE CAMERA</span>
                    <strong id="guestPreviewTitle">{{ $event?->welcome_title ?: ($event?->title ?? 'SnapBloom Photo Booth') }}</strong>
                    <small id="guestPreviewInstruction">Tap Start once to allow the camera. Photos are saved privately for QR download after capture.</small>
                </div>
                <div class="guest-preview-status-group">
                    <span class="guest-live-pill" id="guestLivePill"><i aria-hidden="true"></i> LIVE PREVIEW</span>
                    <button class="guest-download-fallback" id="guestDownloadFallback" type="button" hidden>Download photo</button>
                    <button class="guest-preview-back" id="exitGuestPreviewButton" type="button">Back to setup</button>
                </div>
                <div class="guest-preview-progress" aria-live="polite">
                    <span>PHOTO PROGRESS</span>
                    <strong id="guestShotProgress">0 of 4 captured</strong>
                    <div class="guest-progress-track"><span id="guestShotProgressBar"></span></div>
                </div>
            </div>
            <button class="camera-fullscreen-toggle" id="cameraFullscreenButton" type="button" aria-label="View camera full screen" aria-pressed="false" title="View camera full screen">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"/></svg>
                <span class="camera-fullscreen-label">Full screen</span>
            </button>
            <div class="countdown" id="countdown" aria-live="assertive" role="status">
                <div class="countdown-card">
                    <span class="countdown-eyebrow" id="countdownEyebrow">GET READY</span>
                    <strong class="countdown-number" id="countdownNumber">3</strong>
                    <span class="countdown-message" id="countdownMessage">Prepare for your next shot</span>
                </div>
            </div>
            <div class="stage-footer"><div><span class="stage-kicker">LIVE VIEW</span><strong id="stageCaption">Ready when you are ✦</strong><small id="captureHint">Classic mode · 4 poses</small></div><div class="stage-controls start-controls"><button class="primary-btn start-session-btn" type="button" id="primaryStartButton" aria-label="Open camera"><span class="start-session-icon" id="primaryStartIcon" aria-hidden="true">▶</span><span id="primaryStartLabel">Start</span></button><small class="start-session-note" id="primaryStartNote">Tap once to open your camera. After that, hands-free capture can run automatically.</small></div></div>
            <div class="legacy-control-hooks" aria-hidden="true"><button class="light-btn" type="button" id="startCamera" tabindex="-1" style="display:none!important">Enable camera</button><button class="light-btn" type="button" id="uploadButton" tabindex="-1" style="display:none!important">Upload photos</button><button class="shutter" type="button" id="captureButton" aria-label="Capture photos" tabindex="-1" style="display:none!important">●</button><button class="record-btn" type="button" id="recordButton" hidden tabindex="-1" style="display:none!important">● Record</button><button class="record-stop" type="button" id="stopRecordButton" hidden tabindex="-1" style="display:none!important">Stop</button></div>
            <input id="photoUpload" type="file" accept="image/*" multiple hidden>
        </section>

        <aside class="shot-review shot-preview-panel is-visible" id="shotReview" aria-label="Live shot previews">
            <div class="shot-review-head">
                <div class="shot-review-title">
                    <span class="shot-review-kicker">CAPTURE PROGRESS</span>
                    <strong>Photo strip</strong>
                    <p id="shotPreviewStatus" role="status" aria-live="polite">Your empty frames are ready. Photos appear here as you capture them.</p>
                </div>
                <div class="shot-review-actions">
                    <button class="secondary-btn" type="button" id="retakeAllButton">Retake all</button>
                    <button class="text-button" type="button" id="discardSessionButton">Clear photos</button>
                </div>
            </div>
            <div class="shot-progress" aria-label="Photo capture progress">
                <div class="shot-progress-label"><span>Shots captured</span><strong id="shotProgressLabel">0 of 4 captured</strong></div>
                <div class="shot-progress-track" id="shotProgressTrack" role="progressbar" aria-label="Photos captured" aria-valuemin="0" aria-valuemax="4" aria-valuenow="0"><span id="shotProgressBar" style="width:0%"></span></div>
            </div>
            <div class="shot-review-grid" id="shotReviewGrid" aria-label="Photo slots"></div>
            <div class="shot-preview-footer">
                <div class="shot-preview-tip"><span aria-hidden="true">✓</span><span>Review your shots, then customize your frame or prepare a print.</span></div>
                <button class="primary-btn full continue-customize-btn" type="button" id="previewCustomizeButton">Customize frame &amp; look <span aria-hidden="true">→</span></button>
            </div>
            <input id="singleShotUpload" type="file" accept="image/*" hidden>
        </aside>
    </section>

    <section class="result-section is-empty" id="resultSection">
        <div class="result-header"><div><p class="eyebrow">YOUR CREATION</p><h2>Preview, print & delivery</h2><p>Review individual shots, adjust the design, then prepare a print sheet. Nothing is uploaded until you choose Save & make QR.</p></div><div class="result-actions"><button class="secondary-btn" type="button" id="retakeSessionButton" disabled>Retake / new session</button><button class="secondary-btn" type="button" id="downloadButton" disabled>Download output</button><button class="secondary-btn" type="button" id="printButton" disabled>Print setup</button><button class="primary-btn" type="button" id="saveButton" disabled>Save & make QR</button></div></div>
        <div class="result-board" id="resultBoard"><div class="result-empty"><span>✦</span><strong>Your finished strip appears here</strong><small>Capture a few poses or upload existing photos to begin.</small></div></div>
        <div class="delivery-row">
            <span class="status-message" id="statusMessage" role="status">Ready when you are. Press Start to open the camera, then press Take Photos when ready.</span>
            <div class="delivery-options">
                @if($event?->gallery_enabled)
                    <label class="gallery-opt-in"><input type="checkbox" id="includeInGallery"> <span><strong>Include in the host gallery</strong><small>Optional. Only checked captures appear on the PIN-protected event gallery and slideshow.</small></span></label>
                @endif
                <span class="privacy-note">🔒 Stored only when you press Save</span>
            </div>
        </div>
    </section>
    <dialog class="preview-dialog" id="previewDialog" aria-labelledby="reviewDialogTitle">
        <div class="preview-dialog-head">
            <div><p class="eyebrow">STEP 2 OF 3</p><h2 id="reviewDialogTitle">Preview &amp; customize</h2><p>Switch between your editable design and the exact paper layout that will print.</p></div>
            <button class="dialog-close" type="button" id="closePreviewDialog" aria-label="Close preview">×</button>
        </div>
        <div class="preview-dialog-body">
            <section class="review-preview-column">
                <div class="review-preview-modes" role="group" aria-label="Preview display">
                    <button type="button" class="review-preview-mode" id="reviewDesignViewButton" aria-pressed="false">Design preview</button>
                    <button type="button" class="review-preview-mode active" id="reviewPrintViewButton" aria-pressed="true">Actual print</button>
                    <span class="review-print-format-label" id="reviewPrintFormatLabel">4 × 6 in · Two duplicate strips</span>
                </div>
                <div class="review-preview-stage" id="reviewPreviewStage">
                    <img id="reviewDialogImage" alt="Preview of the editable photo booth design" hidden>
                    <img id="reviewActualPrintImage" alt="Exact print sheet that will be sent to the printer" hidden>
                    <video id="reviewDialogVideo" controls playsinline hidden></video>
                    <div class="review-preview-empty" id="reviewDialogEmpty"><strong>Your preview will appear here</strong><span>Choose a frame now, or take your photos to begin customizing.</span></div>
                    <div class="preview-drag-layer" id="previewDragLayer" hidden aria-label="Drag text and sticker to position them on the design">
                        <button type="button" class="preview-draggable preview-draggable-caption" id="previewDragCaption" data-drag="caption" aria-label="Drag caption to reposition">A LITTLE MEMORY</button>
                        <button type="button" class="preview-draggable preview-draggable-sticker" id="previewDragSticker" data-drag="sticker" aria-label="Drag sticker to reposition">♡</button>
                    </div>
                </div>
                <p class="review-dialog-status" id="reviewDialogStatus" role="status">Your changes update this preview automatically.</p>
                <div class="review-main-actions">
                    <button class="secondary-btn" type="button" id="reviewRetakeButton">Retake photos</button>
                    <button class="secondary-btn" type="button" id="reviewDownloadButton" disabled>Download</button>
                    <button class="primary-btn" type="button" id="reviewPrintButton" disabled>Print setup</button>
                    <button class="secondary-btn" type="button" id="reviewSaveButton" disabled>Save &amp; make QR</button>
                </div>
            </section>
            <aside class="review-quick-editor" id="reviewQuickEditor" aria-label="Photo customization">
                <div class="review-editor-heading">
                    <span class="review-step-dot">2</span>
                    <div><h3>Customize your photos</h3><p>Choose a section below. Your preview updates as you make changes.</p></div>
                </div>
                <div class="review-customize-tabs" role="tablist" aria-label="Customization sections">
                    <button type="button" class="review-tab-btn active" data-review-tab="layout" role="tab" aria-selected="true" aria-controls="reviewPaneLayout">Layout</button>
                    <button type="button" class="review-tab-btn" data-review-tab="frames" role="tab" aria-selected="false" aria-controls="reviewPaneFrames">Frames</button>
                    <button type="button" class="review-tab-btn" data-review-tab="look" role="tab" aria-selected="false" aria-controls="reviewPaneLook">Look</button>
                    <button type="button" class="review-tab-btn" data-review-tab="details" role="tab" aria-selected="false" aria-controls="reviewPaneDetails">Text &amp; stickers</button>
                </div>
                <div class="review-customize-body">
                    <section class="review-customize-pane active" id="reviewPaneLayout" data-review-pane="layout" role="tabpanel" aria-label="Photo layout">
                        <div class="review-pane-intro"><strong>Arrange your photos</strong><p>Choose a shape for the final design. Each shot will snap into its place.</p></div>
                        <label class="review-control-label">Photo layout</label>
                        <div class="review-layout-picks">
                            <button type="button" data-preview-layout="two-landscape">2 · Wide</button>
                            <button type="button" data-preview-layout="two-strip">2 · Strip</button>
                            <button type="button" data-preview-layout="three-strip">3 · Strip</button>
                            <button type="button" data-preview-layout="four-strip">4 · Classic strip</button>
                            <button type="button" data-preview-layout="four-grid">4 · Grid</button>
                            <button type="button" data-preview-layout="four-wide">4 · Square</button>
                            <button type="button" data-preview-layout="six-strip">6 · Strip</button>
                            <button type="button" data-preview-layout="six-grid">6 · Grid</button>
                            <button type="button" data-preview-layout="nine-grid">9 · Grid</button>
                        </div>
                        <div class="review-setting-block">
                            <div class="review-range-head"><label class="review-control-label" for="reviewSpacing">Space between photos</label><strong id="reviewSpacingValue">8 px</strong></div>
                            <input id="reviewSpacing" class="range" type="range" min="0" max="24" value="8">
                            <p class="review-field-help">A custom Canva frame may set its own spacing to keep the artwork aligned.</p>
                        </div>
                    </section>

                    <section class="review-customize-pane" id="reviewPaneFrames" data-review-pane="frames" role="tabpanel" aria-label="Frame templates" hidden>
                        <div class="review-pane-intro"><strong>Choose an event frame</strong><p>Pick a ready-made theme or a Canva frame uploaded by your host. Layout-specific frames automatically select their matching layout.</p></div>
                        <div class="frame-template-toolbar review-frame-template-toolbar">
                            <label class="sr-only" for="reviewFrameTemplateSearch">Search frame designs</label><input id="reviewFrameTemplateSearch" type="search" placeholder="Search themes, e.g. couples or Halloween…" autocomplete="off">
                            <label class="sr-only" for="reviewFrameTemplateCategory">Filter frame category</label><select id="reviewFrameTemplateCategory"><option value="all">All occasions</option><option>Romance</option><option>Birthday</option><option>Holidays</option><option>Seasonal</option><option>Milestones</option><option>Party</option><option>Professional</option><option>Travel</option><option>Celebrations</option><option>Custom</option></select>
                        </div>
                        <div class="frame-library-count" id="reviewFrameTemplateCount" aria-live="polite"></div>
                        <div class="frame-template-grid review-frame-template-grid" id="reviewFrameTemplateGrid" aria-label="Choose a frame for your finished photo"></div>
                        <div class="review-frame-note" id="reviewFrameHelp">Select a frame to apply it. Your photos will automatically use the frame's layout when it specifies one.</div>
                    </section>

                    <section class="review-customize-pane" id="reviewPaneLook" data-review-pane="look" role="tabpanel" aria-label="Filters and appearance" hidden>
                        <div class="review-pane-intro"><strong>Give it a look</strong><p>Try a filter and colors. You can change these any time.</p></div>
                        <label class="review-control-label">Photo filter</label>
                        <div class="review-filter-picks">
                            <button type="button" data-preview-filter="original" class="active">Original</button>
                            <button type="button" data-preview-filter="mono">Glam B&amp;W</button>
                            <button type="button" data-preview-filter="honey">Honey</button>
                            <button type="button" data-preview-filter="vintage">Vintage</button>
                            <button type="button" data-preview-filter="soft">Soft</button>
                            <button type="button" data-preview-filter="dreamy">Dreamy</button>
                            <button type="button" data-preview-filter="blush">Blush</button>
                            <button type="button" data-preview-filter="mint">Mint</button>
                        </div>
                        <div class="review-look-columns">
                            <div><label class="review-control-label">Frame color</label><div class="review-swatch-row">
                                <button type="button" data-preview-frame="#ffffff" class="review-swatch active" style="--swatch:#ffffff" aria-label="White frame"></button>
                                <button type="button" data-preview-frame="#fff0f6" class="review-swatch" style="--swatch:#fff0f6" aria-label="Pink frame"></button>
                                <button type="button" data-preview-frame="#f6e4fb" class="review-swatch" style="--swatch:#f6e4fb" aria-label="Lilac frame"></button>
                                <button type="button" data-preview-frame="#fce8d9" class="review-swatch" style="--swatch:#fce8d9" aria-label="Peach frame"></button>
                                <button type="button" data-preview-frame="#172033" class="review-swatch" style="--swatch:#172033" aria-label="Navy frame"></button>
                            </div></div>
                            <div><label class="review-control-label">Background</label><div class="review-swatch-row">
                                <button type="button" data-preview-bg="#fff4f8" class="review-swatch active" style="--swatch:#fff4f8" aria-label="Pink background"></button>
                                <button type="button" data-preview-bg="#ffffff" class="review-swatch" style="--swatch:#ffffff" aria-label="White background"></button>
                                <button type="button" data-preview-bg="#f6e4fb" class="review-swatch" style="--swatch:#f6e4fb" aria-label="Lilac background"></button>
                                <button type="button" data-preview-bg="#fce8d9" class="review-swatch" style="--swatch:#fce8d9" aria-label="Peach background"></button>
                                <button type="button" data-preview-bg="#20131d" class="review-swatch" style="--swatch:#20131d" aria-label="Dark background"></button>
                            </div></div>
                        </div>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="reviewGlow">Glow effect</label><strong id="reviewGlowValue">14 / 40</strong></div><input id="reviewGlow" class="range" type="range" min="0" max="40" value="14"></div>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="reviewBrightness">Brightness</label><strong id="reviewBrightnessValue">100%</strong></div><input id="reviewBrightness" class="range" type="range" min="70" max="140" value="100"></div>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="reviewContrast">Contrast</label><strong id="reviewContrastValue">100%</strong></div><input id="reviewContrast" class="range" type="range" min="70" max="140" value="100"></div>
                        <label class="review-control-label">Sticker</label>
                        <div class="review-sticker-picks">
                            <button type="button" data-preview-sticker="none" class="active" aria-label="No sticker">None</button>
                            <button type="button" data-preview-sticker="✨" aria-label="Sparkles">✨</button>
                            <button type="button" data-preview-sticker="♡" aria-label="Heart">♡</button>
                            <button type="button" data-preview-sticker="⭐" aria-label="Star">⭐</button>
                            <button type="button" data-preview-sticker="🎉" aria-label="Party">🎉</button>
                            <button type="button" data-preview-sticker="🌸" aria-label="Flower">🌸</button>
                        </div>
                    </section>

                    <section class="review-customize-pane" id="reviewPaneDetails" data-review-pane="details" role="tabpanel" aria-label="Caption and stickers" hidden>
                        <div class="review-pane-intro"><strong>Add your event details</strong><p>Make the keepsake personal with a short caption or event name.</p></div>
                        <label class="review-control-label" for="reviewCaption">Text on your photo</label>
                        <input id="reviewCaption" class="text-input" type="text" maxlength="80" value="{{ $event?->overlay_text ?? 'A LITTLE MEMORY' }}" placeholder="e.g. Birthday Celebration">
                        <p class="review-field-help">Drag the caption directly on the preview to position it. Use arrow keys when the caption or sticker is focused.</p>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="captionSize">Caption size</label><strong id="captionSizeValue">21 px</strong></div><input id="captionSize" class="range" type="range" min="12" max="42" value="21"></div>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="captionRotation">Caption rotation</label><strong id="captionRotationValue">0°</strong></div><input id="captionRotation" class="range" type="range" min="-30" max="30" value="0"></div>
                        <div class="review-setting-block"><div class="review-range-head"><label class="review-control-label" for="stickerSize">Sticker size</label><strong id="stickerSizeValue">30 px</strong></div><input id="stickerSize" class="range" type="range" min="18" max="60" value="30"></div>
                        <p class="review-field-help">Drag the sticker directly on the preview. Frame artwork with fixed photo slots may lock overlay placement to protect its design.</p>
                    </section>
                </div>
                <p class="review-editor-tip">Changes are applied automatically. When you're happy, choose <strong>Print setup</strong>, <strong>Download</strong>, or <strong>Save &amp; make QR</strong>.</p>
            </aside>
        </div>
    </dialog>

    <dialog class="print-dialog" id="printDialog">
        <div class="print-dialog-head"><div><p class="eyebrow">PRINT STUDIO</p><h2>Prepare your print</h2><p>Preview the physical page before opening your printer dialog.</p></div><button class="dialog-close" type="button" id="closePrint" aria-label="Close print setup">×</button></div>
        <div class="print-dialog-body">
            <div class="print-options">
                <label for="printFormat">Paper & layout</label>
                <select id="printFormat">
                    <option value="4x6-dual">4 × 6 in · Two duplicate 2 × 6 strips</option>
                    <option value="2x6-single">2 × 6 in · One photo strip</option>
                    <option value="4x6-single">4 × 6 in · One full design</option>
                    <option value="a4-four">A4 · Four cut-out copies</option>
                </select>
                <label for="printMargin">Safe margin</label>
                <select id="printMargin"><option value="0">Borderless / 0 mm</option><option value="2" selected>2 mm</option><option value="5">5 mm</option></select>
                <label class="option-check"><input id="printCutLines" type="checkbox" checked> Show cut guides</label>
                <div class="print-facts"><strong id="printDimensions">4 × 6 in · 300 DPI canvas</strong><span>In your printer settings, select the same paper size and disable “Fit to page” for accurate dimensions.</span></div>
                <div class="print-actions"><button class="secondary-btn" type="button" id="refreshPrintPreview">Update preview</button><button class="secondary-btn" type="button" id="downloadPrintSheet">Download print sheet</button><button class="primary-btn" type="button" id="printNowButton">Print now</button></div>
            </div>
            <div class="print-preview-wrap"><canvas id="printPreviewCanvas" width="1200" height="1800" aria-label="Print preview"></canvas></div>
        </div>
    </dialog>
    <dialog class="qr-dialog" id="qrDialog"><div class="qr-dialog-inner"><button class="dialog-close" type="button" id="closeQr" aria-label="Close">×</button><p class="eyebrow">READY TO SHARE</p><h2>Your capture is saved</h2><p>Scan the code on your phone to open the private share page, download the original, email it, or text it. Captures stay out of the event gallery unless a guest explicitly opts in.</p><div class="qr-box" id="savedQr"></div><a id="savedShareLink" class="saved-share-link" href="#" target="_blank" rel="noopener">Open share page ↗</a><button class="primary-btn full" type="button" id="doneQr">Done</button></div></dialog>
</main>
<footer class="site-footer"><span>SnapBloom Photo Booth</span><span>Capture a moment. Keep it forever.</span><a href="{{ route('photobooth.admin.login') }}">Organizer panel</a></footer>
<script>
window.SNAPBLOOM = {
    eventId: @json($event?->id),
    eventSlug: @json($event?->slug),
    eventTitle: @json($event?->title ?? 'SnapBloom'),
    eventOverlay: @json($event?->overlay_text ?? ''),
    eventDate: @json($event?->starts_at?->format('M j, Y') ?? ''),
    csrf: @json(csrf_token()),
    captureUrl: @json(route('photobooth.captures.store')),
    shareBase: @json(url('/share')),
    mediaBase: @json(url('/media')),
    theme: @json($event?->theme_color ?? '#ff4f91'),
    includeInGalleryDefault: false,
    handsFreeSettings: @json($handsFreeSettings),
    frameTemplates: @json($availableFrameTemplates)
};
</script>
<script src="{{ asset('js/photobooth-full.js') }}?v=22" defer></script>
<script src="{{ asset('js/photobooth-camera-fullscreen.js') }}?v=1" defer></script>
<script src="{{ asset('js/photobooth-pwa.js') }}?v=2" defer></script>
</body>
</html>
