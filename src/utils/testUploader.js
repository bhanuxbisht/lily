/**
 * Top-Right Testing Media Uploader (Photos & Audio)
 * Lets you test local photos (bh.jpg, bl.jpg, extra gallery) and local MP3s
 * (Prelude, Aaoge Jab Tum, Barso Re Megha, Dream Girl) right in the browser.
 * Toggle off in content.js (`showTestUploader: false`) before final delivery.
 */

export function createTestUploader({
  onUploadRevealAndFirst,
  onUploadSecond,
  onAddExtras,
  onUploadAudio,
  onJumpGallery,
  onPreviewReveal,
}) {
  const wrap = document.createElement('div');
  wrap.className = 'test-uploader';

  const toggleBtn = document.createElement('button');
  toggleBtn.type = 'button';
  toggleBtn.className = 'test-upload-toggle';
  toggleBtn.textContent = 'Test media';
  toggleBtn.setAttribute('aria-expanded', 'false');

  const panel = document.createElement('div');
  panel.className = 'test-upload-panel';
  panel.hidden = true;
  panel.innerHTML = `
    <p class="test-upload-title">Preview local photos &amp; audio</p>
    <div class="test-upload-group">
      <label class="test-upload-field">
        <span>Reveal &amp; Photo 1 (bh.jpg)</span>
        <input type="file" accept="image/*" data-slot="bh" />
      </label>
      <label class="test-upload-field">
        <span>Gallery Photo 2 (bl.jpg)</span>
        <input type="file" accept="image/*" data-slot="bl" />
      </label>
      <label class="test-upload-field">
        <span>Extra Gallery photos</span>
        <input type="file" accept="image/*" multiple data-slot="extra" />
      </label>
    </div>
    <div class="test-upload-divider"></div>
    <div class="test-upload-group">
      <label class="test-upload-field">
        <span>Prelude Audio (Ch. 1)</span>
        <input type="file" accept="audio/*" data-audio="chapter1Prelude" />
      </label>
      <label class="test-upload-field">
        <span>Verse Song (Dil Se Dil)</span>
        <input type="file" accept="audio/*" data-audio="dilSeDil" />
      </label>
      <label class="test-upload-field">
        <span>Landour (Aaoge Jab Tum)</span>
        <input type="file" accept="audio/*" data-audio="aaogeJabTum" />
      </label>
      <label class="test-upload-field">
        <span>Rain Cue (Barso Re Megha)</span>
        <input type="file" accept="audio/*" data-audio="barsoReMegha" />
      </label>
      <label class="test-upload-field">
        <span>Reveal Song (Dream Girl)</span>
        <input type="file" accept="audio/*" data-audio="dreamGirl" />
      </label>
    </div>
    <div class="test-upload-actions">
      <button type="button" class="test-action-btn" data-jump="gallery">View gallery</button>
      <button type="button" class="test-action-btn is-primary" data-jump="reveal">Preview reveal</button>
    </div>
  `;

  toggleBtn.addEventListener('click', () => {
    const isOpen = !panel.hidden;
    panel.hidden = isOpen;
    toggleBtn.setAttribute('aria-expanded', String(!isOpen));
  });

  panel.querySelector('input[data-slot="bh"]').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) onUploadRevealAndFirst?.(URL.createObjectURL(file));
  });

  panel.querySelector('input[data-slot="bl"]').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) onUploadSecond?.(URL.createObjectURL(file));
  });

  panel.querySelector('input[data-slot="extra"]').addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length) onAddExtras?.(files.map((f) => URL.createObjectURL(f)));
  });

  panel.querySelectorAll('input[data-audio]').forEach((input) => {
    input.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      onUploadAudio?.(input.dataset.audio, URL.createObjectURL(file), file.name);
    });
  });

  panel.querySelector('[data-jump="gallery"]').addEventListener('click', () => {
    panel.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    onJumpGallery?.();
  });

  panel.querySelector('[data-jump="reveal"]').addEventListener('click', () => {
    panel.hidden = true;
    toggleBtn.setAttribute('aria-expanded', 'false');
    onPreviewReveal?.();
  });

  wrap.append(toggleBtn, panel);
  return { el: wrap };
}
