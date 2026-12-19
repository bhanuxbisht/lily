/**
 * Audio Engine for Sakshi's Birthday Site
 * - Direct HTML5 <audio> playback (never hijacked by Web Audio createMediaElementSource)
 *   so music works reliably on iOS Safari (even with Silent Mode switch on via audioSession
 *   = 'playback'), Android Chrome, and desktop browsers over HTTP 206 range streaming.
 * - Preloads ONLY the first track upfront; silently gesture-primes the other enabled
 *   chapter tracks inside the "Begin" click so scroll-triggered crossfades never throw
 *   NotAllowedError on iOS Safari.
 * - Uses isolated Web Audio ONLY for the cake candle-blow breath sound effect.
 */

export class SoundDirector {
  constructor(audioConfig) {
    this.config = audioConfig;
    this.ctx = null;
    this.muted = false;
    this.unlocked = false;
    this.channels = new Map();
    this.activeMusicKey = null;
    this.activeMusicVolume = 0.48;
    this.pendingRetryKey = null;
    this.gestureHookBound = false;
    this.nowPlayingEl = null;
    this.muteBtnEl = null;
    this.barEl = null;
    this.fadeRafId = null;

    this.handleVisibility = this.onVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  bindUI({ barEl, nowPlayingEl, muteBtnEl }) {
    this.barEl = barEl;
    this.nowPlayingEl = nowPlayingEl;
    this.muteBtnEl = muteBtnEl;
    if (this.muteBtnEl) {
      this.muteBtnEl.textContent = 'Play';
      this.muteBtnEl.setAttribute('aria-pressed', 'true');
      this.muteBtnEl.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!this.unlocked) {
          this.unlock();
          const key = this.activeMusicKey || 'chapter1Prelude';
          this.crossfadeMusic(key, this.activeMusicVolume || 0.5, 1.0);
          return;
        }
        this.toggleMute();
      });
    }
    this.setNowPlaying('Music');

    // Auto-unlock audio on the user's VERY FIRST tap/click anywhere on the page
    // (works even if she scrolls straight down or reloads mid-page without clicking "Begin").
    const cleanupUnlockHooks = () => {
      window.removeEventListener('pointerdown', autoUnlock);
      window.removeEventListener('touchend', autoUnlock);
      window.removeEventListener('keydown', autoUnlock);
    };
    const autoUnlock = (e) => {
      if (e?.target?.closest?.('.audio-mute-btn')) return;
      if (e?.target?.closest?.('#chapter-opening .opening-btn')) {
        cleanupUnlockHooks();
        return;
      }
      if (this.unlocked) {
        cleanupUnlockHooks();
        return;
      }
      cleanupUnlockHooks();
      this.unlock();
      const key = this.activeMusicKey || 'chapter1Prelude';
      this.crossfadeMusic(key, this.activeMusicVolume || 0.5, 1.0);
    };
    window.addEventListener('pointerdown', autoUnlock, { passive: true });
    window.addEventListener('touchend', autoUnlock, { passive: true });
    window.addEventListener('keydown', autoUnlock, { passive: true });
  }

  preloadFirstTrack() {
    const firstKey = this.config?.tracks?.chapter1Prelude ? 'chapter1Prelude' : 'aaogeJabTum';
    const first = this.config?.tracks?.[firstKey];
    if (!first?.src || first.enabled === false) return;
    const entry = this.ensureChannel(firstKey, first.src, {
      loop: true,
      label: first.label,
      startSec: first.startSec || 0,
      endSec: first.endSec ?? null,
      preload: 'auto',
    });
    entry.el.load();
  }

  unlock() {
    if (this.unlocked) return;
    this.unlocked = true;
    this.barEl?.classList.add('is-visible');
    if (this.muteBtnEl) {
      this.muteBtnEl.textContent = this.muted ? 'Unmute' : 'Mute';
      this.muteBtnEl.setAttribute('aria-pressed', String(this.muted));
    }

    // Tell iOS 17+ Safari to route audio through the Media Playback session (plays in Silent Mode)
    try {
      if (navigator.audioSession) {
        navigator.audioSession.type = 'playback';
      }
    } catch {}

    // Initialize isolated Web Audio context purely for cake candle breath SFX
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
      }
    } catch {}

    // No competing multi-track muted .play() storm inside "Begin" — on Android Chrome
    // (e.g., Nothing Phone) firing 4 parallel .play() calls can starve hardware decoders.
    // Instead, unlock() prepares AudioContext + iOS audioSession and lets the single active
    // track play immediately via playChannel() with zero await before .play().
  }

  ensureChannel(key, src, { loop = true, label = '', startSec = 0, endSec = null, preload = 'none' } = {}) {
    if (this.channels.has(key)) return this.channels.get(key);
    const el = new Audio();
    el.preload = preload;
    el.src = src;
    el.loop = loop && endSec == null;
    el.playsInline = true;
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    el.muted = this.muted;

    const entry = {
      el,
      loaded: false,
      failed: false,
      primed: false,
      priming: false,
      activated: false,
      label,
      startSec,
      endSec,
      pauseTimer: null,
      fadeStartVol: 0,
      fadeTargetVol: 0,
      fadeStartMs: 0,
      fadeDurMs: 0,
      fading: false,
    };

    const seekToStartIfNeeded = () => {
      if (!entry.activated) return;
      if (entry.startSec > 0 && (el.currentTime < entry.startSec - 0.35 || (entry.endSec != null && el.currentTime >= entry.endSec))) {
        try {
          el.currentTime = entry.startSec;
        } catch {}
      }
    };

    if (startSec > 0) {
      el.addEventListener('loadedmetadata', seekToStartIfNeeded);
      el.addEventListener('canplay', seekToStartIfNeeded, { once: true });
    }
    if (endSec != null && endSec > startSec) {
      el.addEventListener('timeupdate', () => {
        if (!entry.activated) return;
        if (el.currentTime >= endSec) {
          try {
            el.currentTime = startSec;
          } catch {}
          if (loop && el.paused && this.activeMusicKey === key) {
            el.play().catch(() => {});
          }
        }
      });
    }
    el.addEventListener('error', () => {
      entry.failed = true;
    });
    el.addEventListener('canplay', () => {
      entry.loaded = true;
    }, { once: true });

    this.channels.set(key, entry);
    return entry;
  }

  startFadeLoop() {
    if (this.fadeRafId) return;
    const step = (now) => {
      let anyFading = false;
      for (const entry of this.channels.values()) {
        if (!entry.fading) continue;
        const t = entry.fadeDurMs <= 0 ? 1 : Math.min(1, (now - entry.fadeStartMs) / entry.fadeDurMs);
        const vol = entry.fadeStartVol + (entry.fadeTargetVol - entry.fadeStartVol) * t;
        try {
          entry.el.volume = Math.max(0, Math.min(1, vol));
        } catch {}
        if (t >= 1) {
          entry.fading = false;
        } else {
          anyFading = true;
        }
      }
      if (anyFading) {
        this.fadeRafId = requestAnimationFrame(step);
      } else {
        this.fadeRafId = null;
      }
    };
    this.fadeRafId = requestAnimationFrame(step);
  }

  fadeGain(entry, targetVol, durationSec = 1.6) {
    if (!entry) return;
    const clampedTarget = Math.max(0, Math.min(1, targetVol));
    if (durationSec <= 0.05) {
      entry.fading = false;
      entry.fadeTargetVol = clampedTarget;
      try {
        entry.el.volume = clampedTarget;
      } catch {}
      return;
    }
    let current = entry.fadeTargetVol;
    try {
      if (Number.isFinite(entry.el.volume)) current = entry.el.volume;
    } catch {}
    entry.fadeStartVol = current;
    entry.fadeTargetVol = clampedTarget;
    entry.fadeStartMs = performance.now();
    entry.fadeDurMs = durationSec * 1000;
    entry.fading = true;
    this.startFadeLoop();
  }

  playChannel(key, src, { volume = 0.5, fadeSec = 2.0, loop = true, label = '', isMusic = false, startSec = 0, endSec = null } = {}) {
    if (isMusic) {
      this.activeMusicKey = key;
      this.activeMusicVolume = volume;
      if (label) this.setNowPlaying(this.unlocked ? label : `${label}`);
    }
    if (!this.unlocked) {
      if (isMusic && !this.autoplayTriedKeys?.has(key)) {
        if (!this.autoplayTriedKeys) this.autoplayTriedKeys = new Set();
        this.autoplayTriedKeys.add(key);
        const probe = this.ensureChannel(key, src, { loop, label, startSec, endSec });
        probe.activated = true;
        probe.el.muted = false;
        try { probe.el.volume = Math.max(0.25, Math.min(1, volume * 1.25)); } catch {}
        const p = probe.el.play();
        if (p && typeof p.then === 'function') {
          p.then(() => {
            this.unlocked = true;
            this.activeMusicKey = key;
            this.activeMusicVolume = volume;
            if (this.muteBtnEl) {
              this.muteBtnEl.textContent = this.muted ? 'Unmute' : 'Mute';
              this.muteBtnEl.setAttribute('aria-pressed', String(this.muted));
            }
            if (label) this.setNowPlaying(label);
            // Fade out any other track that might have auto-started
            for (const [ok, ch] of this.channels.entries()) {
              if (ok !== key && !ch.el.paused) ch.el.pause();
            }
          }).catch(() => {
            // Browser requires a user gesture first; autoUnlock listener handles first tap anywhere
            probe.activated = false;
          });
        }
      }
      return null;
    }
    const entry = this.ensureChannel(key, src, { loop, label, startSec, endSec });
    if (entry.pauseTimer) {
      clearTimeout(entry.pauseTimer);
      entry.pauseTimer = null;
    }

    if (entry.failed) {
      if (isMusic && label) this.setNowPlaying(label);
      return entry;
    }

    entry.activated = true;
    entry.priming = false;
    entry.el.muted = this.muted;

    // IMPORTANT: zero `await` before `entry.el.play()` so user gesture token stays intact!
    const needSeek =
      startSec > 0 &&
      entry.el.readyState >= 1 &&
      (entry.el.currentTime < startSec - 0.35 || (endSec != null && entry.el.currentTime >= endSec));
    if (needSeek) {
      try {
        entry.el.currentTime = startSec;
      } catch {}
    }

    const wasPaused = entry.el.paused;
    const boostedVol = Math.max(0, Math.min(1, volume * 1.25));
    if (wasPaused) {
      const startVol = Math.min(boostedVol, 0.25);
      try {
        entry.el.volume = startVol;
      } catch {}
      entry.fadeTargetVol = startVol;
    }

    const playPromise = entry.el.play();
    this.fadeGain(entry, boostedVol, Math.min(fadeSec, 1.4));

    if (playPromise && typeof playPromise.then === 'function') {
      playPromise
        .then(() => {
          if (this.pendingRetryKey === key) {
            this.pendingRetryKey = null;
            if (isMusic && label) this.setNowPlaying(label);
          }
          // Double-check startSec right after playback begins (helps Safari after range fetch)
          if (startSec > 0 && entry.el.currentTime < startSec - 0.5) {
            try {
              entry.el.currentTime = startSec;
            } catch {}
          }
        })
        .catch(() => {
          if (isMusic) {
            this.pendingRetryKey = key;
            if (label) this.setNowPlaying(`Tap to play · ${label}`);
            this.bindGestureRecovery();
          }
        });
    }

    return entry;
  }

  bindGestureRecovery() {
    if (this.gestureHookBound) return;
    this.gestureHookBound = true;
    const recover = () => {
      this.gestureHookBound = false;
      window.removeEventListener('pointerdown', recover);
      window.removeEventListener('touchend', recover);
      const key = this.pendingRetryKey || this.activeMusicKey;
      if (key && !this.muted) {
        this.pendingRetryKey = null;
        this.crossfadeMusic(key, this.activeMusicVolume || 0.48, 1.0);
      }
    };
    window.addEventListener('pointerdown', recover, { passive: true, once: true });
    window.addEventListener('touchend', recover, { passive: true, once: true });
  }

  crossfadeMusic(nextKey, volume = 0.48, fadeSec = 2.2) {
    const track = this.config?.tracks?.[nextKey];
    if (!track || track.enabled === false) return null;

    const entry = this.playChannel(nextKey, track.src, {
      volume,
      fadeSec,
      loop: true,
      label: track.label,
      isMusic: true,
      startSec: track.startSec || 0,
      endSec: track.endSec ?? null,
    });

    for (const [k, ch] of this.channels.entries()) {
      if (k === nextKey || !this.config?.tracks?.[k]) continue;
      if (ch.pauseTimer) clearTimeout(ch.pauseTimer);
      this.fadeGain(ch, 0, Math.min(fadeSec, 1.6));
      ch.pauseTimer = setTimeout(() => {
        ch.pauseTimer = null;
        if (this.activeMusicKey !== k && !ch.el.paused) {
          ch.el.pause();
        }
      }, Math.min(fadeSec, 1.6) * 1000 + 180);
    }

    return entry;
  }

  playCue(key, volume = 0.36, durationMs = 11000) {
    const track = this.config?.tracks?.[key];
    if (!track || track.enabled === false || !this.unlocked) return;
    this.setNowPlaying(track.label);
    this.playChannel(key, track.src, {
      volume,
      fadeSec: 1.6,
      loop: false,
      label: track.label,
      isMusic: false,
    });
    setTimeout(() => {
      const ch = this.channels.get(key);
      if (ch) {
        this.fadeGain(ch, 0, 2.0);
        setTimeout(() => ch.el?.pause(), 2200);
      }
      const bed = this.config?.tracks?.[this.activeMusicKey];
      if (bed) this.setNowPlaying(bed.label);
    }, durationMs);
  }

  setAmbient(ambKey, volumeMultiplier = 1.0, fadeSec = 1.8) {
    const amb = this.config?.ambient?.[ambKey];
    if (!amb || amb.enabled === false || !amb.src || !this.unlocked) return;
    const target = amb.baseVolume * volumeMultiplier;
    if (target <= 0.002) {
      const ch = this.channels.get(`amb_${ambKey}`);
      if (ch) this.fadeGain(ch, 0, fadeSec);
      return;
    }
    this.playChannel(`amb_${ambKey}`, amb.src, {
      volume: target,
      fadeSec,
      loop: true,
      isMusic: false,
    });
  }

  waitForRevealDissolveCue(targetSec = 11.0, onCue) {
    setTimeout(() => onCue?.(), targetSec * 1000);
  }

  setTrackSource(key, src, customLabel = null) {
    const existing = this.channels.get(key);
    if (existing) {
      if (existing.pauseTimer) clearTimeout(existing.pauseTimer);
      try {
        existing.el.pause();
        existing.el.src = '';
      } catch {}
      this.channels.delete(key);
    }
    if (this.config?.tracks?.[key]) {
      this.config.tracks[key].src = src;
      this.config.tracks[key].enabled = true;
      if (customLabel) this.config.tracks[key].label = customLabel;
    }
    if (this.activeMusicKey === key && this.unlocked) {
      this.crossfadeMusic(key, this.activeMusicVolume || 0.5, 0.8);
    }
  }

  setNowPlaying(label) {
    if (this.nowPlayingEl) {
      this.nowPlayingEl.textContent = label || '';
    }
  }

  /**
   * Subtle airy candle-blow breeze synthesized cleanly via filtered Web Audio noise.
   */
  playCandleBreath() {
    if (!this.ctx || this.muted) return;
    try {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      const dur = 0.75;
      const buf = this.ctx.createBuffer(1, Math.floor(this.ctx.sampleRate * dur), this.ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < ch.length; i++) {
        const env = Math.sin((i / ch.length) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env * 0.25;
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 520;
      filter.Q.value = 0.9;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      gain.gain.linearRampToValueAtTime(0.28, this.ctx.currentTime + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    } catch {}
  }

  toggleMute() {
    this.muted = !this.muted;
    for (const ch of this.channels.values()) {
      ch.el.muted = this.muted;
    }
    if (this.muteBtnEl) {
      this.muteBtnEl.textContent = this.muted ? 'Unmute' : 'Mute';
      this.muteBtnEl.setAttribute('aria-pressed', String(this.muted));
    }
    if (!this.muted && this.activeMusicKey && this.unlocked) {
      const activeCh = this.channels.get(this.activeMusicKey);
      if (activeCh?.el?.paused) {
        this.crossfadeMusic(this.activeMusicKey, this.activeMusicVolume || 0.48, 0.8);
      }
    }
  }

  onVisibilityChange() {
    if (document.hidden) {
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {});
      }
      const active = this.channels.get(this.activeMusicKey);
      if (active && !active.el.paused) {
        active.wasPlayingBeforeHide = true;
        active.el.pause();
      }
    } else if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      const active = this.channels.get(this.activeMusicKey);
      if (active?.wasPlayingBeforeHide && !this.muted) {
        active.wasPlayingBeforeHide = false;
        active.el.play().catch(() => {
          this.pendingRetryKey = this.activeMusicKey;
          this.bindGestureRecovery();
        });
      }
    }
  }
}
