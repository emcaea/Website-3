// Reduced-motion preference
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Artwork and collections
const artwork = {
  portrait: [
    '../art/ember.jpg',
    'Horned character with pale pink curls and gold jewelry',
  ],
  reference: [
    '../art/full.png',
    'Reference sheet with front and back views of a white-winged character',
  ],
  outfit: [
    '../art/outfit.png',
    'Feline character outfit sheet with full-body poses and small sketches',
  ],
  winged: [
    '../art/study.png',
    'Dark winged character with a full-body pose and expression sketches',
  ],
  greenPortrait: [
    '../art/green-portrait.webp',
    'Green-skinned character against a blue and gold background',
  ],
  pinkPortrait: [
    '../art/pink-portrait.webp',
    'Painted portrait with pink curls against a dark background',
  ],
  braidedPortrait: [
    '../art/braided-portrait.webp',
    'Horned character with pink braids',
  ],
  bluePortrait: [
    '../art/blue-portrait.webp',
    'Cat-eared character wearing blue',
  ],
  wingedReference: [
    '../art/winged-reference.webp',
    'Reference sheet with winged characters and alternate forms',
  ],
  hornedSketch: [
    '../art/horned-sketch.webp',
    'Line sketch of a horned character',
  ],
  pencilSketches: [
    '../art/pencil-sketches.webp',
    'Pencil sketches of several characters',
  ],
  wingedFullBody: [
    '../art/winged-full-body.webp',
    'White-winged character in a dynamic full-body pose',
  ],
  felineFullBody: [
    '../art/feline-full-body.webp',
    'Brown feline character shown head to toe',
  ],
};

const collections = {
  portrait: [
    artwork.portrait,
    artwork.greenPortrait,
    artwork.pinkPortrait,
    artwork.braidedPortrait,
    artwork.bluePortrait,
  ],
  reference: [
    artwork.reference,
    artwork.outfit,
    artwork.wingedReference,
  ],
  sketch: [
    artwork.outfit,
    artwork.winged,
    artwork.hornedSketch,
    artwork.pencilSketches,
  ],
  full: [
    artwork.winged,
    artwork.outfit,
    artwork.reference,
    artwork.wingedFullBody,
    artwork.felineFullBody,
  ],
};

// Gallery viewer
const lightbox = document.querySelector('#lightbox');
const largeArt = document.querySelector('#large-art');
const artTitle = document.querySelector('#art-title');
const artCaption = document.querySelector('#art-caption');
const previous = document.querySelector('#prev');
const next = document.querySelector('#next');

let currentCollection = [];
let currentIndex = 0;
let artworkSlide;

function showArtwork(index, direction = 0) {
  artworkSlide?.cancel();

  const count = currentCollection.length;
  currentIndex = (index + count) % count;

  const [source, description] = currentCollection[currentIndex];
  largeArt.src = source;
  largeArt.alt = description;
  artCaption.textContent = `${currentIndex + 1} / ${count} · ${description}`;

  if (direction && !reducedMotion.matches) {
    artworkSlide = largeArt.animate(
      [
        { transform: `translateX(${direction * 18}%)` },
        { transform: 'translateX(0)' },
      ],
      { duration: 280, easing: 'ease-out' },
    );
  }
}

function showPreviousArtwork() {
  showArtwork(currentIndex - 1, -1);
}

function showNextArtwork() {
  showArtwork(currentIndex + 1, 1);
}

document.querySelectorAll('[data-collection]').forEach(card => {
  card.addEventListener('click', () => {
    currentCollection = collections[card.dataset.collection];
    artTitle.textContent = card.textContent.trim();
    previous.parentElement.hidden = currentCollection.length < 2;

    lightbox.showModal();
    showArtwork(0);
  });
});

previous.addEventListener('click', showPreviousArtwork);
next.addEventListener('click', showNextArtwork);

lightbox.addEventListener('keydown', event => {
  if (currentCollection.length < 2) return;

  if (event.key === 'ArrowLeft') showPreviousArtwork();
  if (event.key === 'ArrowRight') showNextArtwork();
});

// Commission form and live preview
const request = document.querySelector('#request');
const commissionType = document.querySelector('#type');
const brief = document.querySelector('#brief');
const result = document.querySelector('#result');
const draft = document.querySelector('#draft');
const liveDraft = document.querySelector('#live-draft');
const copyButton = document.querySelector('#copy');
const copyStatus = document.querySelector('#copy-status');

function reveal(element) {
  if (reducedMotion.matches) return;

  element.animate(
    [
      { opacity: 0, transform: 'translateY(7px)' },
      { opacity: 1, transform: 'translateY(0)' },
    ],
    { duration: 210, easing: 'ease-out' },
  );
}

function formatDraft() {
  const data = new FormData(brief);
  const type = data.get('type') || 'Choose a commission type';
  const character = data.get('character').trim() || 'Your character’s name';
  const idea = data.get('details').trim() || 'Your idea goes here';
  const references = data.get('references');

  const lines = [
    'Hi Dawn! I’d like to ask about a commission.',
    '',
    `Commission type: ${type}`,
    `Character or project: ${character}`,
    `Idea: ${idea}`,
  ];

  if (references) {
    lines.push(`References: ${references}`);
  }

  lines.push(
    '',
    'Could you let me know your availability, pricing, and turnaround? Thanks!',
  );

  return lines.join('\n');
}

function updatePreview() {
  result.hidden = true;
  liveDraft.textContent = formatDraft();
}

document.querySelectorAll('[data-option]').forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();

    commissionType.value = button.dataset.option;
    updatePreview();
    reveal(liveDraft);

    commissionType.focus({ preventScroll: true });
    request.scrollIntoView();
  });
});

brief.addEventListener('input', event => {
  if (event.target === draft) return;

  updatePreview();
});

brief.addEventListener('submit', event => {
  event.preventDefault();

  draft.value = formatDraft();
  result.hidden = false;
  copyStatus.textContent = '';

  reveal(result);
  draft.focus();
});

liveDraft.textContent = formatDraft();

// Copy the finished inquiry
copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(draft.value);
    copyStatus.textContent = 'Draft copied.';
  } catch {
    draft.focus();
    draft.select();
    copyStatus.textContent = 'Draft selected. Use your device’s copy command.';
  }
});