import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 4: Gallery ("Sakshi, as she is")
 * Chapter-1-inspired full-bleed sticky stage: generous space for every portrait,
 * slow crossfade & scale, serene subtitle weave, tap-for-next, lightbox inspect,
 * and dedicated soundtrack crossfade away from Dil Se Dil.
 */
export function createChapter4(content, { parent, sound, reducedMotion }) {
  const cfg = content.chapter4;
  const photos = [...(cfg.photos || [])];

  const section = document.createElement('section');
  section.className = 'chapter-gallery';
  section.id = 'chapter-gallery';
  parent?.appendChild(section);

  const sticky = document.createElement('div');
  sticky.className = 'gallery-sticky';

  const titleEl = document.createElement('h2');
  titleEl.className = 'gallery-heading';
  titleEl.textContent = cfg.heading;

  const slidesWrap = document.createElement('div');
  slidesWrap.className = 'gallery-slides-wrap';

  const scrim = document.createElement('div');
  scrim.className = 'gallery-scrim';

  const halo = document.createElement('div');
  halo.className = 'gallery-halo';

  const captionBox = document.createElement('div');
  captionBox.className = 'gallery-caption-stage';
  const captionText = document.createElement('p');
  captionText.className = 'gallery-caption-active';
  captionBox.appendChild(captionText);

  const metaBar = document.createElement('div');
  metaBar.className = 'gallery-meta-bar';
  metaBar.innerHTML = `
    <div class="gallery-meta-top">
      <span class="gallery-counter-hint"></span>
      <button type="button" class="gallery-zoom-btn">View full</button>
    </div>
    <div class="gallery-progress-track"><div class="gallery-progress-fill"></div></div>
    <span class="gallery-tap-hint">Tap photo for next</span>
  `;

  const counterHint = metaBar.querySelector('.gallery-counter-hint');
  const progressFill = metaBar.querySelector('.gallery-progress-fill');
  const zoomBtn = metaBar.querySelector('.gallery-zoom-btn');

  sticky.append(slidesWrap, scrim, halo, titleEl, captionBox, metaBar);

  // Reduced-motion vertical full-bleed stack fallback
  const reducedStack = document.createElement('div');
  reducedStack.className = 'gallery-reduced-stack';

  // Lightbox overlay for inspecting uncropped photo
  const lightbox = document.createElement('div');
  lightbox.className = 'lightbox';
  lightbox.setAttribute('role', 'dialog');
  lightbox.setAttribute('aria-modal', 'true');
  lightbox.setAttribute('aria-label', 'Enlarged photograph');
  lightbox.innerHTML = `
    <button type="button" class="lightbox-close">Close</button>
    <img class="lightbox-img" alt="" />
    <p class="lightbox-caption"></p>
  `;
  const lbImg = lightbox.querySelector('.lightbox-img');
  const lbCap = lightbox.querySelector('.lightbox-caption');
  const lbClose = lightbox.querySelector('.lightbox-close');

  function openLightbox(src, alt, caption) {
    lbImg.src = src;
    lbImg.alt = alt;
    lbCap.textContent = caption;
    lightbox.classList.add('is-open');
    document.body.classList.add('locked');
  }

  function closeLightbox() {
    lightbox.classList.remove('is-open');
    document.body.classList.remove('locked');
  }

  lbClose.addEventListener('click', (e) => {
    e.stopPropagation();
    closeLightbox();
  });
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
  });

  const slideEls = [];
  const slideControllers = [];

  function createSlide(photo, idx) {
    const slide = document.createElement('figure');
    slide.className = 'gallery-slide';
    if (idx === 0) slide.classList.add('is-active');

    let currentSrc = photo.src;
    const img = document.createElement('img');
    img.className = 'gallery-slide-img';
    img.alt = photo.alt || 'Sakshi';
    img.style.objectPosition = photo.objectPosition || '50% 24%';
    img.loading = idx === 0 ? 'eager' : 'lazy';
    img.decoding = 'async';

    img.addEventListener('error', () => {
      if (slide.querySelector('.gallery-missing-slot')) return;
      img.style.display = 'none';
      const slot = document.createElement('div');
      slot.className = 'gallery-missing-slot';
      slot.textContent = `Drop ${currentSrc.split('/').pop()} into /assets/photos/`;
      slide.appendChild(slot);
    });
    img.addEventListener('load', () => {
      img.style.display = 'block';
      slide.querySelector('.gallery-missing-slot')?.remove();
    });

    img.src = currentSrc;
    slide.appendChild(img);
    slidesWrap.appendChild(slide);
    slideEls.push(slide);

    slideControllers.push({
      getSrc: () => currentSrc,
      getAlt: () => photo.alt || 'Sakshi',
      getCaption: () => photo.caption || '',
      setSrc(nextSrc) {
        currentSrc = nextSrc;
        slide.querySelector('.gallery-missing-slot')?.remove();
        img.style.display = 'block';
        img.src = nextSrc;
      },
    });
  }

  photos.forEach((p, idx) => createSlide(p, idx));

  if (reducedMotion) {
    photos.forEach((p) => {
      const fig = document.createElement('figure');
      fig.className = 'gallery-reduced-card';
      const im = document.createElement('img');
      im.src = p.src;
      im.alt = p.alt || 'Sakshi';
      im.loading = 'lazy';
      const cap = document.createElement('figcaption');
      cap.className = 'gallery-caption';
      cap.textContent = p.caption || '';
      fig.append(im, cap);
      reducedStack.appendChild(fig);
    });
    section.append(titleEl.cloneNode(true), reducedStack, lightbox);
  } else {
    section.append(sticky, lightbox);
  }

  let currentIdx = 0;
  let inView = false;
  let autoTimer = null;

  function showSlide(nextIdx) {
    if (photos.length === 0) return;
    currentIdx = ((nextIdx % photos.length) + photos.length) % photos.length;

    slideEls.forEach((el, i) => {
      el.classList.toggle('is-active', i === currentIdx);
    });

    captionText.classList.remove('is-visible');
    const nextCaption = slideControllers[currentIdx]?.getCaption() || '';
    requestAnimationFrame(() => {
      captionText.textContent = nextCaption;
      captionText.classList.add('is-visible');
    });

    counterHint.textContent = `${currentIdx + 1} / ${photos.length}`;
    progressFill.style.transform = `scaleX(${(currentIdx + 1) / photos.length})`;
  }

  function resetAutoCycle() {
    if (autoTimer) {
      clearInterval(autoTimer);
      autoTimer = null;
    }
    if (!reducedMotion && inView && photos.length > 1) {
      autoTimer = setInterval(() => {
        showSlide(currentIdx + 1);
      }, 4800);
    }
  }

  sticky.addEventListener('click', (e) => {
    if (e.target.closest('.gallery-zoom-btn')) return;
    showSlide(currentIdx + 1);
    resetAutoCycle();
  });

  zoomBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const ctrl = slideControllers[currentIdx];
    if (ctrl) openLightbox(ctrl.getSrc(), ctrl.getAlt(), ctrl.getCaption());
  });

  showSlide(0);

  function enterMusic() {
    const trackKey = cfg.trackKey || 'aaogeJabTum';
    sound?.crossfadeMusic(trackKey, 0.46, 2.2);
  }

  if (!reducedMotion) {
    ScrollTrigger.create({
      trigger: section,
      start: 'top 62%',
      end: 'bottom 25%',
      onEnter: () => {
        inView = true;
        enterMusic();
        resetAutoCycle();
      },
      onEnterBack: () => {
        inView = true;
        enterMusic();
        resetAutoCycle();
      },
      onLeave: () => {
        inView = false;
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      },
      onLeaveBack: () => {
        inView = false;
        if (autoTimer) {
          clearInterval(autoTimer);
          autoTimer = null;
        }
      },
    });
  }

  function updatePhoto(index, src) {
    if (slideControllers[index]) {
      slideControllers[index].setSrc(src);
      ScrollTrigger.refresh();
    }
  }

  function addExtraPhotos(files) {
    for (const file of files) {
      const url = URL.createObjectURL(file);
      const photo = {
        src: url,
        alt: 'Sakshi',
        objectPosition: '50% 24%',
        caption: '',
      };
      photos.push(photo);
      createSlide(photo, photos.length - 1);
    }
    showSlide(currentIdx);
    ScrollTrigger.refresh();
  }

  return { section, updatePhoto, addExtraPhotos, showSlide };
}
