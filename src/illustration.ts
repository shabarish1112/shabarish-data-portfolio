// Original individually generated ink artwork; source prompts/provenance are in docs/ARTWORK_PROVENANCE.md.
export interface IllustrationAsset { id: string; src: string; width: number; height: number; }
export const illustrationAssets: IllustrationAsset[] = [
  {
    "id": "central-character",
    "src": "/assets/illustrations/central-character.webp",
    "width": 388,
    "height": 1100
  },
  {
    "id": "woman-braid",
    "src": "/assets/illustrations/woman-braid.webp",
    "width": 677,
    "height": 720
  },
  {
    "id": "man-denim",
    "src": "/assets/illustrations/man-denim.webp",
    "width": 693,
    "height": 720
  },
  {
    "id": "woman-bob",
    "src": "/assets/illustrations/woman-bob.webp",
    "width": 668,
    "height": 720
  },
  {
    "id": "elder-woman",
    "src": "/assets/illustrations/elder-woman.webp",
    "width": 687,
    "height": 720
  },
  {
    "id": "man-beard",
    "src": "/assets/illustrations/man-beard.webp",
    "width": 682,
    "height": 720
  },
  {
    "id": "woman-earrings",
    "src": "/assets/illustrations/woman-earrings.webp",
    "width": 675,
    "height": 720
  },
  {
    "id": "man-cap",
    "src": "/assets/illustrations/man-cap.webp",
    "width": 696,
    "height": 720
  },
  {
    "id": "woman-ponytail",
    "src": "/assets/illustrations/woman-ponytail.webp",
    "width": 658,
    "height": 720
  },
  {
    "id": "man-hoodie",
    "src": "/assets/illustrations/man-hoodie.webp",
    "width": 681,
    "height": 720
  },
  {
    "id": "woman-profile",
    "src": "/assets/illustrations/woman-profile.webp",
    "width": 658,
    "height": 720
  },
  {
    "id": "woman-silver",
    "src": "/assets/illustrations/woman-silver.webp",
    "width": 677,
    "height": 720
  },
  {
    "id": "man-longhair",
    "src": "/assets/illustrations/man-longhair.webp",
    "width": 658,
    "height": 720
  },
  {
    "id": "woman-curly",
    "src": "/assets/illustrations/woman-curly.webp",
    "width": 697,
    "height": 720
  },
  {
    "id": "elder-glasses",
    "src": "/assets/illustrations/elder-glasses.webp",
    "width": 681,
    "height": 720
  },
  {
    "id": "woman-scarf",
    "src": "/assets/illustrations/woman-scarf.webp",
    "width": 660,
    "height": 720
  },
  {
    "id": "man-wave",
    "src": "/assets/illustrations/man-wave.webp",
    "width": 658,
    "height": 720
  }
];

export function createIllustration(index: number, standing = false): HTMLImageElement {
  const candidates = standing ? illustrationAssets.slice(0, 1) : illustrationAssets.slice(1);
  const asset = candidates[((index % candidates.length) + candidates.length) % candidates.length];
  const image = document.createElement('img');
  image.src = asset.src; image.alt = ''; image.width = asset.width; image.height = asset.height;
  image.decoding = 'async'; image.draggable = false;
  image.dataset.artwork = asset.id;
  return image;
}
