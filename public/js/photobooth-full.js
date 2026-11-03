(() => {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const cfg = window.SNAPBLOOM || {};
  const handsFreeSettings = { enabled: true, face_stability_seconds: 2, countdown_seconds: 3, idle_reset_seconds: 180, camera_facing_mode: 'user', voice_commands_enabled: false, wake_lock_enabled: true, ...(cfg.handsFreeSettings || {}) };
  const video = $('cameraVideo');
  const aiCanvas = $('aiCanvas');
  const aiContext = aiCanvas.getContext('2d');
  const resultBoard = $('resultBoard');
  const layouts = {
    'two-landscape': { count: 2, cols: 2, rows: 1, label: '2 Photos · Wide', cellHeight: 260 },
    'two-strip': { count: 2, cols: 1, rows: 2, label: '2 Photos · Strip', cellHeight: 790 },
    'three-strip': { count: 3, cols: 1, rows: 3, label: '3 Photos · Strip', cellHeight: 525 },
    'four-strip': { count: 4, cols: 1, rows: 4, label: '4 Photos · Classic', cellHeight: 390 },
    'four-grid': { count: 4, cols: 2, rows: 2, label: '4 Photos · Grid', cellHeight: 260 },
    'four-wide': { count: 4, cols: 2, rows: 2, label: '4 Photos · Square', cellHeight: 260 },
    'six-strip': { count: 6, cols: 1, rows: 6, label: '6 Photos · Strip', cellHeight: 258 },
    'six-grid': { count: 6, cols: 2, rows: 3, label: '6 Photos · Grid', cellHeight: 250 },
    'nine-grid': { count: 9, cols: 3, rows: 3, label: '9 Photos · Grid', cellHeight: 180 }
  };
  const filters = {
    original: 'none', mono: 'grayscale(1) contrast(1.28) brightness(1.08)',
    honey: 'sepia(.28) saturate(1.35) contrast(1.04)', vintage: 'sepia(.42) contrast(.93) saturate(.82)',
    soft: 'brightness(1.07) saturate(.9) contrast(.92)', dreamy: 'brightness(1.1) saturate(1.14) contrast(.94)',
    blush: 'sepia(.14) saturate(1.25) hue-rotate(320deg)', mint: 'saturate(.9) hue-rotate(18deg) brightness(1.02)'
  };
  let stream = null;
  let photos = [];
  let outputMode = 'classic';
  let photosFromUpload = false;
  let overlayGraphic = null;
  let selectedLayout = 'four-strip';
  let selectedFilter = 'original';
  let selectedFrameTemplateId = 'none';
  const frameTemplateImageCache = new Map();
  let glowColor = '#ff8fc2';
  let frameColor = '#ffffff';
  let backgroundColor = '#fff4f8';
  let selectedSticker = 'none';
  let brightness = 100;
  let contrast = 100;
  let captionSize = 21;
  let captionRotation = 0;
  let stickerSize = 30;
  let captionPosition = { x: 0.5, y: 0.025 };
  let stickerPosition = { x: 0.92, y: 0.085 };
  let activePreviewDrag = null;
  let lastUserActivityAt = Date.now();
  let idleResetInProgress = false;
  let currentMode = 'classic';
  let currentBlob = null;
  let currentMime = 'image/png';
  let currentObjectUrl = null;
  let takingPhotos = false;
  let recorder = null;
  let finishingRecording = false;
  let recorderChunks = [];
  let recordingFrameId = null;
  let recordingStream = null;
  let recordingCanvas = null;
  let gifWorkerUrl = null;
  let selfie = null;
  let aiEnabled = false;
  let aiLooping = false;
  let aiBackgroundImage = null;
  let saving = false;
  let activeRetakeIndex = null;
  let activeCaptureIndex = -1;
  let audioContext = null;
  let printRenderBusy = false;
  let printPreviewRefreshQueued = false;
  let reviewPrintRefreshScheduled = false;
  let reviewPrintRefreshTimer = null;
  let printIntroPending = false;
  let printIntroCleanupTimer = null;
  let reviewPreviewMode = 'design';
  let reviewDefaultStatus = 'Your changes update this preview automatically.';
  let palmHands = null;
  let palmDetectionEnabled = false;
  let palmProcessing = false;
  let palmScanTimer = null;
  let palmOpenSince = 0;
  let palmReleaseSince = 0;
  let palmGestureArmed = true;
  let palmActionBusy = false;
  let palmManualSessionActive = false;
  let palmManualTotal = 0;
  let palmManualNextIndex = 0;
  let palmLastStatus = '';
  let faceDetector = null;
  let faceDetectionRunning = false;
  let faceScanTimer = null;
  let faceStableSince = 0;
  let faceClearSince = 0;
  let handsFreeCaptureQueued = false;
  let handsFreeSessionCompleted = false;
  let handsFreeAwaitingClear = false;
  let wakeLockSentinel = null;
  let speechRecognition = null;
  let voiceRecognitionRestartTimer = null;
  let guestQrResetPrepared = false;
  let guestQrTimeout = null;

  function setStatus(message, error = false) {
    $('statusMessage').textContent = message;
    $('statusMessage').style.color = error ? '#b62b4e' : '';
  }
  function tell(message) { setStatus(message, true); }
  function isGuestPreviewActive() {
    return document.body.classList.contains('guest-preview-active');
  }
  function setGuestInstruction(message, state = 'searching') {
    const instruction = $('guestPreviewInstruction');
    if (instruction) instruction.textContent = message;
    const pill = $('guestLivePill');
    if (pill) {
      pill.dataset.state = state;
      const label = state === 'capturing' ? 'TAKING PHOTOS'
        : state === 'ready' ? 'READY FOR NEXT GUEST'
        : state === 'error' ? 'MANUAL MODE'
        : 'LOOKING FOR GUESTS';
      pill.replaceChildren();
      const dot = document.createElement('i');
      dot.setAttribute('aria-hidden', 'true');
      pill.append(dot, document.createTextNode(label));
    }
    const caption = $('stageCaption');
    if (caption && isGuestPreviewActive()) caption.textContent = message;
  }
  async function requestGuestWakeLock() {
    if (!handsFreeSettings.wake_lock_enabled || !isGuestPreviewActive() || document.hidden || !('wakeLock' in navigator)) return;
    if (wakeLockSentinel && !wakeLockSentinel.released) return;
    try {
      wakeLockSentinel = await navigator.wakeLock.request('screen');
      wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
    } catch (_) {
      // Screen wake lock is a progressive enhancement and may be denied by the browser.
    }
  }
  function releaseGuestWakeLock() {
    if (!wakeLockSentinel) return;
    const sentinel = wakeLockSentinel;
    wakeLockSentinel = null;
    sentinel.release().catch(() => {});
  }
  async function startHandsFreeFaceDetection() {
    if (!isGuestPreviewActive() || !handsFreeSettings.enabled || !stream) return false;
    if (faceDetectionRunning && faceDetector) return true;
    if (typeof window.FaceDetection !== 'function') {
      setGuestInstruction('Automatic framing is unavailable in this browser or network. Tap Take photos now to continue.', 'error');
      return false;
    }
    try {
      faceDetector = new window.FaceDetection({
        locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/face_detection/${file}`
      });
      faceDetector.setOptions({ model: 'short', minDetectionConfidence: 0.6 });
      faceDetector.onResults(handleFaceDetectionResults);
      faceDetectionRunning = true;
      faceStableSince = 0;
      faceClearSince = 0;
      setGuestInstruction('Looking for guests. Step into the frame and hold still for a moment.', 'searching');
      runFaceDetectionLoop();
      return true;
    } catch (_) {
      stopHandsFreeFaceDetection();
      setGuestInstruction('Automatic framing could not start. Tap Take photos now to continue.', 'error');
      return false;
    }
  }
  function stopHandsFreeFaceDetection() {
    faceDetectionRunning = false;
    if (faceScanTimer) window.clearTimeout(faceScanTimer);
    faceScanTimer = null;
    const detector = faceDetector;
    faceDetector = null;
    if (detector && typeof detector.close === 'function') {
      try {
        const closing = detector.close();
        if (closing && typeof closing.catch === 'function') closing.catch(() => {});
      } catch (_) { /* The camera may already have been released by the browser. */ }
    }
    faceStableSince = 0;
    handsFreeCaptureQueued = false;
  }
  async function runFaceDetectionLoop() {
    if (!faceDetectionRunning || !faceDetector) return;
    if (stream && video.readyState >= 2 && !document.hidden && !takingPhotos && !saving && !finishingRecording) {
      try {
        await faceDetector.send({ image: video });
      } catch (_) {
        stopHandsFreeFaceDetection();
        setGuestInstruction('Automatic framing stopped unexpectedly. Tap Take photos now to continue.', 'error');
        return;
      }
    }
    if (faceDetectionRunning) faceScanTimer = window.setTimeout(runFaceDetectionLoop, 180);
  }
  function handleFaceDetectionResults(results) {
    const detections = (results?.detections || []).filter(detection => {
      const box = detection?.locationData?.relativeBoundingBox;
      const scoreValue = detection?.score;
      const score = Array.isArray(scoreValue) ? Number(scoreValue[0]) : Number(scoreValue);
      if (!box || !Number.isFinite(Number(box.width)) || !Number.isFinite(Number(box.height))) return false;
      return (!Number.isFinite(score) || score >= 0.55) && Number(box.width) * Number(box.height) >= 0.006;
    });
    const now = Date.now();
    $('cameraStage')?.classList.toggle('has-detected-face', detections.length > 0);
    if (!detections.length) {
      faceStableSince = 0;
      handsFreeCaptureQueued = false;
      if (handsFreeAwaitingClear) {
        if (!faceClearSince) faceClearSince = now;
        if (now - faceClearSince >= 1200) {
          handsFreeAwaitingClear = false;
          handsFreeSessionCompleted = false;
          faceClearSince = 0;
          setGuestInstruction('Ready for the next guest. Step into the frame and hold still to begin.', 'searching');
        }
      } else if (!handsFreeSessionCompleted && !takingPhotos && !saving) {
        setGuestInstruction('Looking for guests. Step into the frame and hold still for a moment.', 'searching');
      }
      return;
    }
    faceClearSince = 0;
    if (handsFreeAwaitingClear) {
      setGuestInstruction('Thanks! Step out of the frame so the booth can reset for the next guest.', 'searching');
      return;
    }
    if (handsFreeSessionCompleted || takingPhotos || saving || finishingRecording) return;
    if (!faceStableSince) faceStableSince = now;
    const stableMs = Math.max(1, Number(handsFreeSettings.face_stability_seconds || 2)) * 1000;
    const elapsed = now - faceStableSince;
    if (elapsed < stableMs) {
      const remaining = Math.max(1, Math.ceil((stableMs - elapsed) / 1000));
      setGuestInstruction(`You're in frame! Hold still for ${remaining} more second${remaining === 1 ? '' : 's'}…`, 'searching');
      return;
    }
    if (!handsFreeCaptureQueued) {
      handsFreeCaptureQueued = true;
      setGuestInstruction('Perfect! Get ready for your photos.', 'capturing');
      window.setTimeout(() => {
        handsFreeCaptureQueued = false;
        if (!isGuestPreviewActive() || !stream || !faceStableSince || Date.now() - faceStableSince < stableMs || takingPhotos || saving || handsFreeAwaitingClear || handsFreeSessionCompleted) return;
        unlockAudio();
        classicCapture({ handsFree: true });
      }, 250);
    }
  }
  function startVoiceCommands() {
    if (!handsFreeSettings.voice_commands_enabled || speechRecognition || !isGuestPreviewActive()) return;
    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (typeof Recognition !== 'function') {
      setGuestInstruction('Face detection is active. Voice commands are not supported here; capture still works automatically.', 'searching');
      return;
    }
    try {
      speechRecognition = new Recognition();
      speechRecognition.lang = 'en-US';
      speechRecognition.continuous = true;
      speechRecognition.interimResults = false;
      speechRecognition.onresult = event => {
        for (let index = event.resultIndex; index < event.results.length; index++) {
          if (!event.results[index].isFinal) continue;
          const words = event.results[index][0]?.transcript?.toLowerCase() || '';
          if (/\b(capture now|take (a )?(photo|picture|photos)|start photos)\b/.test(words)
            && stream && !takingPhotos && !saving && !handsFreeSessionCompleted && !handsFreeAwaitingClear) {
            unlockAudio();
            classicCapture({ handsFree: true });
          }
        }
      };
      speechRecognition.onerror = event => {
        if (['not-allowed', 'service-not-allowed', 'audio-capture'].includes(event.error)) {
          stopVoiceCommands();
          setGuestInstruction('Automatic photos remain on. Voice commands are unavailable until microphone access is allowed.', 'searching');
        }
      };
      speechRecognition.onend = () => {
        if (!speechRecognition || document.hidden || !isGuestPreviewActive() || !handsFreeSettings.voice_commands_enabled) return;
        voiceRecognitionRestartTimer = window.setTimeout(() => {
          try { speechRecognition?.start(); } catch (_) { /* A browser may restart recognition itself. */ }
        }, 900);
      };
      speechRecognition.start();
    } catch (_) {
      stopVoiceCommands();
      setGuestInstruction('Automatic photos remain on. Voice commands could not start in this browser.', 'searching');
    }
  }
  function stopVoiceCommands() {
    if (voiceRecognitionRestartTimer) window.clearTimeout(voiceRecognitionRestartTimer);
    voiceRecognitionRestartTimer = null;
    if (!speechRecognition) return;
    const recognition = speechRecognition;
    speechRecognition = null;
    recognition.onend = null;
    try { recognition.stop(); } catch (_) { /* The recognition service may already be stopped. */ }
  }
  function handleGuestQrDialogClosed() {
    if (guestQrTimeout) window.clearTimeout(guestQrTimeout);
    guestQrTimeout = null;
    if (!isGuestPreviewActive() || !handsFreeSessionCompleted || guestQrResetPrepared) return;
    guestQrResetPrepared = true;
    handsFreeSessionCompleted = false;
    handsFreeAwaitingClear = true;
    faceStableSince = 0;
    faceClearSince = 0;
    handsFreeCaptureQueued = false;
    $('savedQr')?.replaceChildren();
    if ($('guestDownloadFallback')) $('guestDownloadFallback').hidden = true;
    if ($('savedShareLink')) {
      $('savedShareLink').href = '#';
      $('savedShareLink').textContent = 'Share link cleared from this screen';
    }
    photos = [];
    photosFromUpload = false;
    activeRetakeIndex = null;
    activeCaptureIndex = -1;
    clearPreviousCaptureOutput();
    renderShotReview();
    updateShotProgress();
    syncPrimaryStartButton();
    setGuestInstruction('Thanks for joining! Step out of frame; the booth will ready itself for the next guests.', 'searching');
  }
  function getLayout() { return layouts[selectedLayout] || layouts['four-strip']; }
  function getSelectedFrameTemplate() { return (cfg.frameTemplates || []).find(template => String(template.id) === String(selectedFrameTemplateId)) || null; }
  function updateFrameTemplateControls() {
    const template = getSelectedFrameTemplate();
    const fixedLayout = Boolean(template && template.layoutKey && template.layoutKey !== 'any');
    if ($('photoSpacing')) $('photoSpacing').disabled = fixedLayout;
    if ($('reviewSpacing')) $('reviewSpacing').disabled = fixedLayout;
    if ($('glowAmount')) $('glowAmount').disabled = fixedLayout;
    if ($('overlayText')) $('overlayText').disabled = fixedLayout;
    if ($('overlayFont')) $('overlayFont').disabled = fixedLayout;
    if ($('overlayGraphicFile')) $('overlayGraphicFile').disabled = fixedLayout;
    if ($('reviewGlow')) $('reviewGlow').disabled = fixedLayout;
    if ($('reviewCaption')) $('reviewCaption').disabled = fixedLayout;
    document.querySelectorAll('[data-glow], [data-frame], [data-preview-frame]').forEach(button => { button.disabled = fixedLayout; });
    if ($('frameTemplateNotice')) {
      $('frameTemplateNotice').textContent = fixedLayout
        ? `“${template.name}” includes the event artwork and text. Its ${layouts[template.layoutKey]?.label || template.layoutKey} canvas sets the photo spacing and frame colors; filters and stickers remain available.`
        : 'Built-in and “Any layout” designs decorate the regular strip. A Canva frame with transparent photo windows should use a specific layout.';
    }
    if ($('spacingValue')) $('spacingValue').textContent = fixedLayout ? 'Template set' : `${$('photoSpacing').value} px`;
    if ($('reviewSpacing')) $('reviewSpacing').value = $('photoSpacing')?.value || 8;
    if ($('reviewSpacingValue')) $('reviewSpacingValue').textContent = fixedLayout ? 'Template set' : `${$('photoSpacing').value} px`;
    if ($('glowValue')) $('glowValue').textContent = fixedLayout ? 'Template set' : `${$('glowAmount').value} px`;
    syncLiveFrameOverlay();
    syncPreviewDragControls();
  }
  async function getFrameTemplateImage(template) {
    if (!template?.imageUrl) return null;
    const key = String(template.id);
    if (frameTemplateImageCache.has(key)) return frameTemplateImageCache.get(key);
    const image = await loadImage(template.imageUrl);
    frameTemplateImageCache.set(key, image);
    return image;
  }
  function sleep(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }
  function unlockAudio() {
    if (!$('countdownSound')?.checked) return;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioContext) audioContext = new AudioContextClass();
      if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
    } catch (_) { /* Sound is optional; capture must still work without Web Audio. */ }
  }
  function playTone(frequency = 880, duration = 0.09, type = 'sine', peak = 0.16) {
    if (!$('countdownSound')?.checked) return;
    if (!audioContext) unlockAudio();
    if (!audioContext) return;
    if (audioContext.state === 'suspended') {
      audioContext.resume().then(() => {
        if ($('countdownSound')?.checked) playTone(frequency, duration, type, peak);
      }).catch(() => {});
      return;
    }
    if (audioContext.state !== 'running') return;
    try {
      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const now = audioContext.currentTime;
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      oscillator.connect(gain); gain.connect(audioContext.destination);
      oscillator.start(now); oscillator.stop(now + duration + 0.015);
    } catch (_) { /* Some browsers may suspend audio; visual countdown remains available. */ }
  }
  function getShotCount() { return getLayout().count; }
  function updateShotProgress() {
    const total = getShotCount();
    const captured = Math.min(photos.filter(Boolean).length, total);
    if ($('shotProgressLabel')) $('shotProgressLabel').textContent = `${captured} of ${total} captured`;
    if ($('shotProgressBar')) $('shotProgressBar').style.width = `${total ? captured / total * 100 : 0}%`;
    if ($('shotProgressTrack')) {
      $('shotProgressTrack').setAttribute('aria-valuemax', String(total));
      $('shotProgressTrack').setAttribute('aria-valuenow', String(captured));
    }
    if ($('guestShotProgress')) {
      $('guestShotProgress').textContent = `${captured} of ${total} captured`;
    }
    if ($('guestShotProgressBar')) {
      $('guestShotProgressBar').style.width = `${total ? captured / total * 100 : 0}%`;
    }
  }
  function filterForMode() {
    const base = currentMode === 'glam' ? filters.mono : (filters[selectedFilter] || '');
    const adjustments = `brightness(${brightness / 100}) contrast(${contrast / 100})`;
    return `${base && base !== 'none' ? `${base} ` : ''}${adjustments}`.trim();
  }

  function syncLiveFrameOverlay() {
    const overlay = $('liveFrameOverlay');
    if (!overlay) return;
    const template = getSelectedFrameTemplate();
    const frameImage = $('liveFrameImage');
    const cameraReady = Boolean(stream && video?.readyState >= 2 && video.videoWidth > 0);
    const shouldShow = Boolean(template && cameraReady);
    overlay.hidden = !shouldShow;
    if (!shouldShow) {
      if (frameImage) frameImage.hidden = true;
      return;
    }
    if (frameImage) {
      const hasArtwork = Boolean(template.imageUrl);
      frameImage.hidden = !hasArtwork;
      if (hasArtwork && frameImage.getAttribute('src') !== template.imageUrl) frameImage.src = template.imageUrl;
    }
    const palette = {
      Romance: '#f06f9f', Birthday: '#f59a59', Holidays: '#9b7ade', Seasonal: '#78a889',
      Milestones: '#bb82ce', Party: '#ee7898', Professional: '#c8a24b', Travel: '#49a5ad',
      Celebrations: '#e875a0', Custom: '#ff4f91'
    };
    overlay.style.setProperty('--live-frame-accent', palette[template.category] || '#ff4f91');
    const label = $('liveFrameLabel');
    if (label) label.textContent = `FRAME PREVIEW · ${template.name || 'Selected'}`;
  }

  function syncPreviewDragControls() {
    const layer = $('previewDragLayer');
    const image = $('reviewDialogImage');
    const caption = $('previewDragCaption');
    const sticker = $('previewDragSticker');
    if (!layer || !image || !caption || !sticker) return;
    const template = getSelectedFrameTemplate();
    const customFixedLayout = Boolean(template && template.layoutKey && template.layoutKey !== 'any');
    const canDrag = Boolean(currentBlob && currentMime.startsWith('image/') && photos.length && !['gif', 'boomerang', 'slowmo'].includes(currentMode) && !customFixedLayout && !image.hidden);
    layer.hidden = !canDrag;
    if (!canDrag) return;
    const captionText = ($('reviewCaption')?.value || $('overlayText')?.value || 'A LITTLE MEMORY').trim();
    caption.textContent = captionText || 'A LITTLE MEMORY';
    caption.style.left = `${captionPosition.x * 100}%`;
    caption.style.top = `${captionPosition.y * 100}%`;
    caption.style.fontSize = `${captionSize}px`;
    caption.style.transform = `translate(-50%, -50%) rotate(${captionRotation}deg)`;
    sticker.textContent = selectedSticker && selectedSticker !== 'none' ? selectedSticker : '＋';
    sticker.classList.toggle('is-disabled-sticker', !selectedSticker || selectedSticker === 'none');
    sticker.style.left = `${stickerPosition.x * 100}%`;
    sticker.style.top = `${stickerPosition.y * 100}%`;
    sticker.style.fontSize = `${stickerSize}px`;
    resizePreviewDragLayer();
  }

  function resizePreviewDragLayer() {
    const layer = $('previewDragLayer');
    const stage = $('reviewPreviewStage');
    const image = $('reviewDialogImage');
    if (!layer || !stage || !image || layer.hidden || image.hidden) return;
    const imageRect = image.getBoundingClientRect();
    const stageRect = stage.getBoundingClientRect();
    if (imageRect.width < 2 || imageRect.height < 2) return;
    layer.style.left = `${imageRect.left - stageRect.left + stage.scrollLeft}px`;
    layer.style.top = `${imageRect.top - stageRect.top + stage.scrollTop}px`;
    layer.style.width = `${imageRect.width}px`;
    layer.style.height = `${imageRect.height}px`;
  }

  function syncEditorRangeLabels() {
    if ($('reviewBrightnessValue')) $('reviewBrightnessValue').textContent = `${brightness}%`;
    if ($('reviewContrastValue')) $('reviewContrastValue').textContent = `${contrast}%`;
    if ($('captionSizeValue')) $('captionSizeValue').textContent = `${captionSize} px`;
    if ($('captionRotationValue')) $('captionRotationValue').textContent = `${captionRotation}°`;
    if ($('stickerSizeValue')) $('stickerSizeValue').textContent = `${stickerSize} px`;
  }
  function updateLiveFilter() {
    const smoothing = Number($('smoothness')?.value || 0) / 160;
    const cssFilter = `${filterForMode()} ${currentMode === 'glam' && smoothing > 0 ? `blur(${smoothing * .7}px)` : ''}`.trim();
    if (video) video.style.filter = cssFilter;
    if (aiCanvas) aiCanvas.style.filter = cssFilter;
    const mirrored = Boolean($('mirrorCapture')?.checked);
    if (video) video.style.transform = mirrored ? 'scaleX(-1)' : 'none';
    if (aiCanvas) aiCanvas.style.transform = mirrored ? 'scaleX(-1)' : 'none';
  }
  function syncPrimaryStartButton() {
    const button = $('primaryStartButton');
    if (!button) return;
    const label = $('primaryStartLabel');
    const icon = $('primaryStartIcon');
    const note = $('primaryStartNote');
    const set = (text, symbol, help, disabled = false, recording = false) => {
      if (label) label.textContent = text; else button.textContent = text;
      if (icon) icon.textContent = symbol;
      if (note) note.textContent = help;
      button.disabled = disabled;
      button.classList.toggle('is-recording', recording);
      const aria = text === 'Stop recording' ? 'Stop video recording'
        : text === 'Start' ? 'Open camera'
        : text === 'Opening camera…' ? 'Opening camera'
        : text === 'Finishing video…' ? 'Finishing video'
        : text;
      button.setAttribute('aria-label', aria);
    };
    if (finishingRecording) {
      set('Finishing video…', '◌', 'Please wait while your video is prepared.', true);
      return;
    }
    if (recorder && recorder.state === 'recording') {
      set('Stop recording', '■', 'Recording is in progress. Press to finish your video.', false, true);
      return;
    }
    if (takingPhotos) {
      set(currentMode === 'slowmo' ? 'Starting…' : 'Capturing…', '◌', 'Follow the preparation prompt and countdown.', true);
      return;
    }

    const cameraReady = Boolean(stream && video.videoWidth);
    const hasResult = Boolean(currentBlob || photos.length);
    if (!cameraReady) {
      if (isGuestPreviewActive() && handsFreeSettings.enabled) {
        set('Start Photo Booth', '▶', 'Tap once to allow camera access. Then photos start automatically when you are in frame.');
      } else {
        set('Start', '▶', 'Opens the camera only. It will not take photos yet.');
      }
      return;
    }
    if (isGuestPreviewActive() && currentMode !== 'slowmo' && currentMode !== 'gif' && currentMode !== 'boomerang') {
      set('Take photos now', '📸', handsFreeSettings.enabled && faceDetectionRunning ? 'Hands-free is active. Stay in frame, or tap here to start right away.' : 'Camera is ready. Tap to capture manually if automatic framing is unavailable.');
      return;
    }
    if (currentMode === 'slowmo') {
      set(hasResult ? 'Record again' : 'Start recording', '●', 'Camera is ready. Press when you are ready to begin recording.');
      return;
    }
    if (currentMode === 'gif') {
      set(hasResult ? 'Create GIF again' : 'Create GIF', '▶', 'Camera is ready. Press when you are ready to capture the animation.');
      return;
    }
    if (currentMode === 'boomerang') {
      set(hasResult ? 'Create boomerang again' : 'Create boomerang', '▶', 'Camera is ready. Press when you are ready to capture the loop.');
      return;
    }
    set(hasResult ? 'Take photos again' : 'Take Photos', '📸', 'Camera is ready. Press only when everyone is in position.');
  }
  function updateModeUi() {
    currentMode = $('captureMode').value;
    // The old individual controls remain hidden as compatibility hooks for existing logic.
    $('captureButton').hidden = true;
    $('recordButton').hidden = true;
    $('stopRecordButton').hidden = true;
    $('captureHint').textContent = currentMode === 'slowmo' ? 'Video mode · open camera first, then start recording'
      : currentMode === 'gif' ? 'Animated GIF · short looping capture'
      : currentMode === 'boomerang' ? 'Boomerang · forward and reverse loop'
      : currentMode === 'glam' ? 'Glam mode · monochrome contrast and soft focus'
      : `Classic mode · ${getLayout().count} poses`;
    $('stageCaption').textContent = currentMode === 'glam' ? 'Glam mode is on ✦' : 'Ready when you are ✦';
    updateLiveFilter();
    syncPrimaryStartButton();
  }
  async function handlePrimaryStartAction() {
    if (document.body.classList.contains('guest-preview-active')
      && !document.fullscreenElement
      && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().catch(() => {});
    }
    unlockAudio();
    const button = $('primaryStartButton');

    // In video mode the same primary button stops the current recording.
    if (recorder && recorder.state !== 'inactive') {
      finishingRecording = true;
      if (button) {
        button.disabled = true;
        if ($('primaryStartLabel')) $('primaryStartLabel').textContent = 'Finishing video…';
        if ($('primaryStartIcon')) $('primaryStartIcon').textContent = '◌';
        if ($('primaryStartNote')) $('primaryStartNote').textContent = 'Please wait while the video is finalized.';
      }
      try { recorder.stop(); } catch (error) { finishingRecording = false; tell(`Could not stop recording: ${error.message}`); syncPrimaryStartButton(); }
      return;
    }
    if (takingPhotos || finishingRecording) return;

    // First click: ONLY open the camera. Do not trigger the capture sequence.
    // Do not infer readiness from videoWidth before the browser has delivered a frame.
    if (!stream) {
      if (button) {
        button.disabled = true;
        if ($('primaryStartLabel')) $('primaryStartLabel').textContent = 'Opening camera…';
        if ($('primaryStartIcon')) $('primaryStartIcon').textContent = '◌';
        if ($('primaryStartNote')) $('primaryStartNote').textContent = 'Please allow camera access if your browser asks.';
      }
      try {
        const ready = await startCamera($('cameraDevice')?.value || '');
        if (ready && stream && video.videoWidth > 0) {
          unlockAudio();
          $('countdownTime').value = String(handsFreeSettings.countdown_seconds || 3);
          if (isGuestPreviewActive()) {
            $('prepareDelay').value = '1';
            await requestGuestWakeLock();
            if (handsFreeSettings.enabled) {
              const detectionReady = await startHandsFreeFaceDetection();
              if (handsFreeSettings.voice_commands_enabled) startVoiceCommands();
              setGuestInstruction(detectionReady
                ? 'Camera ready. Step into the frame and hold still; your photo session will start automatically.'
                : 'Camera ready. Automatic framing could not load, so tap Take photos now to continue.', detectionReady ? 'searching' : 'ready');
              setStatus(detectionReady
                ? 'Hands-free is active. Photos will start after a face remains in frame.'
                : 'Automatic face detection is unavailable. You can still capture manually with the main button.');
            } else {
              setGuestInstruction('Camera ready. Tap Take photos now when everyone is in position.', 'ready');
              setStatus('Camera is ready. Automatic capture is disabled in this event’s organizer settings.');
            }
          } else {
            setStatus('Camera is open and ready. Check the framing, then press Take Photos when everyone is ready.');
          }
          $('stageCaption').textContent = 'Camera ready · no photo has been taken';
          $('captureHint').textContent = currentMode === 'slowmo' ? 'Video mode · press Start recording when ready' : `Ready to capture · ${getLayout().count} poses`;
        }
      } catch (error) {
        tell(error.message || 'Could not open the camera. Please try again.');
      } finally {
        syncPrimaryStartButton();
      }
      return;
    }

    // A live stream can exist briefly before it has a drawable frame. Wait for
    // actual video data instead of silently reopening the camera or capturing a blank frame.
    try {
      await waitForVideoReady(8000);
      if (currentMode === 'slowmo') beginRecording();
      else if (currentMode === 'gif' || currentMode === 'boomerang') await gifCapture();
      else await classicCapture();
    } catch (error) {
      tell(error.message || 'Could not start capture. Please check the camera and try again.');
    } finally {
      syncPrimaryStartButton();
    }
  }
  function setTool(tool) {
    const panel = $('customPanel');
    const activeTool = document.querySelector('.tool-btn.active')?.dataset.tool;
    const panelIsOpen = panel && !panel.classList.contains('closed');
    // Clicking the current tab a second time closes its popover; selecting another tab switches content.
    if (panelIsOpen && activeTool === tool) {
      panel.classList.add('closed');
      document.querySelector('.editor-frame')?.classList.remove('has-open-panel');
      document.querySelectorAll('.tool-btn').forEach(button => button.setAttribute('aria-expanded', 'false'));
      return;
    }
    document.querySelectorAll('.tool-btn').forEach(button => {
      const active = button.dataset.tool === tool;
      button.classList.toggle('active', active);
      button.setAttribute('aria-expanded', String(active));
    });
    const panels = { grid: 'gridPanel', frames: 'framesPanel', filters: 'filtersPanel', glow: 'glowPanel', overlay: 'overlayPanel' };
    Object.entries(panels).forEach(([key, id]) => { if ($(id)) $(id).hidden = key !== tool; });
    $('panelTitle').textContent = ({ grid: 'Grid', frames: 'Frames', filters: 'Filters', glow: 'Glow', overlay: 'Event & modes' })[tool] || 'Grid';
    panel?.classList.remove('closed');
    document.querySelector('.editor-frame')?.classList.add('has-open-panel');
  }
  function setCurrentBlob(blob, mime, filenameHint) {
    currentBlob = blob;
    const resultSection = $('resultSection');
    if (resultSection) {
      resultSection.classList.toggle('has-result', Boolean(blob));
      resultSection.classList.toggle('is-empty', !blob);
    }
    currentMime = mime || blob?.type || 'application/octet-stream';
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = blob ? URL.createObjectURL(blob) : null;
    if (blob) {
      resultBoard.replaceChildren();
      const media = document.createElement(currentMime.startsWith('video/') ? 'video' : 'img');
      media.src = currentObjectUrl;
      media.alt = filenameHint || 'Photo booth output';
      if (media.tagName === 'VIDEO') { media.controls = true; media.playsInline = true; media.loop = true; }
      resultBoard.appendChild(media);
      $('downloadButton').disabled = false;
      $('printButton').disabled = !currentMime.startsWith('image/');
      $('retakeSessionButton').disabled = false;
    } else {
      $('downloadButton').disabled = true;
      $('printButton').disabled = true;
      $('retakeSessionButton').disabled = true;
    }
    $('saveButton').disabled = !blob || saving;
    syncReviewDialog();
    renderShotReview();
  }
  function clearPreviousCaptureOutput() {
    currentBlob = null;
    const resultSection = $('resultSection');
    if (resultSection) { resultSection.classList.remove('has-result'); resultSection.classList.add('is-empty'); }
    currentMime = 'image/png';
    if (currentObjectUrl) {
      URL.revokeObjectURL(currentObjectUrl);
      currentObjectUrl = null;
    }
    resultBoard.replaceChildren();
    const empty = document.createElement('div');
    empty.className = 'result-empty';
    const icon = document.createElement('span'); icon.textContent = '✦';
    const title = document.createElement('strong'); title.textContent = 'Your finished strip appears here';
    const hint = document.createElement('small'); hint.textContent = 'Your new capture will appear here when it is ready.';
    empty.append(icon, title, hint);
    resultBoard.append(empty);
    $('downloadButton').disabled = true;
    $('printButton').disabled = true;
    $('saveButton').disabled = true;
    $('retakeSessionButton').disabled = true;
    renderShotReview();
    syncReviewDialog();
  }

  function canvasToBlob(canvas, type = 'image/png', quality = .94) {
    return new Promise((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not create the image export.')), type, quality));
  }
  async function loadImage(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = src;
    });
  }
  function roundedRect(ctx, x, y, w, h, r) {
    if (typeof ctx.roundRect === 'function') { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.closePath(); }
    else { ctx.beginPath(); ctx.moveTo(x+r,y); ctx.lineTo(x+w-r,y); ctx.quadraticCurveTo(x+w,y,x+w,y+r); ctx.lineTo(x+w,y+h-r); ctx.quadraticCurveTo(x+w,y+h,x+w-r,y+h); ctx.lineTo(x+r,y+h); ctx.quadraticCurveTo(x,y+h,x,y+h-r); ctx.lineTo(x,y+r); ctx.quadraticCurveTo(x,y,x+r,y); ctx.closePath(); }
  }
  function drawCover(ctx, image, x, y, w, h, filter, radius = 7) {
    const ratio = Math.max(w / image.width, h / image.height);
    const sw = w / ratio, sh = h / ratio;
    const sx = (image.width - sw) / 2, sy = (image.height - sh) / 2;
    ctx.save();
    ctx.beginPath();
    roundedRect(ctx, x, y, w, h, radius);
    ctx.clip();
    ctx.filter = filter || 'none';
    ctx.drawImage(image, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  }
  async function renderStrip() {
    if (!photos.length) return null;
    const layout = getLayout();
    const template = getSelectedFrameTemplate();
    const isCustomSlotFrame = Boolean(template && template.layoutKey && template.layoutKey !== 'any');
    const width = 600;
    // Layout-specific Canva frames use an edge-to-edge canvas with stable slot geometry.
    // Their transparent holes must line up with these slots; generic overlays decorate the regular strip.
    const pad = isCustomSlotFrame ? 0 : 26;
    const gap = isCustomSlotFrame ? 0 : Number($('photoSpacing').value || 0);
    const header = isCustomSlotFrame ? 0 : 92;
    const footer = isCustomSlotFrame ? 0 : 65;
    const innerWidth = width - pad * 2;
    const loadedCount = Math.min(photos.length, layout.count);
    const activeRows = isCustomSlotFrame ? layout.rows : Math.max(1, Math.ceil(loadedCount / layout.cols));
    const cellWidth = (innerWidth - gap * (layout.cols - 1)) / layout.cols;
    const cellHeight = layout.cellHeight;
    const height = header + pad + activeRows * cellHeight + gap * Math.max(0, activeRows - 1) + footer + pad;
    const canvas = document.createElement('canvas'); canvas.width = width; canvas.height = Math.ceil(height);
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = backgroundColor; ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (!isCustomSlotFrame) {
      ctx.save(); ctx.fillStyle = frameColor; ctx.globalAlpha = .42; ctx.fillRect(0, 0, width, header); ctx.restore();
      const caption = ($('overlayText').value || cfg.eventTitle || 'A LITTLE MEMORY').trim().slice(0, 80).toUpperCase();
      const font = $('overlayFont').value || 'Inter';
      const captionX = Math.max(18, Math.min(width - 18, captionPosition.x * width));
      const captionY = Math.max(20, Math.min(canvas.height - 20, captionPosition.y * canvas.height));
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = frameColor === '#172033' ? '#fff' : '#624656';
      ctx.font = `800 ${captionSize}px "${font}", sans-serif`;
      ctx.shadowColor = 'rgba(20, 10, 20, .22)'; ctx.shadowBlur = 3;
      ctx.translate(captionX, captionY); ctx.rotate(captionRotation * Math.PI / 180);
      ctx.fillText(caption || 'A LITTLE MEMORY', 0, 0, width - 36);
      ctx.restore();
      ctx.font = `500 10px "${font}", sans-serif`; ctx.textAlign = 'center';
      ctx.fillStyle = frameColor === '#172033' ? '#eee' : '#8c7583';
      ctx.fillText((cfg.eventTitle || 'SNAPBLOOM PHOTO BOOTH').toUpperCase(), width / 2, 53, width - 40);
      if (overlayGraphic) { const maxW = 48, maxH = 48, r = Math.min(maxW / overlayGraphic.width, maxH / overlayGraphic.height); ctx.drawImage(overlayGraphic, width - pad - overlayGraphic.width * r, 8, overlayGraphic.width * r, overlayGraphic.height * r); }
    }

    const loaded = await Promise.all(photos.slice(0, layout.count).map(loadImage));
    const exportFilter = `${filterForMode()} ${currentMode === 'glam' && Number($('smoothness').value || 0) > 0 ? `blur(${Number($('smoothness').value) / 100 * .7}px)` : ''}`.trim();
    loaded.forEach((image, i) => {
      const row = Math.floor(i / layout.cols), col = i % layout.cols;
      const x = pad + col * (cellWidth + gap), y = header + pad + row * (cellHeight + gap);
      if (!isCustomSlotFrame) {
        ctx.save(); ctx.shadowColor = glowColor; ctx.shadowBlur = Number($('glowAmount').value || 0); ctx.fillStyle = frameColor; roundedRect(ctx, x - 3, y - 3, cellWidth + 6, cellHeight + 6, 8); ctx.fill(); ctx.restore();
      }
      drawCover(ctx, image, x, y, cellWidth, cellHeight, exportFilter, isCustomSlotFrame ? 0 : 7);
    });

    if (!isCustomSlotFrame) {
      ctx.fillStyle = frameColor === '#172033' ? '#fff' : '#745464';
      const font = $('overlayFont').value || 'Inter';
      ctx.font = `700 11px "${font}", sans-serif`; ctx.textAlign = 'center';
      ctx.fillText(`${cfg.eventDate || new Date().toLocaleDateString()}  ·  ${photos.length} MOMENTS`, width / 2, canvas.height - 24, width - 35);
    }

    if (template?.imageUrl) {
      try {
        const frameImage = await getFrameTemplateImage(template);
        if (frameImage) {
          ctx.save();
          ctx.drawImage(frameImage, 0, 0, canvas.width, canvas.height);
          ctx.restore();
        }
      } catch (error) {
        throw new Error(`Could not load the “${template.name}” frame design. Check storage:link and refresh the page.`);
      }
    }

    if (selectedSticker && selectedSticker !== 'none') {
      const stickerX = Math.max(22, Math.min(canvas.width - 22, stickerPosition.x * canvas.width));
      const stickerY = Math.max(22, Math.min(canvas.height - 22, stickerPosition.y * canvas.height));
      const radius = Math.max(14, stickerSize * .68);
      ctx.save();
      ctx.shadowColor = 'rgba(24, 18, 26, .28)'; ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255,255,255,.92)';
      ctx.beginPath(); ctx.arc(stickerX, stickerY, radius, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0; ctx.font = `${stickerSize}px "Segoe UI Emoji", "Apple Color Emoji", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#392b35';
      ctx.fillText(selectedSticker, stickerX, stickerY + 1); ctx.restore();
    }

    const blob = await canvasToBlob(canvas, 'image/png');
    outputMode = photosFromUpload ? 'upload' : (currentMode === 'glam' ? 'glam' : 'classic');
    setCurrentBlob(blob, 'image/png', 'Photo booth strip');
    $('photoCount').textContent = photos.length > layout.count
      ? `${photos.length} captured · layout uses ${layout.count}`
      : `${photos.length} photo${photos.length === 1 ? '' : 's'} added`;
    renderShotReview();
    return blob;
  }

  function renderFrameTemplatePicker(containerId, searchId, categoryId, countId) {
    const container = $(containerId);
    if (!container) return;
    container.replaceChildren();
    const options = [{ id: 'none', name: 'No template', description: 'Use your own colors and caption.', category: 'Basic', layoutKey: 'any', imageUrl: null, source: 'Basic' }, ...(cfg.frameTemplates || [])];
    const query = ($(searchId)?.value || '').trim().toLocaleLowerCase();
    const category = $(categoryId)?.value || 'all';
    const filtered = options.filter(template => {
      if (String(template.id) === 'none') return true;
      const matchesCategory = category === 'all' || String(template.category || 'Custom') === category;
      const text = `${template.name || ''} ${template.description || ''} ${template.category || ''}`.toLocaleLowerCase();
      return matchesCategory && (!query || text.includes(query));
    });
    const matchingTemplates = filtered.filter(template => String(template.id) !== 'none');
    if (countId && $(countId)) $(countId).textContent = `${matchingTemplates.length} frame design${matchingTemplates.length === 1 ? '' : 's'} · ${category === 'all' ? 'all occasions' : category}`;
    filtered.forEach(template => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'frame-template-option' + (String(template.id) === String(selectedFrameTemplateId) ? ' selected' : '');
      button.dataset.frameTemplateId = String(template.id);
      button.setAttribute('aria-pressed', String(String(template.id) === String(selectedFrameTemplateId)));
      const thumb = document.createElement('span');
      thumb.className = 'frame-template-thumb';
      if (template.imageUrl) {
        const image = document.createElement('img');
        image.src = template.imageUrl;
        image.alt = '';
        image.loading = 'lazy';
        thumb.appendChild(image);
      } else {
        const noFrame = document.createElement('span');
        noFrame.className = 'no-template-icon';
        noFrame.textContent = 'Aa';
        thumb.appendChild(noFrame);
      }
      const title = document.createElement('strong');
      title.textContent = template.name;
      const description = document.createElement('small');
      description.textContent = template.description || (template.layoutKey && template.layoutKey !== 'any' ? `Made for ${layouts[template.layoutKey]?.label || template.layoutKey}` : 'Works with any layout');
      const badge = document.createElement('em');
      badge.textContent = template.layoutKey && template.layoutKey !== 'any' ? (layouts[template.layoutKey]?.label || template.layoutKey) : (template.category || 'Any layout');
      button.append(thumb, title, description, badge);
      container.appendChild(button);
    });
    if (matchingTemplates.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'frame-library-empty';
      empty.textContent = 'No frame designs found. Try another keyword or choose All occasions.';
      container.appendChild(empty);
    }
  }

  function renderAllFrameTemplatePickers() {
    renderFrameTemplatePicker('frameTemplateGrid', 'frameTemplateSearch', 'frameTemplateCategory', 'frameTemplateCount');
    renderFrameTemplatePicker('reviewFrameTemplateGrid', 'reviewFrameTemplateSearch', 'reviewFrameTemplateCategory', 'reviewFrameTemplateCount');
  }

  function syncLayoutPicker() {
    document.querySelectorAll('.preset').forEach(button => button.classList.toggle('selected', button.dataset.layout === selectedLayout));
    document.querySelectorAll('[data-preview-layout]').forEach(button => button.classList.toggle('active', button.dataset.previewLayout === selectedLayout));
  }

  async function applyFrameTemplate(templateId) {
    const template = templateId === 'none' ? null : (cfg.frameTemplates || []).find(item => String(item.id) === String(templateId));
    let alignmentNote = '';
    if (template && template.layoutKey && template.layoutKey !== 'any' && layouts[template.layoutKey]) {
      const required = layouts[template.layoutKey].count;
      selectedLayout = template.layoutKey;
      syncLayoutPicker();
      updateModeUi();
      $('photoCount').textContent = `${getLayout().count} photo layout selected for ${template.name}`;
      const captured = photos.filter(Boolean).length;
      if (captured && captured < required) alignmentNote = ` The frame has ${required} photo spaces and ${captured} shot${captured === 1 ? '' : 's'} are available; the remaining space${required - captured === 1 ? '' : 's'} will stay empty until you retake the session with the matching number of shots.`;
      else if (captured > required) alignmentNote = ` This frame uses ${required} photo spaces, so the final design will use the first ${required} shots. Your remaining shots are still available in the live preview.`;
    }
    selectedFrameTemplateId = template ? String(template.id) : 'none';
    updateFrameTemplateControls();
    syncLiveFrameOverlay();
    syncPreviewDragControls();
    renderAllFrameTemplatePickers();
    syncLayoutPicker();
    syncPreviewDialogControls();
    if (photos.length && !['gif', 'boomerang', 'slowmo'].includes(currentMode)) await renderStrip();
    syncReviewDialog();
    setStatus(template ? `“${template.name}” frame applied. The matching layout is selected and the photo positions are aligned to the template.${alignmentNote}` : 'Frame template removed. Your original photo layout is restored.');
    if ($('reviewFrameHelp')) {
      if (alignmentNote) $('reviewFrameHelp').textContent = alignmentNote.trim();
      else if (template && template.layoutKey && template.layoutKey !== 'any' && layouts[template.layoutKey]) $('reviewFrameHelp').textContent = `This frame is aligned to ${layouts[template.layoutKey].label}. Your photos are placed into the matching slots automatically.`;
      else $('reviewFrameHelp').textContent = 'Choose a frame to apply it. Layout-specific frames automatically switch to the matching grid; general frames work with any layout.';
    }
  }
  function renderShotReview() {
    const panel = $('shotReview');
    const grid = $('shotReviewGrid');
    if (!panel || !grid) return;
    const capturedCount = photos.filter(Boolean).length;
    panel.hidden = false;
    panel.classList.add('is-visible');
    panel.setAttribute('aria-hidden', 'false');
    grid.replaceChildren();
    const photoModes = !['gif', 'boomerang', 'slowmo'].includes(currentMode);
    const total = getShotCount();
    updateShotProgress();
    const previewButton = $('previewCustomizeButton');
    if (previewButton) {
      previewButton.textContent = 'Continue to Customize →';
      previewButton.disabled = takingPhotos;
      previewButton.innerHTML = currentBlob ? 'Continue to Customize <span aria-hidden="true">→</span>' : 'Customize frame &amp; look <span aria-hidden="true">→</span>';
    }

    if (!photoModes) {
      $('shotPreviewStatus').textContent = currentMode === 'slowmo'
        ? 'Your video appears here after you stop recording.'
        : 'Your animation appears here when the GIF finishes rendering.';
      const note = document.createElement('p');
      note.className = 'shot-review-note';
      note.textContent = 'One video or animation is created in this mode.';
      grid.append(note);
      return;
    }

    const isBusy = takingPhotos;
    const next = activeCaptureIndex;
    $('shotPreviewStatus').textContent = isBusy && next >= 0
      ? `Getting shot ${next + 1} of ${total} ready…`
      : capturedCount
        ? `${capturedCount} shot${capturedCount === 1 ? '' : 's'} captured · tap Retake to replace a pose.`
        : 'Each photo will appear here right after it is taken.';

    const indices = [];
    const displayTotal = Math.max(total, photos.length, isBusy && next >= 0 ? next + 1 : 0);
    // Keep every intended pose visible from the start. Uncaptured poses render as
    // empty, numbered placeholders and are replaced in place as photos arrive.
    for (let index = 0; index < displayTotal; index++) indices.push(index);
    const tilt = [-5, 3.5, -2.7, 4.2, -3.8, 2.2, -4.5, 3.1, -1.8];
    indices.forEach((index, visiblePosition) => {
      const hasPhoto = Boolean(photos[index]);
      const isActive = isBusy && next === index;
      const card = document.createElement('article');
      card.className = `shot-card photo-polaroid ${hasPhoto ? 'has-photo' : 'is-empty'}${isActive ? ' is-active-shot' : ''}`;
      card.dataset.shotIndex = String(index);
      card.style.setProperty('--photo-tilt', `${tilt[index % tilt.length]}deg`);
      card.style.setProperty('--photo-layer', String(visiblePosition + 1));
      if (hasPhoto) {
        const image = document.createElement('img');
        image.src = photos[index];
        image.alt = `Captured photo ${index + 1}`;
        image.loading = 'eager';
        image.style.filter = `${filterForMode()} ${currentMode === 'glam' && Number($('smoothness').value || 0) > 0 ? `blur(${Number($('smoothness').value) / 100 * .7}px)` : ''}`.trim();
        card.append(image);
      } else {
        const placeholder = document.createElement('div');
        placeholder.className = 'shot-placeholder-thumb';
        const number = document.createElement('strong'); number.textContent = String(index + 1).padStart(2, '0');
        const label = document.createElement('small'); label.textContent = 'Get ready';
        placeholder.append(number, label);
        card.append(placeholder);
      }

      const meta = document.createElement('div'); meta.className = 'shot-card-meta';
      const title = document.createElement('strong');
      title.textContent = isActive ? `Photo ${index + 1} · Next` : index >= total ? `Photo ${index + 1} · Extra` : `Photo ${index + 1}`;
      meta.append(title);
      if (hasPhoto) {
        const actions = document.createElement('div'); actions.className = 'shot-card-actions';
        const retake = document.createElement('button'); retake.type = 'button'; retake.className = 'tiny-btn'; retake.dataset.action = 'retake'; retake.dataset.index = String(index); retake.textContent = photosFromUpload ? 'Replace' : 'Retake';
        const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'tiny-btn danger'; remove.dataset.action = 'remove'; remove.dataset.index = String(index); remove.textContent = 'Remove';
        retake.disabled = isBusy; remove.disabled = isBusy;
        actions.append(retake, remove); meta.append(actions);
      } else {
        const hint = document.createElement('small'); hint.className = 'shot-card-hint'; hint.textContent = 'Coming next'; meta.append(hint);
      }
      card.append(meta); grid.append(card);
    });
    if (capturedCount > total) {
      const note = document.createElement('p'); note.className = 'shot-review-note';
      note.textContent = `${capturedCount - total} extra shot(s) are outside the current layout. They stay in your photo wall; choose a layout with more spaces to include them in the final design.`;
      grid.append(note);
    }
    const focus = next >= 0 ? next : Math.min(capturedCount - 1, total - 1);
    if (focus >= 0) requestAnimationFrame(() => grid.querySelector(`[data-shot-index="${focus}"]`)?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
  }

  async function retakeShot(index) {
    unlockAudio();
    if (takingPhotos || !Number.isInteger(index) || index < 0 || index >= Math.min(photos.length, getLayout().count)) return;
    if (photosFromUpload) { activeRetakeIndex = index; $('singleShotUpload').value = ''; $('singleShotUpload').click(); return; }
    if (!stream || !video.videoWidth) { tell('Press Start to open the camera before retaking a pose.'); return; }
    takingPhotos = true; $('captureButton').disabled = true; $('captureMode').disabled = true; syncPrimaryStartButton();
    document.querySelectorAll('[data-action]').forEach(button => button.disabled = true);
    try {
      $('stageCaption').textContent = `Retaking pose ${index + 1}`;
      await prepareNextShot(index, Math.max(photos.length, getShotCount()), true);
      await waitSeconds(Number($('countdownTime').value));
      photos[index] = drawCameraFrame().toDataURL('image/png');
      activeCaptureIndex = -1;
      await renderStrip();
      await animateCapturedPhotoToSlot(photos[index], index);
      setStatus(`Pose ${index + 1} replaced. Review the other shots or continue to print.`);
    } catch (error) { tell(`Could not retake this pose: ${error.message}`); }
    finally { takingPhotos = false; activeCaptureIndex = -1; $('captureButton').disabled = false; $('captureMode').disabled = false; $('stageCaption').textContent = 'Your poses are ready ✦'; document.querySelectorAll('[data-action]').forEach(button => button.disabled = false); renderShotReview(); syncPrimaryStartButton(); }
  }

  async function replaceShotFromUpload(file) {
    const index = activeRetakeIndex; activeRetakeIndex = null;
    if (!file || !file.type.startsWith('image/') || index === null || index >= photos.length) return;
    try {
      const data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
      photos[index] = data; await renderStrip(); setStatus(`Pose ${index + 1} replaced from your uploaded image.`);
    } catch (error) { tell(`Could not replace this pose: ${error.message}`); }
  }

  async function retakeSession() {
    unlockAudio();
    if (takingPhotos || recorder) return;
    if (currentMode === 'slowmo') { beginRecording(); return; }
    if (currentMode === 'gif' || currentMode === 'boomerang') { await gifCapture(); return; }
    if (photosFromUpload && !stream) { $('photoUpload').click(); return; }
    if (!stream || !video.videoWidth) { tell('Press Start to open the camera, or choose existing photos in Event & Modes.'); return; }
    await classicCapture();
  }

  function discardSession() {
    if (takingPhotos || recorder) { tell('Finish the current capture before discarding it.'); return; }
    palmManualSessionActive = false; palmManualNextIndex = 0; palmManualTotal = 0;
    photos = []; photosFromUpload = false; outputMode = currentMode; currentBlob = null;
    if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; }
    resultBoard.replaceChildren();
    const empty = document.createElement('div'); empty.className = 'result-empty';
    empty.innerHTML = '<span>✦</span><strong>Your finished strip appears here</strong><small>Capture poses or upload images to begin again.</small>';
    resultBoard.append(empty); const resultSection = $('resultSection'); if (resultSection) { resultSection.classList.remove('has-result'); resultSection.classList.add('is-empty'); } $('photoCount').textContent = '0 photos added'; $('downloadButton').disabled = true; $('printButton').disabled = true; $('saveButton').disabled = true; $('retakeSessionButton').disabled = true; activeCaptureIndex = -1; renderShotReview(); syncReviewDialog(); syncPrimaryStartButton();
    setStatus('Session cleared. You can start again whenever you are ready.');
  }

  function sourceDimensions(source) {
    return { width: source.videoWidth || source.width || 640, height: source.videoHeight || source.height || 480 };
  }
  function drawCameraFrame() {
    const source = aiEnabled && aiCanvas.width > 0 ? aiCanvas : video;
    const dims = sourceDimensions(source);
    const canvas = document.createElement('canvas'); canvas.width = dims.width; canvas.height = dims.height;
    const ctx = canvas.getContext('2d');
    if ($('mirrorCapture').checked) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    // Store a clean source frame; the final filter is applied once during strip rendering.
    ctx.filter = 'none';
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas;
  }
  function triggerCameraFlash() {
    const stage = $('cameraStage');
    if (!stage) return;
    stage.classList.remove('is-photo-flashing');
    // Force a style boundary so every shot restarts the flash animation.
    void stage.offsetWidth;
    stage.classList.add('is-photo-flashing');
    window.setTimeout(() => stage.classList.remove('is-photo-flashing'), 430);
  }

  async function animateCapturedPhotoToSlot(photoData, index) {
    triggerCameraFlash();
    if (!photoData || window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;

    const grid = $('shotReviewGrid');
    const card = grid?.querySelector(`[data-shot-index="${index}"]`);
    const target = card?.querySelector('img') || card?.querySelector('.shot-placeholder-thumb') || card;
    if (!video || !target || typeof HTMLElement === 'undefined') return;

    // Wait until the newly rendered filmstrip thumbnail and any auto-scroll have settled.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    const from = video.getBoundingClientRect();
    const to = target.getBoundingClientRect();
    if (from.width < 8 || from.height < 8 || to.width < 4 || to.height < 4) return;

    const flyer = document.createElement('img');
    flyer.className = 'photo-flight-clone';
    flyer.src = photoData;
    flyer.alt = '';
    flyer.setAttribute('aria-hidden', 'true');
    flyer.style.left = `${from.left}px`;
    flyer.style.top = `${from.top}px`;
    flyer.style.width = `${from.width}px`;
    flyer.style.height = `${from.height}px`;
    flyer.style.filter = `${filterForMode()} ${currentMode === 'glam' && Number($('smoothness')?.value || 0) > 0 ? `blur(${Number($('smoothness').value) / 100 * .7}px)` : ''}`.trim();
    document.body.appendChild(flyer);

    const deltaX = (to.left + to.width / 2) - (from.left + from.width / 2);
    const deltaY = (to.top + to.height / 2) - (from.top + from.height / 2);
    const scaleX = Math.max(.02, to.width / from.width);
    const scaleY = Math.max(.02, to.height / from.height);

    if (typeof flyer.animate !== 'function') {
      flyer.remove();
      return;
    }

    try {
      const animation = flyer.animate([
        { transform: 'translate3d(0, 0, 0) scale(1, 1)', opacity: 1, borderRadius: '22px' },
        { transform: `translate3d(${deltaX}px, ${deltaY}px, 0) scale(${scaleX}, ${scaleY})`, opacity: .98, borderRadius: '7px' }
      ], {
        duration: 570,
        easing: 'cubic-bezier(.22, .78, .24, 1)',
        fill: 'forwards'
      });
      await animation.finished;
    } catch (_) {
      // A cancelled animation must never interrupt the photo session.
    } finally {
      flyer.remove();
    }

    const refreshedCard = grid?.querySelector(`[data-shot-index="${index}"]`);
    const image = refreshedCard?.querySelector('img');
    if (image) {
      image.classList.remove('photo-arrived');
      void image.offsetWidth;
      image.classList.add('photo-arrived');
      window.setTimeout(() => image.classList.remove('photo-arrived'), 460);
    }
  }
  function animateCountdownNumber(isFinal = false) {
    const number = $('countdownNumber');
    if (!number) return;

    number.classList.remove('countdown-tick', 'countdown-final-tick');
    // Reflow restarts the short number animation for every tick.
    void number.offsetWidth;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;

    number.classList.add('countdown-tick');
    if (isFinal) number.classList.add('countdown-final-tick');
    window.setTimeout(() => {
      number.classList.remove('countdown-tick', 'countdown-final-tick');
    }, 760);
  }

  async function prepareNextShot(index, total, isRetake = false) {
    // Preparation and numeric countdown are separate phases. The preparation prompt
    // disappears completely before the actual 3/5/10-second countdown begins.
    activeCaptureIndex = index;
    renderShotReview();
    const countdown = $('countdown');
    countdown.classList.add('prepare-mode');
    countdown.style.display = 'grid';
    $('countdownEyebrow').textContent = isRetake ? 'GET READY TO RETAKE' : 'GET READY';
    $('countdownNumber').textContent = `${index + 1} of ${total}`;
    animateCountdownNumber(false);
    $('countdownMessage').textContent = isRetake
      ? `We will retake photo ${index + 1}. Adjust your pose now.`
      : `Prepare for photo ${index + 1}. Adjust your pose and smile.`;
    $('stageCaption').textContent = isRetake ? `Get ready to retake photo ${index + 1}` : `Get ready · photo ${index + 1} of ${total}`;
    setStatus(isRetake ? `Get ready to retake photo ${index + 1}. The countdown starts after this message.` : `Get ready for photo ${index + 1} of ${total}. The countdown starts after this message.`);
    playTone(540, 0.12, 'sine', 0.10);
    const delay = Number($('prepareDelay')?.value ?? 2);
    if (delay > 0) await sleep(delay * 1000);
    else await sleep(650);
    countdown.style.display = 'none';
    countdown.classList.remove('prepare-mode');
    $('stageCaption').textContent = `Countdown starting · photo ${index + 1}`;
    // Give the live camera a clear frame between the preparation prompt and the numbers.
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await sleep(180);
  }
  async function waitSeconds(seconds) {
    const countdown = $('countdown');
    countdown.style.display = 'grid';
    countdown.classList.remove('prepare-mode');
    $('countdownEyebrow').textContent = 'PHOTO COUNTDOWN';
    $('countdownMessage').textContent = `Photo ${Math.max(1, activeCaptureIndex + 1)} · look at the camera`;
    for (let n = seconds; n > 0; n--) {
      $('countdownNumber').textContent = String(n);
      animateCountdownNumber(n === 1);
      $('countdownMessage').textContent = n === 1 ? 'Smile — photo coming next!' : 'Get into position and smile!';
      playTone(n === 1 ? 1120 : 820, 0.095, n === 1 ? 'triangle' : 'sine');
      await sleep(1000);
    }
    // Remove every countdown element first. Only then do we trigger the shutter/capture.
    countdown.style.display = 'none';
    countdown.classList.remove('prepare-mode');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    playTone(1320, 0.11, 'triangle', 0.19);
    await sleep(90);
  }

  function syncPreviewDialogControls() {
    if (!$('reviewGlow')) return;
    document.querySelectorAll('[data-preview-layout]').forEach(button => button.classList.toggle('active', button.dataset.previewLayout === selectedLayout));
    document.querySelectorAll('[data-preview-filter]').forEach(button => button.classList.toggle('active', button.dataset.previewFilter === selectedFilter));
    document.querySelectorAll('[data-preview-frame]').forEach(button => button.classList.toggle('active', button.dataset.previewFrame === frameColor));
    document.querySelectorAll('[data-preview-bg]').forEach(button => button.classList.toggle('active', button.dataset.previewBg === backgroundColor));
    document.querySelectorAll('[data-preview-sticker]').forEach(button => button.classList.toggle('active', button.dataset.previewSticker === selectedSticker));
    $('reviewGlow').value = $('glowAmount').value;
    $('reviewGlowValue').textContent = `${$('glowAmount').value} / 40`;
    $('reviewCaption').value = $('overlayText').value;
    if ($('reviewBrightness')) $('reviewBrightness').value = String(brightness);
    if ($('reviewContrast')) $('reviewContrast').value = String(contrast);
    if ($('captionSize')) $('captionSize').value = String(captionSize);
    if ($('captionRotation')) $('captionRotation').value = String(captionRotation);
    if ($('stickerSize')) $('stickerSize').value = String(stickerSize);
    syncEditorRangeLabels();
    updateFrameTemplateControls();
    renderAllFrameTemplatePickers();
  }

  function setReviewCustomizeTab(tabName) {
    const valid = ['layout', 'frames', 'look', 'details'];
    const selected = valid.includes(tabName) ? tabName : 'layout';
    document.querySelectorAll('[data-review-tab]').forEach(button => {
      const active = button.dataset.reviewTab === selected;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
    });
    document.querySelectorAll('[data-review-pane]').forEach(pane => {
      const active = pane.dataset.reviewPane === selected;
      pane.hidden = !active;
      pane.classList.toggle('active', active);
    });
  }

  function queueReviewPrintPreview() {
    if (reviewPrintRefreshTimer) clearTimeout(reviewPrintRefreshTimer);
    reviewPrintRefreshScheduled = true;
    // Debounce rapid slider input so high-resolution A4 canvases don't rerender every pointer frame.
    reviewPrintRefreshTimer = setTimeout(() => {
      reviewPrintRefreshTimer = null;
      reviewPrintRefreshScheduled = false;
      if (reviewPreviewMode === 'print' && currentBlob && currentMime.startsWith('image/')) {
        renderPrintPreview();
      }
    }, 110);
  }

  function playActualPrintIntro() {
    const stage = $('reviewPreviewStage');
    const sheet = $('reviewActualPrintImage');
    if (!stage || !sheet || sheet.hidden || reviewPreviewMode !== 'print') return;

    stage.classList.remove('print-intro-active');
    sheet.classList.remove('print-sheet-intro');
    if (printIntroCleanupTimer) clearTimeout(printIntroCleanupTimer);

    // Respect reduced-motion preferences while still showing the final exact print preview.
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    // Restart the short paper-emergence animation only when entering Actual print.
    void sheet.offsetWidth;
    stage.classList.add('print-intro-active');
    sheet.classList.add('print-sheet-intro');
    printIntroCleanupTimer = window.setTimeout(() => {
      stage.classList.remove('print-intro-active');
      sheet.classList.remove('print-sheet-intro');
      printIntroCleanupTimer = null;
    }, 1250);
  }

  function syncReviewPreviewModeUi() {
    const image = $('reviewDialogImage');
    const printImage = $('reviewActualPrintImage');
    const videoPreview = $('reviewDialogVideo');
    const empty = $('reviewDialogEmpty');
    const dragLayer = $('previewDragLayer');
    const designButton = $('reviewDesignViewButton');
    const printButton = $('reviewPrintViewButton');
    const hasMedia = Boolean(currentBlob && currentObjectUrl);
    const isImage = hasMedia && currentMime.startsWith('image/');
    const isVideo = hasMedia && currentMime.startsWith('video/');

    if (!isImage && reviewPreviewMode === 'print') reviewPreviewMode = 'design';
    const showPrint = isImage && reviewPreviewMode === 'print';
    if (image) image.hidden = !hasMedia || isVideo || showPrint;
    if (printImage) printImage.hidden = !showPrint;
    if (videoPreview) videoPreview.hidden = !isVideo;
    if (empty) empty.hidden = hasMedia;
    if (dragLayer && showPrint) dragLayer.hidden = true;
    if (designButton) {
      designButton.classList.toggle('active', !showPrint);
      designButton.setAttribute('aria-pressed', String(!showPrint));
    }
    if (printButton) {
      printButton.classList.toggle('active', showPrint);
      printButton.setAttribute('aria-pressed', String(showPrint));
      printButton.disabled = !isImage;
    }
    const spec = currentPrintSpec();
    const formatLabel = $('reviewPrintFormatLabel');
    if (formatLabel) formatLabel.textContent = spec.label;
    const status = $('reviewDialogStatus');
    if (status) {
      status.textContent = showPrint
        ? `${spec.label}. This exact sheet is used by Print now and Download print sheet. Adjust paper, margin, and cut guides in Print setup.`
        : reviewDefaultStatus;
    }
    if (showPrint) queueReviewPrintPreview();
  }

  function setReviewPreviewMode(mode) {
    const nextMode = mode === 'print' && currentBlob && currentMime.startsWith('image/') ? 'print' : 'design';
    if (nextMode === 'print' && reviewPreviewMode !== 'print') printIntroPending = true;
    reviewPreviewMode = nextMode;
    syncReviewPreviewModeUi();
    if (reviewPreviewMode === 'design') syncPreviewDragControls();
    syncReviewPreviewModeUi();
  }

  function syncReviewDialog() {
    const image = $('reviewDialogImage');
    const videoPreview = $('reviewDialogVideo');
    const empty = $('reviewDialogEmpty');
    if (!image || !videoPreview || !empty) return;
    const hasMedia = Boolean(currentBlob && currentObjectUrl);
    const isVideo = hasMedia && currentMime.startsWith('video/');
    image.hidden = !hasMedia || isVideo;
    videoPreview.hidden = !isVideo;
    empty.hidden = hasMedia;
    if (hasMedia && isVideo) {
      if (videoPreview.src !== currentObjectUrl) { videoPreview.src = currentObjectUrl; videoPreview.load(); }
    } else if (hasMedia && image.src !== currentObjectUrl) {
      image.onload = () => { syncPreviewDragControls(); resizePreviewDragLayer(); };
      image.src = currentObjectUrl;
    }
    const quickEditor = $('reviewQuickEditor');
    const editableMode = !['gif', 'boomerang', 'slowmo'].includes(currentMode);
    const hasEditableStrip = Boolean(editableMode && (!hasMedia || (photos.length && currentMime.startsWith('image/'))));
    if (quickEditor) quickEditor.hidden = !hasEditableStrip;
    const status = $('reviewDialogStatus');
    if (status) {
      status.textContent = !hasMedia && editableMode
        ? 'Choose your frame, layout, colors, and look before you take photos. Close this panel to return to the camera.'
        : hasEditableStrip
          ? `${photos.length} photo${photos.length === 1 ? '' : 's'} ready. Your changes update the preview automatically.`
        : isVideo
          ? 'Preview your video, then download or save it to share. Photo layout controls are for photo strips.'
          : hasMedia
            ? 'Your media is ready. Download or save it to share.'
            : 'Take your photos to begin.';
      reviewDefaultStatus = status.textContent;
    }
    const previewButton = $('previewCustomizeButton');
    if (previewButton) {
      previewButton.disabled = takingPhotos;
      previewButton.innerHTML = hasMedia ? 'Continue to Customize <span aria-hidden="true">→</span>' : 'Customize frame &amp; look <span aria-hidden="true">→</span>';
    }
    ['reviewDownloadButton','reviewSaveButton'].forEach(id => { if ($(id)) $(id).disabled = !hasMedia || saving; });
    if ($('reviewPrintButton')) $('reviewPrintButton').disabled = !hasMedia || !currentMime.startsWith('image/');
    if ($('reviewRetakeButton')) $('reviewRetakeButton').disabled = takingPhotos || (!stream && !photosFromUpload);
    syncPreviewDialogControls();
    syncEditorRangeLabels();
    syncPreviewDragControls();
    if (image && !image.hidden) {
      image.onload = () => { syncPreviewDragControls(); resizePreviewDragLayer(); };
      requestAnimationFrame(() => requestAnimationFrame(() => { syncPreviewDragControls(); resizePreviewDragLayer(); }));
    }
    syncReviewPreviewModeUi();
    syncPreviewDragControls();
    syncReviewPreviewModeUi();
  }

  function openPreviewDialog() {
    reviewPreviewMode = currentBlob && currentMime.startsWith('image/') ? 'print' : 'design';
    printIntroPending = reviewPreviewMode === 'print';
    setReviewCustomizeTab(currentBlob ? 'layout' : 'frames');
    syncReviewDialog();
    const dialog = $('previewDialog');
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else { $('resultBoard').scrollIntoView({ behavior: 'smooth', block: 'start' }); }
  }
  async function classicCapture(options = {}) {
    const guestSession = isGuestPreviewActive();
    if (!stream) { tell('Press Start to open the camera, or choose existing photos in Event & Modes.'); return; }
    try { await waitForVideoReady(8000); }
    catch (error) { tell(error.message || 'The camera is not ready. Press Start to reconnect it.'); return; }
    if (takingPhotos) return;
    if ($('guestDownloadFallback')) $('guestDownloadFallback').hidden = true;
    palmManualSessionActive = false; palmManualNextIndex = 0; palmManualTotal = 0;
    photosFromUpload = false; photos = []; clearPreviousCaptureOutput();
    takingPhotos = true; $('captureButton').disabled = true; $('captureMode').disabled = true; document.querySelectorAll('.preset').forEach(button => button.disabled = true); activeCaptureIndex = -1; syncPrimaryStartButton(); renderShotReview(); setStatus('Capture session started. Follow the prepare prompt and audible countdown.');
    try {
      const layout = getLayout();
      for (let i = 0; i < layout.count; i++) {
        activeCaptureIndex = i;
        $('stageCaption').textContent = `Pose ${i + 1} of ${layout.count}`;
        await prepareNextShot(i, layout.count, false);
        await waitSeconds(Number($('countdownTime').value));
        await waitForVideoReady(5000);
        photos[i] = drawCameraFrame().toDataURL('image/png');
        activeCaptureIndex = -1;
        $('photoCount').textContent = `${photos.length} / ${layout.count} photos captured`;
        renderShotReview();
        await animateCapturedPhotoToSlot(photos[i], i);
      }
      activeCaptureIndex = -1;
      await renderStrip(); renderShotReview();
      if (guestSession) {
        setGuestInstruction('All photos captured. Saving your strip and preparing a QR code…', 'capturing');
        setStatus('Photos captured. Saving the finished strip privately and preparing the share QR code.');
        try {
          await saveCapture({ autoGuest: true });
          if ($('guestDownloadFallback')) $('guestDownloadFallback').hidden = true;
          handsFreeSessionCompleted = true;
          handsFreeAwaitingClear = false;
          guestQrResetPrepared = false;
          setGuestInstruction('Your photos are ready. Scan the QR code with your phone to download them.', 'ready');
        } catch (saveError) {
          handsFreeSessionCompleted = true;
          handsFreeAwaitingClear = true;
          if ($('guestDownloadFallback')) $('guestDownloadFallback').hidden = false;
          setGuestInstruction('Your photos are ready, but could not be uploaded. Download them here or check the connection before the next session.', 'error');
        }
      } else {
        setStatus('All poses captured. Your shot preview is open in the top-right corner. Review your photos, then continue to customize, print, download, or share.');
      }
    } catch (error) {
      activeCaptureIndex = -1; renderShotReview(); tell(`Could not render the photo strip: ${error.message}`);
      if (guestSession) {
        handsFreeSessionCompleted = true;
        handsFreeAwaitingClear = true;
        setGuestInstruction('The photo session could not finish. Tap Take photos now to try again.', 'ready');
      }
    }
    finally { takingPhotos = false; activeCaptureIndex = -1; $('captureButton').disabled = false; $('captureMode').disabled = false; document.querySelectorAll('.preset').forEach(button => button.disabled = false); $('stageCaption').textContent = 'Your poses are ready ✦'; renderShotReview(); syncPrimaryStartButton(); }
  }
  async function gifCapture() {
    if (!stream || !video.videoWidth) { tell('Press Start to open the camera before creating an animation.'); return; }
    if (typeof window.GIF !== 'function') { tell('GIF encoder did not load. Check your internet connection or use Classic mode.'); return; }
    if (takingPhotos) return;
    photos = []; photosFromUpload = false; clearPreviousCaptureOutput();
    takingPhotos = true; $('captureButton').disabled = true; $('captureMode').disabled = true; syncPrimaryStartButton(); renderShotReview();
    try {
      const frames = []; const started = Date.now();
      while (Date.now() - started < 2600) {
        const frame = drawCameraFrame();
        const small = document.createElement('canvas'); small.width = 480; small.height = Math.round(480 * frame.height / frame.width);
        const frameCtx = small.getContext('2d'); frameCtx.filter = `${filterForMode()} ${currentMode === 'glam' && Number($('smoothness').value || 0) > 0 ? `blur(${Number($('smoothness').value) / 100 * .7}px)` : ''}`.trim(); frameCtx.drawImage(frame, 0, 0, small.width, small.height); frameCtx.filter = 'none';
        if (selectedSticker && selectedSticker !== 'none') { frameCtx.fillStyle = 'rgba(255,255,255,.86)'; frameCtx.beginPath(); frameCtx.arc(small.width - 27, 27, 22, 0, Math.PI * 2); frameCtx.fill(); frameCtx.font = '27px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; frameCtx.textAlign = 'center'; frameCtx.textBaseline = 'middle'; frameCtx.fillStyle = '#362832'; frameCtx.fillText(selectedSticker, small.width - 27, 27); }
        frames.push(small); $('stageCaption').textContent = `Recording motion… ${frames.length} frames`;
        await new Promise(r => setTimeout(r, 115));
      }
      const sequence = currentMode === 'boomerang' ? frames.concat(frames.slice(1, -1).reverse()) : frames;
      // gif.js expects a same-origin worker URL. Fetch the CDN worker, then expose it through a Blob URL.
      const workerResponse = await fetch('https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js', { mode: 'cors' });
      if (!workerResponse.ok) throw new Error('GIF worker could not be downloaded. Check the internet connection.');
      if (gifWorkerUrl) URL.revokeObjectURL(gifWorkerUrl);
      gifWorkerUrl = URL.createObjectURL(new Blob([await workerResponse.text()], { type: 'text/javascript' }));
      const gif = new GIF({ workers: 2, quality: 10, width: sequence[0].width, height: sequence[0].height, workerScript: gifWorkerUrl });
      sequence.forEach(frame => gif.addFrame(frame, { delay: 100, copy: true }));
      setStatus('Rendering looping animation… this can take a few moments.');
      const blob = await new Promise((resolve, reject) => { gif.on('finished', resolve); gif.on('abort', () => reject(new Error('GIF rendering was cancelled.'))); gif.render(); });
      outputMode = currentMode; setCurrentBlob(blob, 'image/gif', currentMode === 'boomerang' ? 'Boomerang GIF' : 'Animated GIF');
      setStatus(currentMode === 'boomerang' ? 'Boomerang ready. It loops forward and backward.' : 'Animated GIF ready to download or save to the event gallery.');
    } catch (error) { tell(`Could not render the animation: ${error.message}`); }
    finally { takingPhotos = false; $('captureButton').disabled = false; $('captureMode').disabled = false; updateModeUi(); $('stageCaption').textContent = 'Animation ready ✦'; renderShotReview(); syncPrimaryStartButton(); }
  }
  function mediaRecorderType() {
    const candidates = ['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
    return candidates.find(t => window.MediaRecorder && MediaRecorder.isTypeSupported(t)) || '';
  }
  function beginRecording() {
    if (!stream || !video.videoWidth) { tell('Press Start to open the camera before recording video.'); return; }
    if (!window.MediaRecorder) { tell('This browser does not support MediaRecorder video capture. Try a recent Chrome or Edge browser.'); return; }
    if (!HTMLCanvasElement.prototype.captureStream) { tell('Canvas video capture is unavailable in this browser.'); return; }
    try {
      recorderChunks = []; photos = []; photosFromUpload = false; clearPreviousCaptureOutput(); $('captureMode').disabled = true; renderShotReview();
      const sourceWidth = video.videoWidth || 1280;
      const sourceHeight = video.videoHeight || 720;
      const width = Math.min(1280, sourceWidth);
      const height = Math.round(width * sourceHeight / sourceWidth);
      recordingCanvas = document.createElement('canvas'); recordingCanvas.width = width; recordingCanvas.height = height;
      const context = recordingCanvas.getContext('2d');
      recordingStream = recordingCanvas.captureStream(30);
      const mime = mediaRecorderType();
      recorder = mime ? new MediaRecorder(recordingStream, { mimeType: mime }) : new MediaRecorder(recordingStream);
      recorder.ondataavailable = e => { if (e.data && e.data.size) recorderChunks.push(e.data); };
      recorder.onerror = e => tell(`Video recording error: ${e.error?.message || 'unknown error'}`);
      const paintRecordingFrame = () => {
        if (!recorder || recorder.state !== 'recording') return;
        const source = aiEnabled && aiCanvas.width > 0 ? aiCanvas : video;
        context.save(); context.clearRect(0, 0, width, height);
        if ($('mirrorCapture').checked) { context.translate(width, 0); context.scale(-1, 1); }
        context.filter = `${filterForMode()} ${currentMode === 'glam' && Number($('smoothness').value || 0) > 0 ? `blur(${Number($('smoothness').value) / 100 * .7}px)` : ''}`.trim();
        try { context.drawImage(source, 0, 0, width, height); } catch (_) {}
        context.restore();
        if (selectedSticker && selectedSticker !== 'none') { context.save(); context.fillStyle = 'rgba(255,255,255,.86)'; context.beginPath(); context.arc(width - 30, 30, 24, 0, Math.PI * 2); context.fill(); context.font = '30px "Segoe UI Emoji", "Apple Color Emoji", sans-serif'; context.textAlign = 'center'; context.textBaseline = 'middle'; context.fillStyle = '#362832'; context.fillText(selectedSticker, width - 30, 30); context.restore(); }
        recordingFrameId = requestAnimationFrame(paintRecordingFrame);
      };
      recorder.onstop = async () => {
        finishingRecording = true; syncPrimaryStartButton();
        if (recordingFrameId !== null) cancelAnimationFrame(recordingFrameId);
        recordingFrameId = null;
        const original = new Blob(recorderChunks, { type: recorder.mimeType || 'video/webm' });
        if (recordingStream) recordingStream.getTracks().forEach(track => track.stop());
        recordingStream = null; recordingCanvas = null;
        $('recordButton').hidden = false; $('stopRecordButton').hidden = true; recorder = null; $('captureMode').disabled = false;
        setStatus('Processing slow-motion playback…');
        try {
          const slowed = await slowDownVideo(original);
          outputMode = 'slowmo'; setCurrentBlob(slowed, slowed.type || 'video/webm', 'Slow motion video');
          setStatus('Slow-motion clip is ready with your selected camera look. Playback is slowed to half speed; actual sensor frame rate depends on your camera hardware.');
        } catch (error) { setCurrentBlob(original, original.type || 'video/webm', 'Recorded video'); setStatus(`Could not re-render a slow-motion file; saved the original recording instead. ${error.message}`, true); }
        finishingRecording = false; updateModeUi(); syncPrimaryStartButton();
      };
      recorder.start(250); paintRecordingFrame(); $('recordButton').hidden = true; $('stopRecordButton').hidden = false;
      $('stageCaption').textContent = 'Recording… move and have fun!'; setStatus('Recording filtered video. Press Stop recording on the Start button when you are done.');
      syncPrimaryStartButton();
    } catch (error) {
      if (recordingStream) recordingStream.getTracks().forEach(track => track.stop());
      recordingStream = null; recordingCanvas = null; recorder = null; $('captureMode').disabled = false;
      finishingRecording = false; tell(`Could not start recording: ${error.message}`); updateModeUi(); syncPrimaryStartButton();
    }
  }
  async function slowDownVideo(blob) {
    const url = URL.createObjectURL(blob);
    const sourceVideo = document.createElement('video'); sourceVideo.src = url; sourceVideo.muted = true; sourceVideo.playsInline = true; sourceVideo.preload = 'auto';
    await new Promise((resolve, reject) => { sourceVideo.onloadedmetadata = resolve; sourceVideo.onerror = () => reject(new Error('Recorded video could not be reopened.')); });
    if (!sourceVideo.videoWidth || !HTMLCanvasElement.prototype.captureStream) { URL.revokeObjectURL(url); return blob; }
    const canvas = document.createElement('canvas'); canvas.width = Math.min(1280, sourceVideo.videoWidth); canvas.height = Math.round(canvas.width * sourceVideo.videoHeight / sourceVideo.videoWidth);
    const ctx = canvas.getContext('2d'); const outStream = canvas.captureStream(30); const mime = mediaRecorderType();
    const outRecorder = mime ? new MediaRecorder(outStream, { mimeType: mime }) : new MediaRecorder(outStream);
    const chunks = [];
    const finalBlob = new Promise((resolve, reject) => { outRecorder.ondataavailable = e => e.data?.size && chunks.push(e.data); outRecorder.onerror = () => reject(new Error('Slow-motion recorder stopped unexpectedly.')); outRecorder.onstop = () => resolve(new Blob(chunks, { type: outRecorder.mimeType || 'video/webm' })); });
    let active = true;
    const paint = () => { if (!active) return; try { ctx.drawImage(sourceVideo, 0, 0, canvas.width, canvas.height); } catch (_) {} requestAnimationFrame(paint); };
    outRecorder.start(250); paint(); sourceVideo.playbackRate = .5;
    sourceVideo.onended = () => { active = false; setTimeout(() => { if (outRecorder.state !== 'inactive') outRecorder.stop(); outStream.getTracks().forEach(t => t.stop()); }, 200); };
    await sourceVideo.play();
    const output = await Promise.race([finalBlob, new Promise((_, reject) => setTimeout(() => reject(new Error('Slow-motion rendering timed out.')), Math.max(45000, sourceVideo.duration * 6000)))]);
    URL.revokeObjectURL(url); return output;
  }
  async function handleUpload(fileList) {
    const files = [...fileList].filter(file => file.type.startsWith('image/')).slice(0, getLayout().count);
    if (!files.length) { tell('Select one or more image files.'); return; }
    photos = await Promise.all(files.map(file => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); })));
    photosFromUpload = true;
    const restoreMode = currentMode; currentMode = 'upload'; await renderStrip(); currentMode = restoreMode; outputMode = 'upload'; updateModeUi(); if (restoreMode === 'glam') await renderStrip(); renderShotReview(); syncReviewDialog(); setStatus(`${photos.length} photo(s) added. The shot preview is open in the top-right corner. Continue to customize before printing or sharing.`); renderShotReview(); syncPrimaryStartButton();
  }
  async function enableAiBackground() {
    if (aiEnabled) { aiEnabled = false; $('cameraStage').classList.remove('ai-active'); $('toggleAI').textContent = 'Enable AI background'; $('aiStatus').textContent = 'AI background is off.'; return; }
    if (!stream) { tell('Press Start to open the camera before enabling AI background.'); return; }
    if (typeof window.SelfieSegmentation !== 'function') { $('aiStatus').textContent = 'AI segmentation model did not load. Check your internet connection.'; tell('AI background requires the MediaPipe model from a CDN.'); return; }
    try {
      $('aiStatus').textContent = 'Loading AI segmentation model…';
      selfie = new SelfieSegmentation({ locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/selfie_segmentation/${file}` });
      selfie.setOptions({ modelSelection: 1, selfieMode: false });
      selfie.onResults(results => {
        const w = results.image.width || video.videoWidth, h = results.image.height || video.videoHeight;
        if (!w || !h) return; if (aiCanvas.width !== w || aiCanvas.height !== h) { aiCanvas.width = w; aiCanvas.height = h; }
        aiContext.save(); aiContext.clearRect(0, 0, w, h); aiContext.drawImage(results.segmentationMask, 0, 0, w, h); aiContext.globalCompositeOperation = 'source-in'; aiContext.drawImage(results.image, 0, 0, w, h); aiContext.globalCompositeOperation = 'destination-over';
        if (aiBackgroundImage) {
          const ratio = Math.max(w / aiBackgroundImage.width, h / aiBackgroundImage.height);
          const sw = w / ratio, sh = h / ratio;
          aiContext.drawImage(aiBackgroundImage, (aiBackgroundImage.width - sw) / 2, (aiBackgroundImage.height - sh) / 2, sw, sh, 0, 0, w, h);
        } else { aiContext.fillStyle = $('aiBackground').value || '#eac7f7'; aiContext.fillRect(0, 0, w, h); }
        aiContext.restore();
      });
      await selfie.initialize(); aiEnabled = true; $('cameraStage').classList.add('ai-active'); $('toggleAI').textContent = 'Disable AI background'; $('aiStatus').textContent = 'AI cutout active. Change the background color with the picker.';
      if (!aiLooping) runAiLoop();
    } catch (error) { aiEnabled = false; $('aiStatus').textContent = 'Could not initialize AI segmentation.'; tell(`AI background error: ${error.message}`); }
  }
  async function runAiLoop() {
    aiLooping = true;
    while (aiEnabled && stream) {
      if (selfie && video.readyState >= 2) { try { await selfie.send({ image: video }); } catch (_) {} }
      await new Promise(r => setTimeout(r, 50));
    }
    aiLooping = false;
  }
  async function saveCapture(options = {}) {
    if (!currentBlob) {
      tell('Capture photos or create an animation/video before saving.');
      throw new Error('There is no finished photo or video to save.');
    }
    if (saving) return null;
    saving = true;
    $('saveButton').disabled = true;
    setStatus('Uploading your selected media to private server storage…');
    const extension = currentMime.includes('gif') ? 'gif' : currentMime.startsWith('video/') ? 'webm' : 'png';
    const form = new FormData();
    form.append('media', new File([currentBlob], `snapbloom-${Date.now()}.${extension}`, { type: currentMime }));
    if (cfg.eventId) form.append('event_id', String(cfg.eventId));
    const mode = outputMode || currentMode;
    form.append('mode', ['classic','gif','boomerang','glam','slowmo','upload'].includes(mode) ? mode : 'classic');
    form.append('metadata', JSON.stringify({ layout: selectedLayout, filter: selectedFilter, brightness, contrast, glow: Number($('glowAmount').value), glowColor, frameColor, backgroundColor, caption: $('overlayText').value || '', captionPosition, captionSize, captionRotation, sticker: selectedSticker, stickerPosition, stickerSize, frameTemplateId: selectedFrameTemplateId, frameTemplateName: getSelectedFrameTemplate()?.name || '', exportedMime: currentMime, captureFlow: options.autoGuest ? 'hands-free-guest' : 'manual' }));
    form.append('include_in_gallery', $('includeInGallery')?.checked ? '1' : '0');
    try {
      const response = await fetch(cfg.captureUrl, { method: 'POST', headers: { 'X-CSRF-TOKEN': cfg.csrf, 'Accept': 'application/json' }, body: form });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.message || Object.values(data.errors || {}).flat().join(' ') || 'Upload failed.');
      setStatus(data.gallery_shared
        ? 'Capture saved and added to the host gallery. Your share link and QR code are ready.'
        : 'Capture saved privately. Your share link and QR code are ready.');
      showQr(data.share_url);
      return data;
    } catch (error) {
      tell(error.message || 'Could not save this capture.');
      throw error;
    } finally {
      saving = false;
      $('saveButton').disabled = !currentBlob;
    }
  }
  function showQr(url) {
    const dialog = $('qrDialog'); $('savedShareLink').href = url; $('savedShareLink').textContent = url; $('savedQr').replaceChildren();
    if (window.QRCode) new QRCode($('savedQr'), { text: url, width: 208, height: 208, colorDark: '#29242a', colorLight: '#ffffff', correctLevel: QRCode.CorrectLevel.M });
    else $('savedQr').textContent = 'QR library unavailable. Open the share link below.';
    if (guestQrTimeout) window.clearTimeout(guestQrTimeout);
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      // Leave the QR visible long enough for guests to scan it, then reset without organizer help.
      if (isGuestPreviewActive()) {
        guestQrTimeout = window.setTimeout(() => {
          guestQrTimeout = null;
          if (dialog.open) dialog.close();
        }, 45000);
      }
    } else window.open(url, '_blank', 'noopener');
  }
  function downloadCurrent() {
    if (!currentBlob || !currentObjectUrl) { tell('Create a photo output first.'); return; }
    const ext = currentMime.includes('gif') ? 'gif' : currentMime.startsWith('video/') ? 'webm' : 'png';
    const a = document.createElement('a'); a.href = currentObjectUrl; a.download = `snapbloom-${Date.now()}.${ext}`; document.body.appendChild(a); a.click(); a.remove();
  }
  function drawContained(ctx, image, x, y, w, h) {
    const scale = Math.min(w / image.width, h / image.height);
    const dw = image.width * scale, dh = image.height * scale;
    ctx.drawImage(image, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
  }

  function currentPrintSpec() {
    const format = $('printFormat').value;
    const specs = {
      '4x6-dual': { width: 1200, height: 1800, cssWidth: '4in', cssHeight: '6in', label: '4 × 6 in · Two duplicate strips', copies: 2 },
      '2x6-single': { width: 600, height: 1800, cssWidth: '2in', cssHeight: '6in', label: '2 × 6 in · One strip', copies: 1 },
      '4x6-single': { width: 1200, height: 1800, cssWidth: '4in', cssHeight: '6in', label: '4 × 6 in · One full design', copies: 1 },
      'a4-four': { width: 2480, height: 3508, cssWidth: '210mm', cssHeight: '297mm', label: 'A4 · Four cut-out copies', copies: 4 }
    };
    return { format, ...(specs[format] || specs['4x6-dual']) };
  }

  async function renderPrintPreview() {
    if (printRenderBusy) { printPreviewRefreshQueued = true; return; }
    if (!currentBlob || !currentMime.startsWith('image/') || !currentObjectUrl) {
      const reviewPrintImage = $('reviewActualPrintImage');
      if (reviewPrintImage) reviewPrintImage.hidden = true;
      return;
    }
    printRenderBusy = true;
    $('printNowButton').disabled = true; $('downloadPrintSheet').disabled = true; $('refreshPrintPreview').disabled = true;
    try {
      const image = await loadImage(currentObjectUrl);
      const spec = currentPrintSpec(); const canvas = $('printPreviewCanvas');
      canvas.width = spec.width; canvas.height = spec.height;
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      const marginMm = Number($('printMargin').value || 0);
      const margin = marginMm * 300 / 25.4;
      const cut = $('printCutLines').checked;
      const drawSlot = (x, y, w, h) => {
        const inset = Math.min(margin, Math.max(0, Math.min(w, h) / 4));
        drawContained(ctx, image, x + inset, y + inset, Math.max(1, w - inset * 2), Math.max(1, h - inset * 2));
      };
      if (spec.format === '4x6-dual') {
        drawSlot(0, 0, 600, 1800); drawSlot(600, 0, 600, 1800);
        if (cut) { ctx.save(); ctx.strokeStyle = '#777777'; ctx.lineWidth = 2; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(600, 0); ctx.lineTo(600, 1800); ctx.stroke(); ctx.restore(); }
      } else if (spec.format === '2x6-single') {
        drawSlot(0, 0, 600, 1800);
      } else if (spec.format === '4x6-single') {
        drawSlot(0, 0, 1200, 1800);
      } else {
        const slotW = 600, slotH = 1725, gapY = 58;
        const startX = Math.round((2480 - slotW * 2) / 2), startY = Math.round((3508 - slotH * 2 - gapY) / 2);
        for (let row = 0; row < 2; row++) for (let col = 0; col < 2; col++) drawSlot(startX + col * slotW, startY + row * (slotH + gapY), slotW, slotH);
        if (cut) {
          ctx.save(); ctx.strokeStyle = '#777777'; ctx.lineWidth = 2; ctx.setLineDash([14, 12]);
          ctx.beginPath(); ctx.moveTo(1240, 0); ctx.lineTo(1240, 3508); ctx.moveTo(startX, Math.round(3508 / 2)); ctx.lineTo(startX + slotW * 2, Math.round(3508 / 2)); ctx.stroke(); ctx.restore();
        }
      }
      $('printDimensions').textContent = `${spec.label} · 300 DPI canvas · margin ${marginMm} mm`;
      const reviewPrintImage = $('reviewActualPrintImage');
      if (reviewPrintImage) {
        // This image is copied from the same canvas used by Print now and Download print sheet.
        // That makes the review preview a pixel-identical representation of the print sheet.
        reviewPrintImage.src = canvas.toDataURL('image/png');
        reviewPrintImage.hidden = !(reviewPreviewMode === 'print' && currentBlob && currentMime.startsWith('image/'));
        if (printIntroPending && !reviewPrintImage.hidden) {
          printIntroPending = false;
          requestAnimationFrame(() => requestAnimationFrame(playActualPrintIntro));
        }
      }
      const reviewPrintFormatLabel = $('reviewPrintFormatLabel');
      if (reviewPrintFormatLabel) reviewPrintFormatLabel.textContent = spec.label;
    } catch (error) { tell(`Could not prepare print preview: ${error.message}`); }
    finally {
      printRenderBusy = false;
      $('printNowButton').disabled = false; $('downloadPrintSheet').disabled = false; $('refreshPrintPreview').disabled = false;
      if (printPreviewRefreshQueued) {
        printPreviewRefreshQueued = false;
        renderPrintPreview();
      }
    }
  }

  async function openPrintStudio() {
    if (!currentBlob || !currentMime.startsWith('image/')) { tell('Printing requires a finished image, photo strip, or GIF. Video clips can be downloaded or shared, but not printed as a strip.'); return; }
    if (typeof $('printDialog').showModal === 'function') $('printDialog').showModal();
    await renderPrintPreview();
  }

  function printCurrentSheet() {
    const canvas = $('printPreviewCanvas');
    let win;
    try { win = window.open('', '_blank'); } catch (_) { win = null; }
    if (!win) { tell('Your browser blocked the print window. Allow popups for this local site.'); return; }
    const spec = currentPrintSpec();
    const imageUrl = canvas.toDataURL('image/png');
    win.document.open();
    win.document.write(`<!doctype html><html lang="en"><head><meta charset="utf-8"><title>SnapBloom Print</title><style>@page{size:${spec.cssWidth} ${spec.cssHeight};margin:0}html,body{padding:0;margin:0;width:${spec.cssWidth};height:${spec.cssHeight};background:#fff}img{display:block;width:${spec.cssWidth};height:${spec.cssHeight};object-fit:fill}@media screen{body{margin:18px auto;box-shadow:0 4px 28px #0003}}</style></head><body><img src="${imageUrl}" alt="Ready-to-print SnapBloom photo booth sheet"><script>window.onload=()=>setTimeout(()=>window.print(),350);<\/script></body></html>`);
    win.document.close();
  }

  async function downloadPrintSheet() {
    const canvas = $('printPreviewCanvas');
    const blob = await canvasToBlob(canvas, 'image/png');
    const url = URL.createObjectURL(blob); const a = document.createElement('a');
    a.href = url; a.download = `snapbloom-print-${$('printFormat').value}-${Date.now()}.png`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function resetEdits() {
    selectedLayout = 'four-strip'; selectedFilter = 'original'; selectedFrameTemplateId = 'none'; glowColor = '#ff8fc2'; frameColor = '#ffffff'; backgroundColor = '#fff4f8'; selectedSticker = 'none';
    brightness = 100; contrast = 100; captionSize = 21; captionRotation = 0; stickerSize = 30; captionPosition = { x: 0.5, y: 0.025 }; stickerPosition = { x: 0.92, y: 0.085 };
    if ($('reviewBrightness')) $('reviewBrightness').value = '100'; if ($('reviewContrast')) $('reviewContrast').value = '100'; if ($('captionSize')) $('captionSize').value = '21'; if ($('captionRotation')) $('captionRotation').value = '0'; if ($('stickerSize')) $('stickerSize').value = '30';
    $('photoSpacing').value = 8; $('glowAmount').value = 14; $('smoothness').value = 25; $('overlayText').value = cfg.eventOverlay || 'A LITTLE MEMORY'; $('captureMode').value = 'classic'; $('prepareDelay').value = isGuestPreviewActive() ? '1' : '2'; $('countdownTime').value = isGuestPreviewActive() ? String(handsFreeSettings.countdown_seconds || 3) : '5'; $('countdownSound').checked = true; activeCaptureIndex = -1;
    updateFrameTemplateControls(); syncLayoutPicker(); renderAllFrameTemplatePickers();
    document.querySelectorAll('.preset').forEach(b => b.classList.toggle('selected', b.dataset.layout === selectedLayout));
    document.querySelectorAll('.filter-option').forEach(b => b.classList.toggle('active', b.dataset.filter === selectedFilter));
    document.querySelectorAll('[data-glow]').forEach(b => b.classList.toggle('active', b.dataset.glow === glowColor));
    document.querySelectorAll('[data-frame]').forEach(b => b.classList.toggle('active', b.dataset.frame === frameColor));
    document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('active', b.dataset.bg === backgroundColor));
    document.querySelectorAll('[data-sticker]').forEach(b => b.classList.toggle('active', b.dataset.sticker === selectedSticker));
    document.querySelectorAll('.color-swatch').forEach(b => b.classList.toggle('active', b.dataset.glow === glowColor || b.dataset.frame === frameColor || b.dataset.bg === backgroundColor));
    updateRanges(); syncEditorRangeLabels(); updateModeUi(); renderShotReview(); syncLiveFrameOverlay(); syncPreviewDragControls(); if (photos.length) renderStrip().catch(e => tell(e.message));
  }
  function updateRanges() { $('spacingValue').textContent = $('photoSpacing').disabled ? 'Template set' : `${$('photoSpacing').value} px`; $('glowValue').textContent = $('glowAmount').disabled ? 'Template set' : `${$('glowAmount').value} px`; $('smoothnessValue').textContent = `${$('smoothness').value}%`; updateLiveFilter(); }

  document.querySelectorAll('.tool-btn').forEach(button => button.addEventListener('click', () => setTool(button.dataset.tool)));
  document.querySelectorAll('[data-review-tab]').forEach(button => button.addEventListener('click', () => setReviewCustomizeTab(button.dataset.reviewTab)));
  ['frameTemplateGrid', 'reviewFrameTemplateGrid'].forEach(id => { const picker = $(id); if (picker) picker.addEventListener('click', event => { const button = event.target.closest('[data-frame-template-id]'); if (button) applyFrameTemplate(button.dataset.frameTemplateId).catch(error => tell(error.message)); }); });
  [['frameTemplateSearch', 'frameTemplateCategory', 'frameTemplateGrid'], ['reviewFrameTemplateSearch', 'reviewFrameTemplateCategory', 'reviewFrameTemplateGrid']].forEach(([searchId, categoryId, pickerId]) => {
    const search = $(searchId), category = $(categoryId);
    if (search) search.addEventListener('input', () => renderFrameTemplatePicker(pickerId, searchId, categoryId, pickerId === 'frameTemplateGrid' ? 'frameTemplateCount' : 'reviewFrameTemplateCount'));
    if (category) category.addEventListener('change', () => renderFrameTemplatePicker(pickerId, searchId, categoryId, pickerId === 'frameTemplateGrid' ? 'frameTemplateCount' : 'reviewFrameTemplateCount'));
  });
  const closeCustomizationPanel = () => {
    $('customPanel').classList.add('closed');
    document.querySelector('.editor-frame')?.classList.remove('has-open-panel');
    document.querySelectorAll('.tool-btn').forEach(button => button.setAttribute('aria-expanded', 'false'));
  };
  $('closePanel').addEventListener('click', closeCustomizationPanel);
  // The editor card also closes naturally when the user taps anywhere outside it.
  document.addEventListener('pointerdown', event => {
    const panel = $('customPanel');
    if (panel && !panel.classList.contains('closed') && !panel.contains(event.target) && !event.target.closest('.tool-rail')) {
      closeCustomizationPanel();
    }
  });
  $('previewCustomizeButton').addEventListener('click', openPreviewDialog);
  $('closePreviewDialog').addEventListener('click', () => $('previewDialog').close());
  $('reviewRetakeButton').addEventListener('click', () => { $('previewDialog').close(); retakeSession(); });
  $('reviewDownloadButton').addEventListener('click', downloadCurrent);
  $('reviewPrintButton').addEventListener('click', () => { $('previewDialog').close(); window.setTimeout(openPrintStudio, 80); });
  $('reviewSaveButton').addEventListener('click', () => { $('previewDialog').close(); saveCapture(); });
  // Native dialogs close by clicking outside the white card, or by pressing Escape.
  ['previewDialog', 'printDialog', 'qrDialog'].forEach(id => {
    const dialog = $(id);
    dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  });
  document.querySelectorAll('[data-preview-layout]').forEach(button => button.addEventListener('click', () => {
    const preset = document.querySelector(`.preset[data-layout="${button.dataset.previewLayout}"]`);
    if (preset) preset.click();
  }));
  document.querySelectorAll('[data-preview-filter]').forEach(button => button.addEventListener('click', () => {
    const option = [...document.querySelectorAll('.filter-option')].find(item => item.dataset.filter === button.dataset.previewFilter);
    if (option) option.click();
  }));
  document.querySelectorAll('[data-preview-frame]').forEach(button => button.addEventListener('click', () => {
    const option = [...document.querySelectorAll('[data-frame]')].find(item => item.dataset.frame === button.dataset.previewFrame);
    if (option) option.click();
    syncPreviewDialogControls();
  }));
  document.querySelectorAll('[data-preview-bg]').forEach(button => button.addEventListener('click', () => {
    const option = [...document.querySelectorAll('[data-bg]')].find(item => item.dataset.bg === button.dataset.previewBg);
    if (option) option.click();
    syncPreviewDialogControls();
  }));
  document.querySelectorAll('[data-preview-sticker]').forEach(button => button.addEventListener('click', () => {
    const option = [...document.querySelectorAll('[data-sticker]')].find(item => item.dataset.sticker === button.dataset.previewSticker);
    if (option) option.click();
    syncPreviewDialogControls();
  }));
  $('reviewGlow').addEventListener('input', () => {
    $('glowAmount').value = $('reviewGlow').value;
    $('glowAmount').dispatchEvent(new Event('input', { bubbles: true }));
    $('reviewGlowValue').textContent = `${$('reviewGlow').value} / 40`;
  });
  $('reviewCaption').addEventListener('input', () => {
    $('overlayText').value = $('reviewCaption').value;
    $('overlayText').dispatchEvent(new Event('input', { bubbles: true }));
    syncPreviewDragControls();
  });
  ['reviewBrightness', 'reviewContrast'].forEach(id => $(id)?.addEventListener('input', () => {
    brightness = Number($('reviewBrightness').value || 100);
    contrast = Number($('reviewContrast').value || 100);
    syncEditorRangeLabels(); updateLiveFilter();
    if (photos.length && !['gif', 'boomerang', 'slowmo'].includes(currentMode)) renderStrip().catch(error => tell(error.message));
  }));
  $('captionSize')?.addEventListener('input', () => { captionSize = Number($('captionSize').value || 21); syncEditorRangeLabels(); syncPreviewDragControls(); if (photos.length) renderStrip().catch(error => tell(error.message)); });
  $('captionRotation')?.addEventListener('input', () => { captionRotation = Number($('captionRotation').value || 0); syncEditorRangeLabels(); syncPreviewDragControls(); if (photos.length) renderStrip().catch(error => tell(error.message)); });
  $('stickerSize')?.addEventListener('input', () => { stickerSize = Number($('stickerSize').value || 30); syncEditorRangeLabels(); syncPreviewDragControls(); if (photos.length) renderStrip().catch(error => tell(error.message)); });

  const previewDragLayer = $('previewDragLayer');
  if (previewDragLayer) {
    previewDragLayer.addEventListener('pointerdown', event => {
      const item = event.target.closest('[data-drag]');
      if (!item || previewDragLayer.hidden) return;
      event.preventDefault();
      const bounds = previewDragLayer.getBoundingClientRect();
      if (bounds.width < 2 || bounds.height < 2) return;
      activePreviewDrag = { kind: item.dataset.drag, pointerId: event.pointerId, element: item, bounds };
      item.setPointerCapture?.(event.pointerId);
      item.classList.add('is-dragging');
    });
    previewDragLayer.addEventListener('pointermove', event => {
      if (!activePreviewDrag || activePreviewDrag.pointerId !== event.pointerId) return;
      const bounds = previewDragLayer.getBoundingClientRect();
      const point = { x: Math.max(.025, Math.min(.975, (event.clientX - bounds.left) / bounds.width)), y: Math.max(.025, Math.min(.975, (event.clientY - bounds.top) / bounds.height)) };
      if (activePreviewDrag.kind === 'caption') captionPosition = point; else stickerPosition = point;
      syncPreviewDragControls();
    });
    const finishPreviewDrag = async event => {
      if (!activePreviewDrag || (event && activePreviewDrag.pointerId !== event.pointerId)) return;
      activePreviewDrag.element.classList.remove('is-dragging');
      activePreviewDrag = null;
      if (photos.length && !['gif', 'boomerang', 'slowmo'].includes(currentMode)) {
        try { await renderStrip(); } catch (error) { tell(error.message); }
      }
      syncPreviewDragControls();
    };
    previewDragLayer.addEventListener('pointerup', finishPreviewDrag);
    previewDragLayer.addEventListener('pointercancel', finishPreviewDrag);
    previewDragLayer.addEventListener('keydown', event => {
      const item = event.target.closest('[data-drag]');
      if (!item || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault();
      const position = item.dataset.drag === 'caption' ? captionPosition : stickerPosition;
      const step = event.shiftKey ? .04 : .01;
      if (event.key === 'ArrowLeft') position.x = Math.max(.025, position.x - step);
      if (event.key === 'ArrowRight') position.x = Math.min(.975, position.x + step);
      if (event.key === 'ArrowUp') position.y = Math.max(.025, position.y - step);
      if (event.key === 'ArrowDown') position.y = Math.min(.975, position.y + step);
      syncPreviewDragControls();
      if (photos.length) renderStrip().catch(error => tell(error.message));
    });
  }
  window.addEventListener('resize', resizePreviewDragLayer);
  document.querySelectorAll('.preset').forEach(button => button.addEventListener('click', () => {
    palmManualSessionActive = false; palmManualNextIndex = 0; palmManualTotal = 0;
    selectedLayout = button.dataset.layout;
    const chosenTemplate = getSelectedFrameTemplate();
    if (chosenTemplate && chosenTemplate.layoutKey && chosenTemplate.layoutKey !== 'any' && chosenTemplate.layoutKey !== selectedLayout) {
      selectedFrameTemplateId = 'none';
      setStatus('The selected frame was made for a different layout, so it was removed. Choose a matching design in Frame templates.');
    }
    updateFrameTemplateControls(); syncLayoutPicker(); renderAllFrameTemplatePickers();
    $('photoCount').textContent = `${getLayout().count} photo layout selected`; updateModeUi(); renderShotReview();
    if (photos.length) renderStrip().catch(e => tell(e.message));
  }));
  document.querySelectorAll('.filter-option').forEach(button => button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter; document.querySelectorAll('.filter-option').forEach(b => b.classList.toggle('active', b === button)); updateLiveFilter();
    if (photos.length && currentMode !== 'gif' && currentMode !== 'boomerang' && currentMode !== 'slowmo') renderStrip().catch(e => tell(e.message));
  }));
  document.querySelectorAll('[data-glow]').forEach(button => button.addEventListener('click', () => { glowColor = button.dataset.glow; document.querySelectorAll('[data-glow]').forEach(b => b.classList.toggle('active', b === button)); if (photos.length) renderStrip().catch(e => tell(e.message)); }));
  document.querySelectorAll('[data-frame]').forEach(button => button.addEventListener('click', () => { frameColor = button.dataset.frame; document.querySelectorAll('[data-frame]').forEach(b => b.classList.toggle('active', b === button)); if (photos.length) renderStrip().catch(e => tell(e.message)); }));
  document.querySelectorAll('[data-bg]').forEach(button => button.addEventListener('click', () => { backgroundColor = button.dataset.bg; document.querySelectorAll('[data-bg]').forEach(b => b.classList.toggle('active', b === button)); if (photos.length) renderStrip().catch(e => tell(e.message)); }));
  ['photoSpacing','glowAmount','smoothness'].forEach(id => $(id).addEventListener('input', () => { updateRanges(); if (photos.length) renderStrip().catch(e => tell(e.message)); }));
  if ($('reviewSpacing')) $('reviewSpacing').addEventListener('input', () => { $('photoSpacing').value = $('reviewSpacing').value; $('photoSpacing').dispatchEvent(new Event('input', { bubbles: true })); updateRanges(); });
  $('overlayText').addEventListener('input', () => { if (photos.length) renderStrip().catch(e => tell(e.message)); });
  $('overlayGraphicFile').addEventListener('change', async e => { const file = e.target.files?.[0]; if (!file) { overlayGraphic = null; return; } if (!file.type.startsWith('image/')) { tell('Select an image file for the overlay graphic.'); return; } try { const localUrl = URL.createObjectURL(file); overlayGraphic = await loadImage(localUrl); URL.revokeObjectURL(localUrl); if (photos.length) await renderStrip(); setStatus('Custom overlay graphic applied. It stays in the browser until the finished media is saved.'); } catch (_) { tell('Could not open the overlay image.'); } });
  $('overlayFont').addEventListener('change', () => { if (photos.length) renderStrip().catch(e => tell(e.message)); });
  document.querySelectorAll('[data-sticker]').forEach(button => button.addEventListener('click', () => { selectedSticker = button.dataset.sticker; document.querySelectorAll('[data-sticker]').forEach(b => b.classList.toggle('active', b === button)); if (photos.length) renderStrip().catch(error => tell(error.message)); }));
  $('captureMode').addEventListener('change', () => { palmManualSessionActive = false; palmManualNextIndex = 0; palmManualTotal = 0; activeCaptureIndex = -1; updateModeUi(); renderShotReview(); if (photos.length && !['gif', 'boomerang', 'slowmo'].includes(currentMode)) renderStrip().catch(error => tell(error.message)); });
  $('aiBackground').addEventListener('input', () => { if (aiEnabled && selfie) { $('aiStatus').textContent = `Background color set to ${$('aiBackground').value}.`; } });
  $('toggleAI').addEventListener('click', enableAiBackground);
  async function refreshCameraList(selectedDeviceId = '') {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const devices = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'videoinput');
      const select = $('cameraDevice'); const current = selectedDeviceId || select.value;
      select.replaceChildren(); const def = document.createElement('option'); def.value = ''; def.textContent = 'Default camera'; select.appendChild(def);
      devices.forEach((device, i) => { const option = document.createElement('option'); option.value = device.deviceId; option.textContent = device.label || `Camera ${i + 1}`; select.appendChild(option); });
      if (current && devices.some(d => d.deviceId === current)) select.value = current;
    } catch (_) { /* Device labels may be unavailable until camera permission is granted. */ }
  }
  function setPalmStatus(message, state = 'ready') {
    const box = $('palmGestureStatus');
    const text = $('palmGestureStatusText');
    if (!box || !text || (message === palmLastStatus && box.dataset.state === state)) return;
    palmLastStatus = message;
    box.dataset.state = state;
    text.textContent = message;
  }

  function palmReadyMessage() {
    if ($('palmGestureAction')?.value === 'each-shot' && palmManualSessionActive) {
      return `Ready for shot ${Math.min(palmManualNextIndex + 1, palmManualTotal)} of ${palmManualTotal}. Raise your open palm and hold it steady.`;
    }
    return $('palmGestureAction')?.value === 'each-shot'
      ? 'Ready. Show an open palm to start; lower your hand between every shot.'
      : 'Ready. Hold an open palm steady for about 1 second to start the selected capture mode.';
  }

  function landmarkDistance(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const dz = (a.z || 0) - (b.z || 0);
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function isOpenPalm(landmarks) {
    if (!landmarks || landmarks.length < 21) return false;
    const wrist = landmarks[0];
    // Four fingers must be extended away from the wrist. This is less sensitive
    // to whether the hand is mirrored or turned slightly than comparing y alone.
    const fingerPairs = [[8, 6], [12, 10], [16, 14], [20, 18]];
    const extended = fingerPairs.filter(([tip, pip]) =>
      landmarkDistance(landmarks[tip], wrist) > landmarkDistance(landmarks[pip], wrist) + 0.025
    ).length;
    return extended === 4;
  }

  function handlePalmResults(results) {
    if (!palmDetectionEnabled) return;
    const now = performance.now();
    const landmarks = results?.multiHandLandmarks?.[0] || null;
    const open = isOpenPalm(landmarks);

    if (!open) {
      palmOpenSince = 0;
      if (takingPhotos || palmActionBusy || recorder) return;
      if (!palmGestureArmed) {
        if (!palmReleaseSince) palmReleaseSince = now;
        if (now - palmReleaseSince >= 550) {
          palmGestureArmed = true;
          palmReleaseSince = 0;
          setPalmStatus(palmReadyMessage(), 'ready');
        }
      } else {
        palmReleaseSince = 0;
        if (!landmarks) setPalmStatus(palmReadyMessage(), 'ready');
      }
      return;
    }

    palmReleaseSince = 0;
    if (takingPhotos || palmActionBusy || recorder) return;
    if (!palmGestureArmed) {
      setPalmStatus('Gesture received. Lower your hand completely to get ready for the next one.', 'waiting');
      return;
    }
    if (!palmOpenSince) {
      palmOpenSince = now;
      setPalmStatus('Open palm detected — hold your hand steady…', 'detecting');
      return;
    }
    if (now - palmOpenSince < 850) return;

    palmGestureArmed = false;
    palmOpenSince = 0;
    palmActionBusy = true;
    setPalmStatus('Palm confirmed. Starting…', 'active');
    performPalmAction()
      .catch(error => setPalmStatus(error.message || 'Palm action failed. Try again.', 'error'))
      .finally(() => {
        palmActionBusy = false;
        if (palmDetectionEnabled && !takingPhotos && !recorder && $('palmGestureAction').value === 'start') {
          setPalmStatus('Done. Lower your hand, then raise an open palm to start again.', 'waiting');
        }
      });
  }

  async function performPalmAction() {
    unlockAudio();
    if (!stream || !video.videoWidth) {
      setPalmStatus('Camera is not ready. Press Start to open the camera first, then try again.', 'error');
      return;
    }

    const action = $('palmGestureAction').value;
    if (action === 'each-shot') {
      await captureNextPalmShot();
      return;
    }

    if (takingPhotos || recorder) {
      setPalmStatus('A capture is already running. Wait for it to finish.', 'waiting');
      return;
    }
    if (currentMode === 'slowmo') {
      beginRecording();
      setPalmStatus('Recording started. Press Stop when finished.', 'active');
    } else if (currentMode === 'gif' || currentMode === 'boomerang') {
      await gifCapture();
    } else {
      await classicCapture();
    }
  }

  async function captureNextPalmShot() {
    if (!stream || !video.videoWidth) throw new Error('Press Start to open the camera before using palm capture.');
    if (!['classic', 'glam'].includes(currentMode)) {
      setPalmStatus('For “one shot at a time,” choose Classic or Glam mode. GIF, boomerang, and video have their own capture controls.', 'error');
      return;
    }
    if (takingPhotos || recorder) return;

    if (!palmManualSessionActive) {
      discardSession();
      palmManualSessionActive = true;
      palmManualTotal = getShotCount();
      palmManualNextIndex = 0;
      photos = [];
      photosFromUpload = false;
      outputMode = currentMode;
      renderShotReview();
    }
    if (palmManualNextIndex >= palmManualTotal) {
      palmManualSessionActive = false;
      palmManualNextIndex = 0;
      return;
    }

    const index = palmManualNextIndex;
    takingPhotos = true;
    $('captureButton').disabled = true;
    $('captureMode').disabled = true;
    document.querySelectorAll('.preset').forEach(button => button.disabled = true);
    activeCaptureIndex = index;
    syncPrimaryStartButton();
    try {
      $('stageCaption').textContent = `Palm capture · shot ${index + 1} of ${palmManualTotal}`;
      setPalmStatus(`Preparing shot ${index + 1} of ${palmManualTotal}…`, 'active');
      renderShotReview();
      await prepareNextShot(index, palmManualTotal, false);
      await waitSeconds(Number($('countdownTime').value));
      photos[index] = drawCameraFrame().toDataURL('image/png');
      palmManualNextIndex = index + 1;
      activeCaptureIndex = -1;
      $('photoCount').textContent = `${palmManualNextIndex} / ${palmManualTotal} photos captured`;
      renderShotReview();
      await animateCapturedPhotoToSlot(photos[index], index);

      if (palmManualNextIndex >= palmManualTotal) {
        palmManualSessionActive = false;
        await renderStrip();
        renderShotReview();
        setStatus('All photos captured. Your shot preview is open in the top-right corner. Press Continue to Customize when you are happy with the shots.');
        setPalmStatus('Photo session complete. Lower your hand, then raise it again if you want a new session.', 'waiting');
      } else {
        setStatus(`Shot ${index + 1} captured. Lower your hand, then raise your open palm to take shot ${index + 2}.`);
        setPalmStatus(`Shot ${index + 1} of ${palmManualTotal} captured. Lower your hand to reset, then show your palm for shot ${index + 2}.`, 'waiting');
      }
    } catch (error) {
      activeCaptureIndex = -1;
      setPalmStatus(`Could not capture this shot: ${error.message}`, 'error');
      throw error;
    } finally {
      takingPhotos = false;
      activeCaptureIndex = -1;
      $('captureButton').disabled = false;
      $('captureMode').disabled = false;
      document.querySelectorAll('.preset').forEach(button => button.disabled = false);
      $('stageCaption').textContent = palmManualSessionActive ? `Ready for shot ${palmManualNextIndex + 1} of ${palmManualTotal}` : 'Your poses are ready ✦';
      renderShotReview();
      syncPrimaryStartButton();
    }
  }

  async function startPalmDetection() {
    if (palmDetectionEnabled) return;
    if (typeof window.Hands !== 'function') {
      throw new Error('Palm detection could not load. Check your internet connection, then disable and re-enable palm detection.');
    }
    if (!palmHands) {
      palmHands = new window.Hands({ locateFile: file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
      palmHands.setOptions({ maxNumHands: 1, modelComplexity: 0, minDetectionConfidence: 0.65, minTrackingConfidence: 0.6 });
      palmHands.onResults(handlePalmResults);
    }
    palmDetectionEnabled = true;
    palmGestureArmed = true;
    palmOpenSince = 0;
    palmReleaseSince = 0;
    setPalmStatus('Loading hand detection… keep the camera view clear.', 'loading');
    runPalmDetectionLoop();
  }

  function stopPalmDetection() {
    palmDetectionEnabled = false;
    palmOpenSince = 0;
    palmReleaseSince = 0;
    palmGestureArmed = true;
    if (palmScanTimer) clearTimeout(palmScanTimer);
    palmScanTimer = null;
    setPalmStatus('Off. Turn this on to use palm gestures.', 'off');
  }

  async function runPalmDetectionLoop() {
    if (!palmDetectionEnabled) return;
    if (!palmProcessing && stream && video.readyState >= 2 && video.videoWidth > 0) {
      palmProcessing = true;
      try {
        await palmHands.send({ image: video });
        if ($('palmGestureEnabled').checked && $('palmGestureStatus').dataset.state === 'loading') {
          setPalmStatus(palmReadyMessage(), 'ready');
        }
      } catch (error) {
        console.error('SnapBloom palm detection error:', error);
        stopPalmDetection();
        $('palmGestureEnabled').checked = false;
        setPalmStatus('Palm detection failed to initialize. Check the connection and camera, then try again.', 'error');
        return;
      } finally {
        palmProcessing = false;
      }
    }
    if (palmDetectionEnabled) palmScanTimer = setTimeout(runPalmDetectionLoop, 130);
  }

  async function waitForVideoReady(timeoutMs = 10000) {
    const liveTrack = () => stream?.getVideoTracks?.().some(track => track.readyState === 'live');
    if (!stream || !liveTrack()) {
      throw new Error('The camera is not connected. Press Start to open the camera again.');
    }
    if (video.srcObject !== stream) video.srcObject = stream;

    // Calling play from the Start/capture click keeps this compatible with browsers
    // that require a user gesture before camera playback can begin.
    try {
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === 'function') await playPromise;
    } catch (error) {
      if (!liveTrack()) throw new Error('The camera connection was lost. Press Start to reconnect it.');
      throw new Error('The camera stream opened, but playback could not start. Check browser camera permissions and try again.');
    }

    if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) return true;

    await new Promise((resolve, reject) => {
      let finished = false;
      const events = ['loadedmetadata', 'loadeddata', 'canplay', 'playing', 'resize', 'timeupdate'];
      const cleanup = () => {
        events.forEach(name => video.removeEventListener(name, check));
        video.removeEventListener('error', onError);
        window.clearTimeout(timeout);
      };
      const finish = (error) => {
        if (finished) return;
        finished = true;
        cleanup();
        error ? reject(error) : resolve();
      };
      const check = () => {
        if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) finish();
        else if (!liveTrack()) finish(new Error('The camera connection was lost. Press Start to reconnect it.'));
      };
      const onError = () => finish(new Error('The browser could not read the camera video. Close other camera apps and try again.'));
      events.forEach(name => video.addEventListener(name, check));
      video.addEventListener('error', onError);
      const timeout = window.setTimeout(() => {
        finish(new Error('The camera opened but did not provide a video frame. Check camera permissions, close other camera apps, then press Start again.'));
      }, Math.max(1000, timeoutMs));
      check();
    });
    return true;
  }

  async function startCamera(deviceId = '') {
    let requestedStream = null;
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access requires localhost or HTTPS and a browser with camera support.');
      if (stream) { stream.getTracks().forEach(track => track.stop()); stream = null; }
      video.pause();
      video.srcObject = null;
      const videoConstraints = deviceId
        ? { deviceId: { exact: deviceId }, width: { ideal: 1280 }, height: { ideal: 720 } }
        : { facingMode: { ideal: handsFreeSettings.camera_facing_mode || 'user' }, width: { ideal: 1280 }, height: { ideal: 720 } };
      requestedStream = await navigator.mediaDevices.getUserMedia({ video: videoConstraints, audio: false });
      stream = requestedStream;
      const activeTrack = requestedStream.getVideoTracks()[0];
      activeTrack?.addEventListener('ended', () => {
        if (stream !== requestedStream) return;
        stream = null;
        stopHandsFreeFaceDetection();
        releaseGuestWakeLock();
        video.pause(); video.srcObject = null;
        $('cameraPlaceholder').style.display = '';
        $('cameraStatus').textContent = 'Camera disconnected';
        $('cameraDot').classList.remove('on');
        syncLiveFrameOverlay(); syncPrimaryStartButton();
        tell('The camera disconnected. Reconnect it or select another camera, then press Start to continue.');
      }, { once: true });
      video.srcObject = requestedStream;
      await waitForVideoReady(12000);
      $('cameraPlaceholder').style.display = 'none';
      $('cameraStatus').textContent = 'Camera ready';
      $('cameraDot').classList.add('on');
      await refreshCameraList(requestedStream.getVideoTracks()[0]?.getSettings?.().deviceId || deviceId);
      syncLiveFrameOverlay();
      setStatus('Camera is open and ready. Nothing has been captured yet. Press Take Photos when you are ready.');
      syncPrimaryStartButton();
      return true;
    } catch (error) {
      if (requestedStream) requestedStream.getTracks().forEach(track => track.stop());
      if (stream === requestedStream || !requestedStream) stream = null;
      video.pause();
      video.srcObject = null;
      $('cameraPlaceholder').style.display = '';
      $('cameraStatus').textContent = 'Camera not started';
      $('cameraDot').classList.remove('on');
      syncLiveFrameOverlay();
      const message = error.name === 'NotAllowedError'
        ? 'Camera permission was denied. Allow camera access in your browser settings, then press Start again.'
        : error.name === 'NotFoundError'
          ? 'No camera was found. Connect a camera or choose another available camera.'
          : error.name === 'NotReadableError'
            ? 'The camera is busy or unavailable. Close Zoom, Teams, or other camera apps and try again.'
            : error.name === 'OverconstrainedError'
              ? 'The selected camera is no longer available. Choose Default camera and press Start again.'
              : error.message || 'Could not open the camera. Please try again.';
      tell(message);
      syncPrimaryStartButton();
      return false;
    }
  }
  $('primaryStartButton').addEventListener('click', handlePrimaryStartAction);
  if (document.body.classList.contains('guest-screen-locked')) {
    $('exitGuestPreviewButton')?.setAttribute('hidden', 'hidden');
  }
  $('startCamera').addEventListener('click', () => { unlockAudio(); startCamera($('cameraDevice').value); });
  $('cameraDevice').addEventListener('change', () => { if (stream) startCamera($('cameraDevice').value); });
  navigator.mediaDevices?.addEventListener?.('devicechange', () => { refreshCameraList(stream?.getVideoTracks?.()[0]?.getSettings?.().deviceId || ''); });
  $('palmGestureEnabled').addEventListener('change', async event => {
    if (!event.target.checked) {
      palmManualSessionActive = false;
      palmManualNextIndex = 0;
      stopPalmDetection();
      return;
    }
    unlockAudio();
    setPalmStatus('Requesting camera access…', 'loading');
    try {
      if (!stream || !video.videoWidth) await startCamera($('cameraDevice').value);
      if (!stream || !video.videoWidth) {
        event.target.checked = false;
        setPalmStatus('Camera is unavailable. Press Start to open the camera, then try palm detection again.', 'error');
        return;
      }
      await startPalmDetection();
    } catch (error) {
      event.target.checked = false;
      stopPalmDetection();
      setPalmStatus(error.message || 'Palm detection could not start.', 'error');
    }
  });
  $('palmGestureAction').addEventListener('change', () => {
    palmManualSessionActive = false;
    palmManualNextIndex = 0;
    if (palmDetectionEnabled) setPalmStatus(palmReadyMessage(), 'ready');
  });
  $('aiBackgroundFile').addEventListener('change', async e => {
    const file = e.target.files?.[0]; if (!file) { aiBackgroundImage = null; return; }
    if (!file.type.startsWith('image/')) { tell('Choose an image file for the AI background.'); return; }
    try { aiBackgroundImage = await loadImage(URL.createObjectURL(file)); $('aiStatus').textContent = `Custom background loaded: ${file.name}`; } catch (_) { tell('Could not open the selected background image.'); }
  });
  $('captureButton').addEventListener('click', () => { unlockAudio(); currentMode === 'gif' || currentMode === 'boomerang' ? gifCapture() : classicCapture(); });
  $('recordButton').addEventListener('click', beginRecording);
  $('stopRecordButton').addEventListener('click', () => { if (recorder && recorder.state !== 'inactive') { $('stopRecordButton').disabled = true; recorder.stop(); setTimeout(() => { $('stopRecordButton').disabled = false; }, 500); } });
  $('uploadButton').addEventListener('click', () => $('photoUpload').click());
  $('uploadPhotosAlternative').addEventListener('click', () => $('photoUpload').click());
  $('photoUpload').addEventListener('change', e => handleUpload(e.target.files).catch(err => tell(`Upload read error: ${err.message}`)));
  $('downloadButton').addEventListener('click', downloadCurrent);
  $('printButton').addEventListener('click', openPrintStudio);
  $('saveButton').addEventListener('click', () => saveCapture().catch(() => {}));
  $('retakeSessionButton').addEventListener('click', retakeSession);
  $('retakeAllButton').addEventListener('click', retakeSession);
  $('discardSessionButton').addEventListener('click', discardSession);
  $('shotReviewGrid').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]'); if (!button) return;
    const index = Number(button.dataset.index);
    if (button.dataset.action === 'retake') retakeShot(index);
    if (button.dataset.action === 'remove') {
      if (photos.length <= 1) { discardSession(); return; }
      photos.splice(index, 1); renderStrip().catch(error => tell(error.message));
      setStatus(`Pose ${index + 1} removed. The remaining poses are ready to review.`);
    }
  });
  $('singleShotUpload').addEventListener('change', event => replaceShotFromUpload(event.target.files?.[0]));
  $('mirrorCapture').addEventListener('change', () => updateLiveFilter());
  $('reviewDesignViewButton')?.addEventListener('click', () => setReviewPreviewMode('design'));
  $('reviewPrintViewButton')?.addEventListener('click', () => setReviewPreviewMode('print'));
  $('printFormat').addEventListener('change', renderPrintPreview);
  $('printMargin').addEventListener('change', renderPrintPreview);
  $('printCutLines').addEventListener('change', renderPrintPreview);
  $('refreshPrintPreview').addEventListener('click', renderPrintPreview);
  $('printNowButton').addEventListener('click', printCurrentSheet);
  $('downloadPrintSheet').addEventListener('click', downloadPrintSheet);
  $('closePrint').addEventListener('click', () => $('printDialog').close());
  $('resetEdits').addEventListener('click', resetEdits);
  $('guestDownloadFallback')?.addEventListener('click', () => { downloadCurrent(); $('guestDownloadFallback').hidden = true; });
  $('closeQr').addEventListener('click', () => $('qrDialog').close());
  $('doneQr').addEventListener('click', () => $('qrDialog').close());
  $('qrDialog').addEventListener('close', handleGuestQrDialogClosed);

  const kioskButton = $('kioskModeButton');
  const exitKioskButton = $('exitKioskButton');
  const guestPreviewButton = $('guestPreviewButton');
  const exitGuestPreviewButton = $('exitGuestPreviewButton');
  const guestPreviewHud = $('guestPreviewHud');
  function setGuestPreviewMode(enabled) {
    document.body.classList.toggle('guest-preview-active', enabled);
    if (!enabled) {
      $('cameraStage')?.classList.remove('has-detected-face');
      stopHandsFreeFaceDetection();
      stopVoiceCommands();
      releaseGuestWakeLock();
    } else if (stream && handsFreeSettings.enabled) {
      requestGuestWakeLock();
      startHandsFreeFaceDetection();
      if (handsFreeSettings.voice_commands_enabled) startVoiceCommands();
    }
    if (guestPreviewHud) guestPreviewHud.hidden = !enabled;
    if (guestPreviewButton) {
      guestPreviewButton.setAttribute('aria-pressed', String(enabled));
      guestPreviewButton.textContent = enabled ? 'Guest preview active' : 'Guest live preview';
    }
    if (enabled) {
      updateShotProgress();
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }
  guestPreviewButton?.addEventListener('click', async () => {
    const willEnable = !document.body.classList.contains('guest-preview-active');
    setGuestPreviewMode(willEnable);
    if (willEnable && !document.fullscreenElement && document.documentElement.requestFullscreen) {
      try {
        await document.documentElement.requestFullscreen();
      } catch (_) {
        // The viewport-style guest preview remains usable when fullscreen is blocked.
      }
    }
  });
  exitGuestPreviewButton?.addEventListener('click', () => {
    setGuestPreviewMode(false);
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  });
  if (new URLSearchParams(window.location.search).get('screen') === 'guest') {
    document.body.classList.add('guest-screen-locked');
    setGuestPreviewMode(true);
  }
  async function toggleKioskMode() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }
      if (!document.documentElement.requestFullscreen) {
        document.body.classList.add('kiosk-active');
        if (kioskButton) { kioskButton.setAttribute('aria-pressed', 'true'); kioskButton.textContent = 'Exit kiosk mode'; }
        if (exitKioskButton) exitKioskButton.hidden = false;
        tell('Kiosk layout enabled. For a fully immersive display, use your browser’s full-screen shortcut (F11 on most desktop browsers).');
        return;
      }
      await document.documentElement.requestFullscreen();
    } catch (error) {
      tell(`Could not enter full-screen mode: ${error.message || 'The browser blocked the request.'} You can still use F11 for browser full screen.`);
    }
  }
  kioskButton?.addEventListener('click', toggleKioskMode);
  exitKioskButton?.addEventListener('click', () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else {
      document.body.classList.remove('kiosk-active');
      if (kioskButton) { kioskButton.setAttribute('aria-pressed', 'false'); kioskButton.textContent = 'Enter kiosk mode'; }
      if (exitKioskButton) exitKioskButton.hidden = true;
    }
  });
  document.addEventListener('fullscreenchange', () => {
    const active = Boolean(document.fullscreenElement);
    document.body.classList.toggle('kiosk-active', active);
    if (kioskButton) { kioskButton.setAttribute('aria-pressed', String(active)); kioskButton.textContent = active ? 'Exit kiosk mode' : 'Enter kiosk mode'; }
    if (exitKioskButton) exitKioskButton.hidden = !active;
  });

  const activityEvents = ['pointerdown', 'pointermove', 'keydown', 'touchstart', 'input', 'change'];
  const registerActivity = () => { lastUserActivityAt = Date.now(); };
  activityEvents.forEach(name => document.addEventListener(name, registerActivity, { passive: true, capture: true }));
  async function resetIdleSession() {
    if (idleResetInProgress || takingPhotos || saving || finishingRecording || (recorder && recorder.state !== 'inactive')) return;
    idleResetInProgress = true;
    try {
      const keepGuestCamera = isGuestPreviewActive() && handsFreeSettings.enabled && Boolean(stream);
      ['previewDialog', 'printDialog', 'qrDialog'].forEach(id => { const dialog = $(id); if (dialog?.open) dialog.close(); });
      $('savedQr')?.replaceChildren();
      if ($('savedShareLink')) { $('savedShareLink').href = '#'; $('savedShareLink').textContent = 'Share link cleared after inactivity'; }
      stopPalmDetection();
      if (!keepGuestCamera) {
        stopHandsFreeFaceDetection();
        releaseGuestWakeLock();
        if (stream) { stream.getTracks().forEach(track => track.stop()); stream = null; }
        if (video) { video.pause(); video.srcObject = null; video.style.filter = ''; }
      } else {
        handsFreeSessionCompleted = false;
        handsFreeAwaitingClear = true;
        faceClearSince = 0;
        faceStableSince = 0;
      }
      if (aiEnabled) { aiEnabled = false; $('cameraStage')?.classList.remove('ai-active'); }
      $('cameraPlaceholder').style.display = keepGuestCamera ? 'none' : '';
      $('cameraStatus').textContent = keepGuestCamera ? 'Camera ready for next guest' : 'Session reset for privacy';
      $('cameraDot').classList.toggle('on', keepGuestCamera);
      photos = []; photosFromUpload = false; activeRetakeIndex = null; activeCaptureIndex = -1;
      $('photoUpload').value = ''; $('singleShotUpload').value = '';
      discardSession();
      resetEdits();
      $('customPanel')?.classList.add('closed');
      document.querySelector('.editor-frame')?.classList.remove('has-open-panel');
      document.querySelectorAll('.tool-btn').forEach(button => button.setAttribute('aria-expanded', 'false'));
      if ($('includeInGallery')) $('includeInGallery').checked = false;
      if ($('guestDownloadFallback')) $('guestDownloadFallback').hidden = true;
      syncLiveFrameOverlay(); syncPrimaryStartButton();
      setStatus(keepGuestCamera ? 'The previous guest’s local photos were cleared. The camera is ready for the next guest once the frame is empty.' : 'This booth reset after inactivity. The previous guest’s local photos were cleared; you can start a new session.');
      if (keepGuestCamera) setGuestInstruction('The previous session was cleared. Please step out of frame; the booth will reset for the next guest.', 'searching');
    } finally {
      lastUserActivityAt = Date.now();
      idleResetInProgress = false;
    }
  }
  window.setInterval(() => {
    if (takingPhotos || saving || finishingRecording || (recorder && recorder.state !== 'inactive')) {
      lastUserActivityAt = Date.now();
      return;
    }
    if (Date.now() - lastUserActivityAt >= Math.max(60000, Number(handsFreeSettings.idle_reset_seconds || 180) * 1000)) resetIdleSession();
  }, 15000);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Date.now() - lastUserActivityAt >= Math.max(60000, Number(handsFreeSettings.idle_reset_seconds || 180) * 1000)) resetIdleSession();
    if (document.hidden) releaseGuestWakeLock();
    else if (isGuestPreviewActive()) requestGuestWakeLock();
  });

  window.addEventListener('beforeunload', () => { stopPalmDetection(); stopHandsFreeFaceDetection(); stopVoiceCommands(); releaseGuestWakeLock(); if (stream) stream.getTracks().forEach(t => t.stop()); if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl); if (gifWorkerUrl) URL.revokeObjectURL(gifWorkerUrl); });
  updateFrameTemplateControls(); renderAllFrameTemplatePickers(); updateRanges(); updateModeUi(); renderShotReview(); syncReviewDialog(); syncLiveFrameOverlay(); syncEditorRangeLabels(); $('saveButton').disabled = true; $('downloadButton').disabled = true; $('printButton').disabled = true; $('retakeSessionButton').disabled = true;
})();
