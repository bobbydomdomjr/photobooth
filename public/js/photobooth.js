(() => {
    'use strict';

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const video = $('#cameraVideo');
    const stage = $('#cameraStage');
    const placeholder = $('#cameraPlaceholder');
    const cameraState = $('#cameraState');
    const permissionNote = $('#permissionNote');
    const cameraTip = $('#cameraTip');
    const switchCameraBtn = $('#switchCameraBtn');
    const enableCameraBtn = $('#enableCameraBtn');
    const startCaptureBtn = $('#startCaptureBtn');
    const startButtonLabel = $('#startButtonLabel');
    const countdownOverlay = $('#countdownOverlay');
    const countdownNumber = $('#countdownNumber');
    const flashOverlay = $('#flashOverlay');
    const shotCounter = $('#shotCounter');
    const stageMode = $('#stageMode');
    const captureCanvas = $('#captureCanvas');
    const stripCanvas = $('#stripPreview');
    const resultSection = $('#resultSection');
    const downloadBtn = $('#downloadBtn');
    const saveBackupBtn = $('#saveBackupBtn');
    const backupStatus = $('#backupStatus');
    const backupDownloadLink = $('#backupDownloadLink');
    const retakeBtn = $('#retakeBtn');
    const uploadPhotos = $('#uploadPhotos');
    const toast = $('#toast');

    video.classList.add('camera-video');

    const FILTERS = {
        normal: { css: 'none', canvas: 'none', label: 'Original' },
        bw: { css: 'grayscale(1)', canvas: 'grayscale(1)', label: 'B&W' },
        vintage: { css: 'sepia(.38) contrast(1.07) saturate(.84)', canvas: 'sepia(.38) contrast(1.07) saturate(.84)', label: 'Vintage' },
        soft: { css: 'brightness(1.06) saturate(.82) contrast(.96)', canvas: 'brightness(1.06) saturate(.82) contrast(.96)', label: 'Soft' },
        warm: { css: 'sepia(.2) saturate(1.16) brightness(1.02)', canvas: 'sepia(.2) saturate(1.16) brightness(1.02)', label: 'Warm' },
        grain: { css: 'grayscale(.12) contrast(1.13) saturate(.9)', canvas: 'grayscale(.12) contrast(1.13) saturate(.9)', label: 'Grainy' }
    };

    let stream = null;
    let cameraFacing = 'user';
    let selectedCount = 4;
    let timerSeconds = 3;
    let selectedFilter = 'normal';
    let frameColor = '#F7DDE7';
    let selectedStickers = new Set();
    let capturedShots = [];
    let busy = false;
    let toastTimer = null;

    function wait(ms) {
        return new Promise(resolve => window.setTimeout(resolve, ms));
    }

    function notify(message, duration = 3000) {
        toast.textContent = message;
        toast.classList.add('show');
        window.clearTimeout(toastTimer);
        toastTimer = window.setTimeout(() => toast.classList.remove('show'), duration);
    }

    function setBusy(value) {
        busy = value;
        document.body.classList.toggle('busy', value);
        startCaptureBtn.disabled = value;
        startButtonLabel.textContent = value ? 'Getting your shots…' : (stream ? 'Start photo session' : 'Start photo session');
        if (value) {
            enableCameraBtn.disabled = true;
            uploadPhotos.disabled = true;
        } else {
            enableCameraBtn.disabled = false;
            uploadPhotos.disabled = false;
        }
    }

    function applyFilterPreview() {
        video.style.filter = FILTERS[selectedFilter]?.css || 'none';
    }

    function updateCameraUi(connected) {
        stage.classList.toggle('is-live', connected);
        cameraState.classList.toggle('connected', connected);
        cameraState.innerHTML = connected
            ? '<span class="live-dot"></span> Camera connected'
            : '<span class="live-dot"></span> Camera not connected';
        enableCameraBtn.innerHTML = connected ? '<span>✓</span> Camera enabled' : '<span>◎</span> Enable camera';
        permissionNote.textContent = connected ? 'Your camera is ready. Photos stay in this browser until you save.' : 'Camera permission is only used for this session.';
        cameraTip.textContent = connected ? 'You’re all set. Pick a pose and let the countdown do its thing.' : 'Find your light, then let the countdown do its thing.';
        switchCameraBtn.hidden = !connected;
        applyFilterPreview();
    }

    async function startCamera(nextFacing = cameraFacing) {
        if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
            notify('Camera access needs a modern browser and a secure connection (HTTPS or localhost).', 5000);
            permissionNote.textContent = 'Open this page on HTTPS or localhost to use the camera.';
            return false;
        }

        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            stream = null;
        }

        try {
            stream = await navigator.mediaDevices.getUserMedia({
                audio: false,
                video: {
                    facingMode: { ideal: nextFacing },
                    width: { ideal: 1280 },
                    height: { ideal: 960 }
                }
            });
            cameraFacing = nextFacing;
            video.srcObject = stream;
            await video.play();
            if (!video.videoWidth) {
                await new Promise(resolve => video.addEventListener('loadedmetadata', resolve, { once: true }));
            }
            updateCameraUi(true);
            stageMode.textContent = 'READY WHEN YOU ARE';
            startButtonLabel.textContent = 'Start photo session';
            try {
                const devices = await navigator.mediaDevices.enumerateDevices();
                switchCameraBtn.hidden = devices.filter(device => device.kind === 'videoinput').length < 2;
            } catch (_) {
                switchCameraBtn.hidden = true;
            }
            return true;
        } catch (error) {
            stream = null;
            updateCameraUi(false);
            let message = 'Could not open your camera. Check your browser permissions and try again.';
            if (error && (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError')) {
                message = 'Camera permission was blocked. Allow camera access in your browser settings, then try again.';
            } else if (error && error.name === 'NotFoundError') {
                message = 'No camera was found. Connect a camera or upload existing photos instead.';
            }
            permissionNote.textContent = message;
            notify(message, 5200);
            return false;
        }
    }

    function stopCamera() {
        if (stream) stream.getTracks().forEach(track => track.stop());
        stream = null;
        video.srcObject = null;
        updateCameraUi(false);
        stageMode.textContent = 'READY WHEN YOU ARE';
    }

    function setPhotoCount(count) {
        selectedCount = Number(count);
        $$('.layout-option').forEach(button => {
            const selected = Number(button.dataset.count) === selectedCount;
            button.classList.toggle('selected', selected);
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        shotCounter.textContent = `${capturedShots.length} / ${selectedCount} shots`;
        stageMode.textContent = capturedShots.length ? 'SESSION IN PROGRESS' : 'READY WHEN YOU ARE';
    }

    function setTimer(seconds) {
        timerSeconds = Number(seconds);
        $$('.timer-option').forEach(button => {
            const selected = Number(button.dataset.timer) === timerSeconds;
            button.classList.toggle('selected', selected);
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
    }

    function setFilter(filterName) {
        if (!FILTERS[filterName]) return;
        selectedFilter = filterName;
        $$('.filter-option').forEach(button => {
            const selected = button.dataset.filter === selectedFilter;
            button.classList.toggle('selected', selected);
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
        applyFilterPreview();
    }

    function setFrameColor(color) {
        frameColor = color;
        $$('.color-swatch').forEach(button => {
            const selected = button.dataset.color.toLowerCase() === color.toLowerCase();
            button.classList.toggle('selected', selected);
            button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        });
    }

    function toggleSticker(sticker, button) {
        if (selectedStickers.has(sticker)) {
            selectedStickers.delete(sticker);
            button.classList.remove('selected');
            button.setAttribute('aria-pressed', 'false');
        } else {
            if (selectedStickers.size >= 6) {
                notify('Choose up to six little extras for your strip.');
                return;
            }
            selectedStickers.add(sticker);
            button.classList.add('selected');
            button.setAttribute('aria-pressed', 'true');
        }
    }

    function loadImage(src) {
        return new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => resolve(image);
            image.onerror = () => reject(new Error('One of the selected photos could not be opened.'));
            image.src = src;
        });
    }

    function canvasToImage(canvas, mime = 'image/jpeg', quality = .94) {
        return loadImage(canvas.toDataURL(mime, quality));
    }

    async function captureFrame() {
        if (!stream || !video.videoWidth || !video.videoHeight) {
            throw new Error('The camera is not ready yet. Please try again.');
        }
        const context = captureCanvas.getContext('2d', { alpha: false });
        captureCanvas.width = video.videoWidth;
        captureCanvas.height = video.videoHeight;
        context.filter = 'none';
        context.drawImage(video, 0, 0, captureCanvas.width, captureCanvas.height);
        const photo = await canvasToImage(captureCanvas, 'image/jpeg', .96);
        return photo;
    }

    async function captureSequence() {
        if (busy) return;
        if (!stream) {
            const granted = await startCamera();
            if (!granted) return;
        }

        capturedShots = [];
        resultSection.hidden = true;
        backupStatus.textContent = '';
        backupStatus.classList.remove('error');
        backupDownloadLink.hidden = true;
        setBusy(true);
        shotCounter.textContent = `0 / ${selectedCount} shots`;
        stageMode.textContent = 'SESSION IN PROGRESS';

        try {
            for (let i = 0; i < selectedCount; i++) {
                for (let seconds = timerSeconds; seconds >= 1; seconds--) {
                    countdownOverlay.hidden = false;
                    countdownNumber.textContent = String(seconds);
                    countdownNumber.style.animation = 'none';
                    void countdownNumber.offsetHeight;
                    countdownNumber.style.animation = '';
                    await wait(1000);
                }
                countdownOverlay.hidden = true;
                const photo = await captureFrame();
                capturedShots.push(photo);
                shotCounter.textContent = `${capturedShots.length} / ${selectedCount} shots`;
                flashOverlay.classList.remove('flash');
                void flashOverlay.offsetHeight;
                flashOverlay.classList.add('flash');
                cameraTip.textContent = i < selectedCount - 1 ? `Cute! ${selectedCount - capturedShots.length} more ${selectedCount - capturedShots.length === 1 ? 'shot' : 'shots'} to go.` : 'That’s a wrap! Making your photo strip…';
                await wait(420);
            }
            await renderStrip();
            resultSection.hidden = false;
            stageMode.textContent = 'SESSION COMPLETE';
            cameraTip.textContent = 'That’s a wrap! Your photo strip is ready below.';
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            notify('Your photo strip is ready ✨');
        } catch (error) {
            notify(error.message || 'Something went wrong while capturing photos.', 4500);
            stageMode.textContent = 'READY WHEN YOU ARE';
        } finally {
            countdownOverlay.hidden = true;
            setBusy(false);
        }
    }

    function drawCover(context, image, x, y, width, height) {
        const sourceWidth = image.naturalWidth || image.width;
        const sourceHeight = image.naturalHeight || image.height;
        const sourceRatio = sourceWidth / sourceHeight;
        const targetRatio = width / height;
        let sx = 0;
        let sy = 0;
        let sw = sourceWidth;
        let sh = sourceHeight;
        if (sourceRatio > targetRatio) {
            sw = sourceHeight * targetRatio;
            sx = (sourceWidth - sw) / 2;
        } else {
            sh = sourceWidth / targetRatio;
            sy = (sourceHeight - sh) / 2;
        }
        context.drawImage(image, sx, sy, sw, sh, x, y, width, height);
    }

    function relativeLuminance(hex) {
        const value = hex.replace('#', '');
        const channels = [0, 2, 4].map(index => parseInt(value.slice(index, index + 2), 16) / 255);
        const linear = channels.map(channel => channel <= .04045 ? channel / 12.92 : ((channel + .055) / 1.055) ** 2.4);
        return .2126 * linear[0] + .7152 * linear[1] + .0722 * linear[2];
    }

    async function renderStrip() {
        if (!capturedShots.length) throw new Error('Take or upload photos before creating a strip.');
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const width = 900;
        const side = 60;
        const photoWidth = width - side * 2;
        const photoHeight = 500;
        const gap = 24;
        const top = 140;
        const bottom = 170;
        const height = top + (selectedCount * photoHeight) + ((selectedCount - 1) * gap) + bottom;
        stripCanvas.width = width;
        stripCanvas.height = height;
        const context = stripCanvas.getContext('2d', { alpha: false });
        context.fillStyle = frameColor;
        context.fillRect(0, 0, width, height);

        const darkFrame = relativeLuminance(frameColor) < .32;
        const ink = darkFrame ? '#fff8fc' : '#4a4050';
        const softInk = darkFrame ? 'rgba(255,248,252,.68)' : 'rgba(74,64,80,.62)';

        context.textAlign = 'center';
        context.fillStyle = ink;
        context.font = '700 26px "DM Sans", "Arial", sans-serif';
        context.fillText('a little moment', width / 2, 56);
        context.fillStyle = softInk;
        context.font = '600 14px "DM Sans", "Arial", sans-serif';
        context.fillText('SNAPBLOOM PHOTO BOOTH', width / 2, 85);

        for (let i = 0; i < selectedCount; i++) {
            const image = capturedShots[i];
            const x = side;
            const y = top + i * (photoHeight + gap);
            context.save();
            context.shadowColor = 'rgba(45, 27, 45, .10)';
            context.shadowBlur = 12;
            context.shadowOffsetY = 3;
            context.fillStyle = '#ffffff';
            context.fillRect(x - 2, y - 2, photoWidth + 4, photoHeight + 4);
            context.restore();
            context.save();
            context.beginPath();
            context.rect(x, y, photoWidth, photoHeight);
            context.clip();
            context.filter = FILTERS[selectedFilter].canvas;
            drawCover(context, image, x, y, photoWidth, photoHeight);
            context.filter = 'none';
            if (selectedFilter === 'grain') addGrain(context, x, y, photoWidth, photoHeight);
            context.restore();
        }

        if (selectedStickers.size) {
            const stickers = Array.from(selectedStickers);
            context.textAlign = 'center';
            context.textBaseline = 'middle';
            context.font = '39px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
            stickers.forEach((sticker, index) => {
                let x;
                let y;
                if (index % 2 === 0) {
                    x = 29 + (index % 3) * 9;
                    y = top + (index * 311) % (selectedCount * (photoHeight + gap) - 50) + 20;
                } else {
                    x = width - 28 - (index % 3) * 7;
                    y = top + (index * 277) % (selectedCount * (photoHeight + gap) - 50) + 20;
                }
                context.fillText(sticker, x, y);
            });
            context.textBaseline = 'alphabetic';
        }

        const dateLabel = new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
        context.fillStyle = ink;
        context.textAlign = 'center';
        context.font = '700 19px "DM Sans", "Arial", sans-serif';
        context.fillText('made with a little magic  ♡', width / 2, height - 75);
        context.fillStyle = softInk;
        context.font = '500 14px "DM Sans", "Arial", sans-serif';
        context.fillText(dateLabel.toUpperCase(), width / 2, height - 45);

        downloadBtn.href = stripCanvas.toDataURL('image/png');
        downloadBtn.download = `snapbloom-photo-strip-${new Date().toISOString().slice(0, 10)}.png`;
    }

    function addGrain(context, x, y, width, height) {
        // A subtle, deterministic-looking texture layer contained inside each photo frame.
        const noise = document.createElement('canvas');
        noise.width = 110;
        noise.height = 80;
        const noiseContext = noise.getContext('2d');
        const imageData = noiseContext.createImageData(noise.width, noise.height);
        for (let i = 0; i < imageData.data.length; i += 4) {
            const shade = Math.random() > .5 ? 255 : 0;
            imageData.data[i] = shade;
            imageData.data[i + 1] = shade;
            imageData.data[i + 2] = shade;
            imageData.data[i + 3] = Math.floor(Math.random() * 24);
        }
        noiseContext.putImageData(imageData, 0, 0);
        context.save();
        context.globalCompositeOperation = 'soft-light';
        context.globalAlpha = .28;
        context.drawImage(noise, x, y, width, height);
        context.restore();
    }

    async function handleUploads(files) {
        if (busy || !files || !files.length) return;
        const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'));
        if (imageFiles.length < 2) {
            notify('Choose at least two image files to make a photo strip.');
            uploadPhotos.value = '';
            return;
        }
        if (imageFiles.length > 4) notify('We’ll use up to four photos for this strip.');
        const chosen = imageFiles.slice(0, 4);
        setPhotoCount(chosen.length);
        try {
            setBusy(true);
            capturedShots = await Promise.all(chosen.map(file => new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = async () => {
                    try { resolve(await loadImage(String(reader.result))); } catch (error) { reject(error); }
                };
                reader.onerror = () => reject(new Error('A selected image could not be read.'));
                reader.readAsDataURL(file);
            })));
            await renderStrip();
            resultSection.hidden = false;
            stageMode.textContent = 'PHOTOS READY';
            shotCounter.textContent = `${capturedShots.length} / ${selectedCount} shots`;
            cameraTip.textContent = 'Your uploaded photos are ready as a strip. You can change the frame or filter and upload again.';
            backupStatus.textContent = '';
            backupDownloadLink.hidden = true;
            resultSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
            notify('Your photo strip is ready ✨');
        } catch (error) {
            notify(error.message || 'Could not prepare those photos.', 4500);
        } finally {
            setBusy(false);
            uploadPhotos.value = '';
        }
    }

    async function savePrivateBackup() {
        if (busy) return;
        if (!stripCanvas.width || !stripCanvas.height || resultSection.hidden) {
            notify('Create a photo strip before saving a backup.');
            return;
        }
        const endpoint = document.querySelector('meta[name="session-store-url"]')?.content || '/sessions';
        const csrf = document.querySelector('meta[name="csrf-token"]')?.content || '';
        saveBackupBtn.disabled = true;
        backupStatus.classList.remove('error');
        backupStatus.textContent = 'Saving a private backup…';
        backupDownloadLink.hidden = true;

        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': csrf,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify({
                    image: stripCanvas.toDataURL('image/png'),
                    frame_color: frameColor,
                    filter: selectedFilter,
                    photo_count: selectedCount,
                    timer_seconds: timerSeconds,
                    decorations: Array.from(selectedStickers)
                })
            });
            const payload = await response.json().catch(() => ({}));
            if (!response.ok) {
                const validationError = payload.errors ? Object.values(payload.errors).flat()[0] : null;
                throw new Error(validationError || payload.message || 'Could not save the private backup.');
            }
            backupStatus.textContent = payload.message || 'Private backup saved.';
            backupDownloadLink.href = payload.download_url;
            backupDownloadLink.hidden = false;
            notify('Private backup saved successfully.');
        } catch (error) {
            backupStatus.textContent = error.message || 'Could not save the backup. Check the server and try again.';
            backupStatus.classList.add('error');
        } finally {
            saveBackupBtn.disabled = false;
        }
    }

    function resetSession() {
        if (busy) return;
        capturedShots = [];
        countdownOverlay.hidden = true;
        resultSection.hidden = true;
        backupStatus.textContent = '';
        backupStatus.classList.remove('error');
        backupDownloadLink.hidden = true;
        shotCounter.textContent = `0 / ${selectedCount} shots`;
        stageMode.textContent = stream ? 'READY WHEN YOU ARE' : 'READY WHEN YOU ARE';
        cameraTip.textContent = stream ? 'You’re all set. Pick a pose and let the countdown do its thing.' : 'Find your light, then let the countdown do its thing.';
        startButtonLabel.textContent = 'Start photo session';
        cameraTip.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    }

    $$('.layout-option').forEach(button => button.addEventListener('click', () => setPhotoCount(button.dataset.count)));
    $$('.timer-option').forEach(button => button.addEventListener('click', () => setTimer(button.dataset.timer)));
    $$('.filter-option').forEach(button => button.addEventListener('click', () => setFilter(button.dataset.filter)));
    $$('.color-swatch').forEach(button => button.addEventListener('click', () => setFrameColor(button.dataset.color)));
    $$('.sticker-option').forEach(button => button.addEventListener('click', () => toggleSticker(button.dataset.sticker, button)));
    enableCameraBtn.addEventListener('click', () => startCamera());
    startCaptureBtn.addEventListener('click', captureSequence);
    switchCameraBtn.addEventListener('click', async () => {
        const next = cameraFacing === 'user' ? 'environment' : 'user';
        await startCamera(next);
    });
    uploadPhotos.addEventListener('change', event => handleUploads(event.target.files));
    saveBackupBtn.addEventListener('click', savePrivateBackup);
    retakeBtn.addEventListener('click', resetSession);
    window.addEventListener('beforeunload', () => {
        if (stream) stream.getTracks().forEach(track => track.stop());
    });

    // Initialize accessible selected states and mirror the selected filter in the preview.
    setPhotoCount(selectedCount);
    setTimer(timerSeconds);
    setFilter(selectedFilter);
    setFrameColor(frameColor);
    $$('.sticker-option').forEach(button => button.setAttribute('aria-pressed', 'false'));
})();
