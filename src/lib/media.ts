export function getOptimizedImageUrl(url: string, width: number, quality = 75) {
  if (!url.includes('/storage/v1/object/public/')) return url;
  const optimizedPath = url.replace('/storage/v1/object/public/', '/storage/v1/render/image/public/');
  const separator = optimizedPath.includes('?') ? '&' : '?';
  return `${optimizedPath}${separator}width=${width}&quality=${quality}&resize=contain`;
}
