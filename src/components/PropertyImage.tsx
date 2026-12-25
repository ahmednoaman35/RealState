import type { ImgHTMLAttributes } from 'react';
import { IMAGE_PLACEHOLDER, resolvePropertyImageUrl } from '@/lib/mediaUrl';

interface PropertyImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> {
  path: string | undefined;
}

/** صورة عقار مع صورة بديلة لو الملف غير موجود. */
export default function PropertyImage({ path, alt = '', ...rest }: PropertyImageProps) {
  return (
    <img
      {...rest}
      src={resolvePropertyImageUrl(path)}
      alt={alt}
      onError={(e) => {
        if (e.currentTarget.src !== IMAGE_PLACEHOLDER) e.currentTarget.src = IMAGE_PLACEHOLDER;
      }}
    />
  );
}
