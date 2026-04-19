interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'dark' | 'light';
  showWordmark?: boolean;
}

export default function Logo({ size = 'md', variant = 'dark', showWordmark = true }: LogoProps) {
  const iconSize = size === 'sm' ? 22 : size === 'lg' ? 38 : 28;
  const textSize = size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-3xl' : 'text-2xl';
  const primary = variant === 'light' ? '#ffffff' : '#000000';
  const accent = '#447cff';

  return (
    <span className="inline-flex items-center gap-2">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Left petal */}
        <path
          d="M18 32 C18 32 4 26 4 14 C4 7 10 4 14 6 C16 7 18 10 18 14 Z"
          fill={primary}
          opacity="0.9"
        />
        {/* Right petal */}
        <path
          d="M18 32 C18 32 32 26 32 14 C32 7 26 4 22 6 C20 7 18 10 18 14 Z"
          fill={accent}
          opacity="0.85"
        />
        {/* Center stem dot */}
        <circle cx="18" cy="32" r="2" fill={primary} opacity="0.5" />
      </svg>

      {showWordmark && (
        <span
          className={`font-headline font-black tracking-tighter leading-none select-none ${textSize}`}
          style={{ color: primary }}
        >
          fable
        </span>
      )}
    </span>
  );
}
