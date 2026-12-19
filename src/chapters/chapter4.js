import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter 4: Gallery ("Sakshi, as she is")
 * Varied editorial spread (full-bleed, wide-margin inset, side-by-side pairs),
 * slow scale on scroll, tap-to-enlarge lightbox.
 * Exposes updatePhoto() & addExtraPhotos() for live local photo testing.
 */
export function createChapter4(content, { parent, reducedMotion }) {
  const cfg = content.chapter4;
  const section = document.createElement('section');
  section.className = 'chapter-gallery';
  section.id = 'chapter-gallery';
  parent?.appendChild(section);

  const heading = document.createElement('h2');
  heading.className = 'gallery-heading';
  heading.textContent = cfg.heading;

  const spread = document.createElement('div');
  spread.className = 'gallery-spread';

  // Lightbox overlay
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

  lbClose.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
  });

  const cardControllers = [];

  function buildPhotoCard(photo, variantClass) {
    const figure = document.createElement('figure');
    figure.className = `gallery-item ${variantClass || ''}`.trim();

    const frame = document.createElement('div');
    frame.className = 'gallery-frame';

    let currentSrc = photo.src;
    let img = document.createElement('img');
    img.className = 'gallery-img';
    img.alt = photo.alt || 'Sakshi';
    img.loading = 'lazy';
    img.decoding = 'async';

    const caption = document.createElement('figcaption');
    caption.className = 'gallery-caption';
    caption.textContent = photo.caption || '';

    function bindImageEvents(targetImg) {
      targetImg.addEventListener('error', () => {
        if (frame.querySelector('.gallery-missing-slot')) return;
        targetImg.style.display = 'none';
        const slot = document.createElement('div');
        slot.className = 'gallery-missing-slot';
        slot.textContent = `Drop ${currentSrc.split('/').pop()} into /assets/photos/ or use Test Photos above`;
        frame.appendChild(slot);
      });
      targetImg.addEventListener('load', () => {
        targetImg.style.display = 'block';
        frame.querySelector('.gallery-missing-slot')?.remove();
      });
    }

    bindImageEvents(img);
    img.src = currentSrc;

    frame.appendChild(img);
    figure.append(frame, caption);

    figure.addEventListener('click', () => {
      if (img.complete && img.naturalWidth > 0) {
        openLightbox(currentSrc, photo.alt || 'Sakshi', caption.textContent);
      }
    });

    if (!reducedMotion) {
      gsap.fromTo(
        img,
        { scale: 1.07 },
        {
          scale: 1.0,
          ease: 'none',
          scrollTrigger: {
            trigger: figure,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    cardControllers.push({
      setSrc(nextSrc) {
        currentSrc = nextSrc;
        frame.querySelector('.gallery-missing-slot')?.remove();
        img.style.display = 'block';
        img.src = nextSrc;
      },
    });

    return figure;
  }

  const photos = cfg.photos || [];
  for (let i = 0; i < photos.length; i++) {
    const p = photos[i];
    if (p.layout === 'pair-left' && photos[i + 1]?.layout === 'pair-right') {
      const pairWrap = document.createElement('div');
      pairWrap.className = 'gallery-pair';
      pairWrap.append(buildPhotoCard(p, ''), buildPhotoCard(photos[i + 1], ''));
      spread.appendChild(pairWrap);
      i++;
    } else if (p.layout === 'inset') {
      spread.appendChild(buildPhotoCard(p, 'gallery-item--inset'));
    } else {
      spread.appendChild(buildPhotoCard(p, 'gallery-item--full-bleed'));
    }
  }

  section.append(heading, spread, lightbox);

  function updatePhoto(index, src) {
    if (cardControllers[index]) {
      cardControllers[index].setSrc(src);
      ScrollTrigger.refresh();
    }
  }

  function addExtraPhotos(urls) {
    for (let i = 0; i < urls.length; i += 2) {
      if (urls[i + 1]) {
        const pairWrap = document.createElement('div');
        pairWrap.className = 'gallery-pair';
        pairWrap.append(
          buildPhotoCard({ src: urls[i], alt: 'Sakshi', caption: '' }, ''),
          buildPhotoCard({ src: urls[i + 1], alt: 'Sakshi', caption: '' }, '')
        );
        spread.appendChild(pairWrap);
      } else {
        spread.appendChild(
          buildPhotoCard({ src: urls[i], alt: 'Sakshi', caption: '' }, 'gallery-item--inset')
        );
      }
    }
    ScrollTrigger.refresh();
  }

  return { section, updatePhoto, addExtraPhotos };
}
