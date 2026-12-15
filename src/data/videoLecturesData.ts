export interface VideoEntry {
  id: string;
  lectureNumber?: number;
  title: string;
  embedUrl: string;
  watchUrl: string;
  kind: 'video' | 'playlist';
  isCustom?: boolean;
}

export const COURSE_LECTURES: VideoEntry[] = [
  {
    id: 'lec-01',
    lectureNumber: 1,
    title: 'Lecture 1',
    embedUrl: 'https://www.youtube.com/embed/0CmusPJe3hs',
    watchUrl: 'https://www.youtube.com/watch?v=0CmusPJe3hs&list=PLM6eiSweZQ0c&index=12',
    kind: 'video',
  },
  {
    id: 'lec-02',
    lectureNumber: 2,
    title: 'Lecture 2',
    embedUrl: 'https://www.youtube.com/embed/0AR05fcfJWU',
    watchUrl: 'https://www.youtube.com/watch?v=0AR05fcfJWU&list=PLM6eiSweZQ0c&index=11',
    kind: 'video',
  },
  {
    id: 'lec-03',
    lectureNumber: 3,
    title: 'Lecture 3',
    embedUrl: 'https://www.youtube.com/embed/cveml9uTRmE',
    watchUrl: 'https://www.youtube.com/watch?v=cveml9uTRmE&list=PLM6eiSweZQ0c&index=10',
    kind: 'video',
  },
  {
    id: 'lec-04',
    lectureNumber: 4,
    title: 'Lecture 4',
    embedUrl: 'https://www.youtube.com/embed/Fqm1TRU-5jY',
    watchUrl: 'https://www.youtube.com/watch?v=Fqm1TRU-5jY&list=PLM6eiSweZQ0c&index=9',
    kind: 'video',
  },
  {
    id: 'lec-05',
    lectureNumber: 5,
    title: 'Lecture 5',
    embedUrl: 'https://www.youtube.com/embed/eAsTrPzAt3M',
    watchUrl: 'https://www.youtube.com/watch?v=eAsTrPzAt3M&list=PLM6eiSweZQ0c&index=8',
    kind: 'video',
  },
  {
    id: 'lec-06',
    lectureNumber: 6,
    title: 'Lecture 6',
    embedUrl: 'https://www.youtube.com/embed/D7IPI3vXty8',
    watchUrl: 'https://www.youtube.com/watch?v=D7IPI3vXty8&list=PLM6eiSweZQ0c&index=7',
    kind: 'video',
  },
  {
    id: 'lec-07',
    lectureNumber: 7,
    title: 'Lecture 7',
    embedUrl: 'https://www.youtube.com/embed/6-dbEX0aDBI',
    watchUrl: 'https://www.youtube.com/watch?v=6-dbEX0aDBI&list=PLM6eiSweZQ0c&index=6',
    kind: 'video',
  },
  {
    id: 'lec-08',
    lectureNumber: 8,
    title: 'Lecture 8',
    embedUrl: 'https://www.youtube.com/embed/_jvT65GXcWA',
    watchUrl: 'https://www.youtube.com/watch?v=_jvT65GXcWA&list=PLM6eiSweZQ0c&index=5',
    kind: 'video',
  },
  {
    id: 'lec-09',
    lectureNumber: 9,
    title: 'Lecture 9',
    embedUrl: 'https://www.youtube.com/embed/Pt7EX5u2Ncc',
    watchUrl: 'https://www.youtube.com/watch?v=Pt7EX5u2Ncc&list=PLM6eiSweZQ0c&index=4',
    kind: 'video',
  },
  {
    id: 'lec-10',
    lectureNumber: 10,
    title: 'Lecture 10',
    embedUrl: 'https://www.youtube.com/embed/lpXVNYXfk8U',
    watchUrl: 'https://www.youtube.com/watch?v=lpXVNYXfk8U&list=PLM6eiSweZQ0c&index=3',
    kind: 'video',
  },
  {
    id: 'lec-11',
    lectureNumber: 11,
    title: 'Lecture 11',
    embedUrl: 'https://www.youtube.com/embed/DYTgSJyM3QU',
    watchUrl: 'https://www.youtube.com/watch?v=DYTgSJyM3QU&list=PLM6eiSweZQ0c&index=2',
    kind: 'video',
  },
  {
    id: 'lec-12',
    lectureNumber: 12,
    title: 'Lecture 12',
    embedUrl: 'https://www.youtube.com/embed/XWrfbXClf_k',
    watchUrl: 'https://www.youtube.com/watch?v=XWrfbXClf_k&list=PLM6eiSweZQ0c&index=1',
    kind: 'video',
  },
];

// Maps each of the 21 Rust Book chapters to one of the 12 provided lecture videos.
// Users can also assign or replace a chapter's video directly in The Book reader.
export const CHAPTER_DEFAULT_LECTURE: Record<number, number> = {
  1: 1,
  2: 2,
  3: 3,
  4: 6,
  5: 8,
  6: 10,
  7: 5,
  8: 11,
  9: 11,
  10: 12,
  11: 4,
  12: 9,
  13: 12,
  14: 5,
  15: 7,
  16: 12,
  17: 12,
  18: 8,
  19: 10,
  20: 7,
  21: 12,
};

export function getLectureForChapter(chapterNum: number): VideoEntry {
  const lectureNum = CHAPTER_DEFAULT_LECTURE[chapterNum] || 1;
  return (
    COURSE_LECTURES.find((lec) => lec.lectureNumber === lectureNum) ||
    COURSE_LECTURES[0]
  );
}

export function extractVideoId(embedUrl: string): string | null {
  const match = embedUrl.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

export function parseYouTubeUrl(rawUrl: string): {
  kind: 'playlist' | 'video';
  id: string;
  embedUrl: string;
  watchUrl: string;
  isLikelyTruncatedPlaylist: boolean;
} | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const normalized = trimmed.startsWith('http')
      ? trimmed
      : `https://${trimmed}`;
    const url = new URL(normalized);
    const vParam = url.searchParams.get('v');
    const listParam = url.searchParams.get('list');

    if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
      return {
        kind: 'video',
        id: vParam,
        embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(vParam)}`,
        watchUrl: normalized,
        isLikelyTruncatedPlaylist: false,
      };
    }

    if (url.hostname.includes('youtu.be')) {
      const shortId = url.pathname.replace('/', '').trim();
      if (/^[a-zA-Z0-9_-]{11}$/.test(shortId)) {
        return {
          kind: 'video',
          id: shortId,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(shortId)}`,
          watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(shortId)}`,
          isLikelyTruncatedPlaylist: false,
        };
      }
    }

    if (url.pathname.startsWith('/embed/')) {
      const embedId = url.pathname.replace('/embed/', '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(embedId)) {
        return {
          kind: 'video',
          id: embedId,
          embedUrl: `https://www.youtube.com/embed/${encodeURIComponent(embedId)}`,
          watchUrl: `https://www.youtube.com/watch?v=${encodeURIComponent(embedId)}`,
          isLikelyTruncatedPlaylist: false,
        };
      }
    }

    if (listParam && /^[a-zA-Z0-9_-]+$/.test(listParam)) {
      const isShortPl = listParam.startsWith('PL') && listParam.length < 24;
      return {
        kind: 'playlist',
        id: listParam,
        embedUrl: `https://www.youtube.com/embed/videoseries?list=${encodeURIComponent(listParam)}`,
        watchUrl: `https://www.youtube.com/playlist?list=${encodeURIComponent(listParam)}`,
        isLikelyTruncatedPlaylist: isShortPl,
      };
    }
  } catch {
    return null;
  }

  return null;
}
