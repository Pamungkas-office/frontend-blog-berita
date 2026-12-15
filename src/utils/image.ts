/**
 * Injects Cloudinary on-the-fly CDN optimization parameters:
 *  - f_auto: automatic modern format negotiation (AVIF / WebP)
 *  - q_auto: perceptual automatic quality compression
 *  - c_limit,w_<width>: responsive downscaling without upscaling
 */
export function getOptimizedImageUrl(
  url: string | null | undefined,
  width: number,
): string {
  if (!url) return ''
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url
  }
  // Avoid double-transforming if transformations already exist
  if (/\/upload\/[^/]*(?:f_auto|q_auto|w_\d+)/.test(url)) {
    return url
  }

  return url.replace(
    '/upload/',
    `/upload/f_auto,q_auto,c_limit,w_${Math.round(width)}/`,
  )
}
