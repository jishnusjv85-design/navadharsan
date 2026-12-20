// Frames bundled from the troupe's own YouTube channel (see src/assets/images).
const LOCAL_FRAMES = new Set([
  '1fnESRm7RoE', '2SqLncnj45Y', '5GoyUpYAbi8', 'EZYpX4kejqY', 'IUGN-zN1eF4', 'IpfW-liIrXo',
  'J_Dww1D9t0o', 'N8eepGvz-0Y', 'Q0p_9o3xdpk', 'UDwiB-6-7XE', 'UFWXPrra90Y', 'VPWbSjnpi58',
  'Yjodi96VAdc', 'bhyZyjQXBXg', 'gLmfzdpZolU', 'j4P1qDiQJTs',
]);

export function frame(id: string): string {
  return `/src/assets/images/real_yt_${id}.jpg`;
}

export function youtubeId(url: string): string | null {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/);
  return m ? m[1] : null;
}

/** Best still for a song: the bundled stage frame if we have it, else YouTube's own thumbnail. */
export function songThumb(youtubeUrl: string, fallback: string): string {
  const id = youtubeId(youtubeUrl || '');
  if (!id) return fallback;
  return LOCAL_FRAMES.has(id) ? frame(id) : `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
}
