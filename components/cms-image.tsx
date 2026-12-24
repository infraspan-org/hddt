import Image, { type ImageProps } from 'next/image';

import { splitImageUrl } from '@/lib/image';

// next/image for a CMS image URL, with the blur-up preview Sanity stores for each image
export function CmsImage({ src, alt, ...props }: Omit<ImageProps, 'src'> & { src: string }) {
  const { url, blurDataURL } = splitImageUrl(src);
  return <Image src={url} alt={alt} {...props} {...(blurDataURL && { placeholder: 'blur' as const, blurDataURL })} />;
}
