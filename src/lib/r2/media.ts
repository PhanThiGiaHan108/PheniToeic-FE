const R2_PUBLIC_URL = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL || '').replace(
  /\/$/,
  ''
);

export function getMediaUrl(pathOrUrl: string | null | undefined): string {
  if (!pathOrUrl) return '';
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  const cleanPath = pathOrUrl.replace(/^\//, '');
  return R2_PUBLIC_URL ? `${R2_PUBLIC_URL}/${cleanPath}` : `/${cleanPath}`;
}
