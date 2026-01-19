import React from 'react';

export interface IconProps {
  size?: number;
  color?: string;
  className?: string;
}

export const HitchIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20V8M12 8L8 12M12 8L16 12" />
    <circle cx="12" cy="20" r="1.5" fill={color} />
  </svg>
);

export const FlatIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 20V17M8 17H18M15 14L18 17L15 20" />
  </svg>
);

export const SlantIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 20V14M16 14L6 6M10 6L6 6L6 10" />
  </svg>
);

export const ComebackIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20V6M12 6L18 12" />
  </svg>
);

export const CurlIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 20V8C14 8 14 5 10 5M10 5L13 2M10 5L13 8" />
  </svg>
);

export const OutIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 20V10M8 10H18M15 7L18 10L15 13" />
  </svg>
);

export const DigIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M16 20V10M16 10H6M9 7L6 10L9 13" />
  </svg>
);

export const CornerIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 20V12M10 12L18 4M14 4H18V8" />
  </svg>
);

export const PostIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 20V12M14 12L6 4M6 8V4H10" />
  </svg>
);

export const GoIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 20V4M8 8L12 4L16 8" />
  </svg>
);

export const WheelIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M8 20C8 20 8 16 14 16H18V8M15 5L18 8L21 5" />
  </svg>
);

export const SwingIcon: React.FC<IconProps> = ({ size = 24, color = 'currentColor', className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 16C6 16 10 20 18 16M15 13L18 16L15 19" />
  </svg>
);

export const ROUTE_ICONS: Record<string, React.FC<IconProps>> = {
  hitch: HitchIcon,
  flat: FlatIcon,
  slant: SlantIcon,
  comeback: ComebackIcon,
  curl: CurlIcon,
  out: OutIcon,
  dig: DigIcon,
  corner: CornerIcon,
  post: PostIcon,
  go: GoIcon,
  wheel: WheelIcon,
  swing: SwingIcon
};

export const getRouteIcon = (iconId: string): React.FC<IconProps> => ROUTE_ICONS[iconId] || GoIcon;
