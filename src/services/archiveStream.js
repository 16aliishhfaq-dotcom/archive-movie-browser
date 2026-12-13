/**
 * Keep Archive.org media URLs direct so the browser can issue its own byte-range
 * requests without routing the video payload through a Worker.
 */
export function getArchiveStreamUrl(source) {
  return typeof source === 'string' ? source : '';
}

export function getArchiveDownloadUrl(source) {
  if (typeof source !== 'string' || !source.trim()) return '';
  try {
    const url = new URL(source);
    const host = url.hostname.toLowerCase();
    if (url.protocol === 'https:' && (host === 'archive.org' || host.endsWith('.archive.org'))) {
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts[0] === 'download' && parts[1]) url.searchParams.set('download', '1');
    }
    return url.toString();
  } catch {
    return '';
  }
}

export function isArchiveDownloadUrl(source) {
  try {
    const url = new URL(source);
    const host = url.hostname.toLowerCase();
    return url.protocol === 'https:' && (host === 'archive.org' || host.endsWith('.archive.org')) && url.pathname.startsWith('/download/');
  } catch {
    return false;
  }
}

export function isFmp4FileName(name) {
  if (typeof name !== 'string') return false;
  const filename = name.split(/[?#]/, 1)[0];
  const extension = filename.slice(filename.lastIndexOf('.') + 1).toLowerCase();
  return ['mp4', 'm4v', 'mpeg4'].includes(extension);
}
