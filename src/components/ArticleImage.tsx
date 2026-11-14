import { useState, type ImgHTMLAttributes } from 'react';
import logoImg from '../assets/logo.jpg';
import { getOptimizedImageUrl } from '../lib/media';

type ArticleImageProps = Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError'> & {
  url: string | null;
  width: number;
  quality?: number;
};

export function ArticleImage({ url, width, quality = 75, ...props }: ArticleImageProps) {
  const optimizedUrl = url ? getOptimizedImageUrl(url, width, quality) : logoImg;
  const [failedImage, setFailedImage] = useState<{ url: string; source: string } | null>(null);
  const source = failedImage?.url === url ? failedImage.source : optimizedUrl;

  return (
    <img
      loading="lazy"
      decoding="async"
      fetchPriority="low"
      {...props}
      src={source}
      onError={() => {
        if (url && source !== url) {
          setFailedImage({ url, source: url });
        } else if (source !== logoImg) {
          setFailedImage({ url: url || '', source: logoImg });
        }
      }}
    />
  );
}
