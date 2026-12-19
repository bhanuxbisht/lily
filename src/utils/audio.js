/**
 * Audio Engine for Sakshi's Birthday Site
 * - Unlocks Web Audio API cleanly on iOS Safari when "Begin" is pressed
 * - Preloads ONLY the first track (Aaoge Jab Tum); streams all others on demand
 * - Manages soft ambient beds (birdsong, waterfall, rain, wind), crossfades,
 *   iOS/tab interruptions, and Web Audio beat/phrase sync for the Chapter 6 dissolve
 */

export class SoundDirector {
  constructor(audioConfig) {
    this.config = audioConfig;
    this.ctx = null;
    this.masterGain = null;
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

    this.handleVisibility = this.onVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  bindUI({ barEl, nowPlayingEl, muteBtnEl }) {
    this.barEl = barEl;
    this.nowPlayingEl = nowPlayingEl;
    this.muteBtnEl = muteBtnEl;
    this.muteBtnEl?.addEventListener('click', () => this.toggleMute());
  }

  preloadFirstTrack() {
    const firstKey = this.config?.tracks?.chapter1Prelude ? 'chapter1Prelude' : 'aaogeJabTum';
    const first = this.config?.tracks?.[firstKey];
    if (!first?.src) return;
    const el = new Audio();
    el.preload = 'auto';
    el.src = first.src;
    el.loop = true;
    el.playsInline = true;
    if (/^https?:\/\//i.test(first.src) && !first.src.startsWith(window.location.origin)) {
      el.crossOrigin = 'anonymous';
    }
    this.channels.set(firstKey, { el, gain: null, source: null, analyser: null, loaded: false, label: first.label, startSec: 0, endSec: null });
    el.addEventListener('canplaythrough', () => {
      const ch = this.channels.get(firstKey);
      if (ch) ch.loaded = true;
    }, { once: true });
    el.load();
  }

  unlock() {
    if (this.unlocked) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        if (this.ctx.state === 'suspended') {
          this.ctx.resume();
        }
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.muted ? 0 : 1;
        this.masterGain.connect(this.ctx.destination);
        // Hardware-unlock Web Audio on iOS Safari inside the user tap
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.masterGain);
        src.start(0);
      }
      this.unlocked = true;
      this.barEl?.classList.add('is-visible');
    } catch {
      this.unlocked = true;
    }
  }

  ensureChannel(key, src, { loop = true, label = '', startSec = 0, endSec = null } = {}) {
    if (this.channels.has(key)) return this.channels.get(key);
    const el = new Audio();
    el.preload = 'none';
    el.src = src;
    el.loop = loop && endSec == null;
    el.playsInline = true;
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
      el.crossOrigin = 'anonymous';
    }
    const entry = { el, gain: null, source: null, analyser: null, loaded: false, failed: false, label, startSec, endSec };

    const seekToStartIfNeeded = () => {
      if (entry.startSec > 0 && (el.currentTime < entry.startSec - 0.35 || (entry.endSec != null && el.currentTime >= entry.endSec))) {
        try { el.currentTime = entry.startSec; } catch {}
      }
    };

    if (startSec > 0) {
      el.addEventListener('loadedmetadata', seekToStartIfNeeded);
      el.addEventListener('playing', seekToStartIfNeeded, { once: true });
    }
    if (endSec != null && endSec > startSec) {
      el.addEventListener('timeupdate', () => {
        if (el.currentTime >= endSec) {
          el.currentTime = startSec;
          if (loop && el.paused) el.play().catch(() => {});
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

  connectChannel(entry) {
    if (!this.ctx || !this.masterGain || entry.source) return;
    try {
      const source = this.ctx.createMediaElementSource(entry.el);
      const gain = this.ctx.createGain();
      gain.gain.value = 0;
      const analyser = this.ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyser.connect(gain);
      gain.connect(this.masterGain);
      entry.source = source;
      entry.gain = gain;
      entry.analyser = analyser;
    } catch {
      // Fallback to element.volume if MediaElementSource fails
    }
  }

  async playChannel(key, src, { volume = 0.5, fadeSec = 2.0, loop = true, label = '', isMusic = false, startSec = 0, endSec = null } = {}) {
    if (!this.unlocked) return null;
    const entry = this.ensureChannel(key, src, { loop, label, startSec, endSec });
    if (entry.failed) {
      if (isMusic && label) this.setNowPlaying(label);
      return entry;
    }

    this.connectChannel(entry);

    if (this.ctx && this.ctx.state === 'suspended') {
      await this.ctx.resume().catch(() => {});
    }

    if (isMusic) {
      this.activeMusicKey = key;
      this.activeMusicVolume = volume;
      if (label) this.setNowPlaying(label);
    }

    try {
      if (entry.el.paused) {
        if (startSec > 0 && entry.el.currentTime < startSec) {
          try { entry.el.currentTime = startSec; } catch {}
        }
        entry.el.volume = this.muted ? 0 : (entry.gain ? 1 : volume);
        await entry.el.play();
      }
      if (this.pendingRetryKey === key) this.pendingRetryKey = null;
      this.fadeGain(entry, volume, fadeSec);
    } catch {
      // Queue seamless retry on next touch/tap if strict mobile browser blocked scroll-triggered play
      if (isMusic) {
        this.pendingRetryKey = key;
        this.bindGestureRecovery();
      }
    }

    return entry;
  }

  bindGestureRecovery() {
    if (this.gestureHookBound) return;
    this.gestureHookBound = true;
    const recover = async () => {
      this.gestureHookBound = false;
      window.removeEventListener('pointerdown', recover);
      window.removeEventListener('touchend', recover);
      if (this.ctx && this.ctx.state === 'suspended') {
        await this.ctx.resume().catch(() => {});
      }
      const key = this.pendingRetryKey || this.activeMusicKey;
      if (key && !this.muted) {
        this.pendingRetryKey = null;
        this.crossfadeMusic(key, this.activeMusicVolume || 0.48, 1.2);
      }
    };
    window.addEventListener('pointerdown', recover, { passive: true, once: true });
    window.addEventListener('touchend', recover, { passive: true, once: true });
  }

  fadeGain(entry, targetVol, durationSec = 1.6) {
    if (!entry) return;
    const vol = this.muted ? 0 : targetVol;
    if (entry.gain && this.ctx) {
      const now = this.ctx.currentTime;
      entry.gain.gain.cancelScheduledValues(now);
      entry.gain.gain.setValueAtTime(entry.gain.gain.value, now);
      entry.gain.gain.linearRampToValueAtTime(targetVol, now + durationSec);
    } else {
      entry.el.volume = Math.max(0, Math.min(1, vol));
    }
  }

  async crossfadeMusic(nextKey, volume = 0.48, fadeSec = 2.4) {
    const track = this.config?.tracks?.[nextKey];
    if (!track) return;

    const entry = await this.playChannel(nextKey, track.src, {
      volume,
      fadeSec,
      loop: true,
      label: track.label,
      isMusic: true,
      startSec: track.startSec || 0,
      endSec: track.endSec ?? null,
    });

    // If the track file is not present yet (e.g. optional MP3 slot), keep current bed gentle instead of silence
    const nextReady = entry && !entry.failed && !entry.el?.paused;
    for (const [k, ch] of this.channels.entries()) {
      if (k !== nextKey && this.config?.tracks?.[k]) {
        if (!nextReady) {
          if (ch.el && !ch.el.paused) this.fadeGain(ch, Math.min(0.28, volume), 1.4);
          continue;
        }
        this.fadeGain(ch, 0, fadeSec);
        setTimeout(() => {
          if (this.activeMusicKey !== k && ch.el && !ch.el.paused) {
            ch.el.pause();
          }
        }, fadeSec * 1000 + 200);
      }
    }
    return entry;
  }

  playCue(key, volume = 0.36, durationMs = 11000) {
    const track = this.config?.tracks?.[key];
    if (!track || !this.unlocked) return;
    this.setNowPlaying(track.label);
    this.playChannel(key, track.src, {
      volume,
      fadeSec: 1.8,
      loop: false,
      label: track.label,
      isMusic: false,
    });
    setTimeout(() => {
      const ch = this.channels.get(key);
      if (ch) {
        this.fadeGain(ch, 0, 2.2);
        setTimeout(() => ch.el?.pause(), 2400);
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

  /**
   * Monitors Dream Girl's Web Audio frequency energy around dissolveCueSec
   * so the dissolve snaps to a phrase/beat transient if audio is playing,
   * otherwise fires cleanly at targetSec.
   */
  waitForRevealDissolveCue(targetSec = 11.0, onCue) {
    const startMs = performance.now();
    const ch = this.channels.get('dreamGirl');
    let fired = false;

    const tick = () => {
      if (fired) return;
      const elapsed = (performance.now() - startMs) / 1000;
      const hasAudio = ch && ch.analyser && ch.el && !ch.el.paused && ch.loaded;

      if (hasAudio && elapsed >= targetSec - 0.85) {
        const bins = new Uint8Array(ch.analyser.frequencyBinCount);
        ch.analyser.getByteFrequencyData(bins);
        // Low-mid bass & vocal energy peak check
        let sum = 0;
        for (let i = 1; i < 14; i++) sum += bins[i];
        const avg = sum / 13;
        if (avg > 145 || elapsed >= targetSec + 0.6) {
          fired = true;
          onCue();
          return;
        }
      } else if (elapsed >= targetSec) {
        fired = true;
        onCue();
        return;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  setTrackSource(key, src, customLabel = null) {
    const existing = this.channels.get(key);
    if (existing) {
      try {
        existing.el.pause();
        existing.el.src = '';
      } catch {}
      this.channels.delete(key);
    }
    if (this.config?.tracks?.[key]) {
      this.config.tracks[key].src = src;
      if (customLabel) this.config.tracks[key].label = customLabel;
    }
    // If this track is currently active, start playing the newly uploaded file immediately
    if (this.activeMusicKey === key && this.unlocked) {
      this.crossfadeMusic(key, 0.5, 0.8);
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
    if (!this.ctx || !this.masterGain || this.muted) return;
    try {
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
      gain.connect(this.masterGain);
      src.start();
    } catch {}
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(this.muted ? 0 : 1, now + 0.25);
    } else {
      for (const ch of this.channels.values()) {
        ch.el.volume = this.muted ? 0 : 0.4;
      }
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
    } else if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    }
  }
}
