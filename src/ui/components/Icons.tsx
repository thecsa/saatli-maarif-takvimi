interface IconProps {
  size?: number;
}

const baseProps = (size: number) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true as const,
});

export function IconSpeakerOn({ size = 14 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7" />
      <path d="M18.8 5.5a9.2 9.2 0 0 1 0 13" />
    </svg>
  );
}

export function IconSpeakerOff({ size = 14 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M11 5 6 9H3v6h3l5 4V5z" />
      <line x1="22" y1="9" x2="16" y2="15" />
      <line x1="16" y1="9" x2="22" y2="15" />
    </svg>
  );
}

export function IconFlip({ size = 14 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M3 12a9 9 0 0 1 15.3-6.3L21 8" />
      <path d="M21 3v5h-5" />
      <path d="M21 12a9 9 0 0 1-15.3 6.3L3 16" />
      <path d="M3 21v-5h5" />
    </svg>
  );
}

export function IconScissors({ size = 14 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <circle cx="6" cy="6" r="2.7" />
      <circle cx="6" cy="18" r="2.7" />
      <line x1="20" y1="4" x2="8.1" y2="15.9" />
      <line x1="14.4" y1="14.4" x2="20" y2="20" />
      <line x1="8.1" y1="8.1" x2="12" y2="12" />
    </svg>
  );
}

export function IconStar({ size = 14, filled = false }: IconProps & { filled?: boolean }) {
  return (
    <svg {...baseProps(size)} fill={filled ? 'currentColor' : 'none'}>
      <polygon points="12 2.8 14.9 8.7 21.4 9.6 16.7 14.2 17.8 20.6 12 17.5 6.2 20.6 7.3 14.2 2.6 9.6 9.1 8.7 12 2.8" />
    </svg>
  );
}

export function IconPencil({ size = 13 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}

export function IconBox({ size = 14 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M21 8v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8" />
      <rect x="2" y="4" width="20" height="4" rx="1" />
      <line x1="10" y1="12" x2="14" y2="12" />
    </svg>
  );
}

export function IconDownload({ size = 13 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M12 3v12" />
      <path d="m7 10 5 5 5-5" />
      <path d="M4 20h16" />
    </svg>
  );
}

export function IconUpload({ size = 13 }: IconProps) {
  return (
    <svg {...baseProps(size)}>
      <path d="M12 15V3" />
      <path d="m7 8 5-5 5 5" />
      <path d="M4 20h16" />
    </svg>
  );
}
