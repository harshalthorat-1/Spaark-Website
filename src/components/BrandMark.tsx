import React from 'react';

interface BrandMarkProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  tone?: 'dark' | 'light';
}

export const SparkleGlyph: React.FC<{ className?: string; size?: number; color?: string }> = ({
  className = '',
  size = 18,
  color = 'currentColor',
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    className={className}
    style={{
      display: 'inline-block',
      flexShrink: 0,
    }}
  >
    <path
      d="M12 1.5L14.3 9.7L22.5 12L14.3 14.3L12 22.5L9.7 14.3L1.5 12L9.7 9.7L12 1.5Z"
      fill={color}
    />
  </svg>
);

export const BrandMark: React.FC<BrandMarkProps> = ({
  className = '',
  size = 'md',
  tone = 'dark',
}) => {
  const fontSize = size === 'sm' ? '18px' : size === 'lg' ? '28px' : '21px';
  const sparkleSize = size === 'sm' ? 14 : size === 'lg' ? 22 : 16;
  const textColor = tone === 'light' ? 'var(--ht-paper)' : 'var(--ht-ink)';
  const sparkleColor = tone === 'light' ? 'var(--ht-lime)' : 'var(--ht-grass)';

  return (
    <span
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '7px',
        color: textColor,
        fontFamily: 'var(--font-display)',
        fontWeight: 800,
        fontStretch: '75%',
        fontSize,
        letterSpacing: '-0.02em',
        lineHeight: 1,
      }}
    >
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'spaark-sparkle-breathe 4.2s ease-in-out infinite',
        }}
      >
        <SparkleGlyph size={sparkleSize} color={sparkleColor} />
      </span>
      <span>SPAARK</span>
    </span>
  );
};
