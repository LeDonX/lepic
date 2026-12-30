import type { ReactElement } from 'react';

// Local 24 px line artwork shared by gallery controls.
const paths = {
  alert: 'M12 9v4m0 4h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z',
  back: 'm12 19-7-7 7-7M5 12h14',
  check: 'm20 6-11 11-5-5',
  close: 'm18 6-12 12M6 6l12 12',
  down: 'm6 9 6 6 6-6',
  left: 'm15 18-6-6 6-6',
  right: 'm9 18 6-6-6-6',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3',
  exitFullscreen:
    'M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3',
  external: 'M14 5h5v5m0-5-9 9m-4-5H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-1',
  folder: 'M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  fullscreen:
    'M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3',
  info: 'M12 16v-4m0-4h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  pause: 'M9 6v12M15 6v12',
  play: 'm8 5 11 7-11 7z',
  plus: 'M12 5v14M5 12h14',
  queue: 'M4 5h16v10H4zM8 19h8',
  refresh: 'M21 12a9 9 0 1 1-2.64-6.36M21 3v6h-6',
  search: 'M16 16l5 5m-3-10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  star: 'M12 2.2c.4 0 .7.25.9.65l2.2 5.1c.15.35.45.55.85.6l5.6.6c.8.1 1 .85.4 1.4l-4.25 3.75c-.3.25-.4.6-.3 1l1.25 5.5c.18.78-.45 1.3-1.15.95l-4.85-2.9c-.4-.2-.75-.2-1.15 0l-5 2.9c-.7.4-1.35-.2-1.18-.95l1.18-5.45c.12-.4 0-.75-.3-1l-4.15-3.75c-.6-.55-.4-1.3.4-1.4l5.6-.6c.4-.05.7-.25.85-.6l2.2-5.1c.2-.4.5-.65.9-.65Z',
  trash: 'M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6h14m-9 5v6m4-6v6'
} as const;

export function Icon({
  name,
  filled = false
}: {
  name: keyof typeof paths;
  filled?: boolean;
}): ReactElement {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={paths[name]} />
    </svg>
  );
}
