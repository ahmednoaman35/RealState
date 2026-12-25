/** Image types the API accepts for property photos. */
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

export const IMAGE_ACCEPT = IMAGE_TYPES.join(',');

export function isSupportedImage(file: File): boolean {
  return IMAGE_TYPES.includes(file.type);
}
