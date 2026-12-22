import { SITE_CONFIG } from '../config/site';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'light' | 'navy';
}

export function BrandLogo({
  className = '',
  size = 'md',
  variant = 'light',
}: BrandLogoProps) {
  const sizeClass =
    size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-3xl sm:text-4xl' : 'text-2xl';
  const jeeColor = variant === 'navy' ? 'text-white' : 'text-[#0F1E3D]';
  const stickerShadow =
    variant === 'navy'
      ? 'shadow-[2px_2px_0_rgba(6,13,28,0.85)]'
      : 'shadow-[2px_2px_0_#0F1E3D]';
  const stickerPad = size === 'sm' ? 'px-1 py-0' : size === 'lg' ? 'px-2 py-0.5' : 'px-1.5 py-0.5';

  return (
    <span
      className={`inline-flex items-center gap-0.5 font-display font-extrabold tracking-tight leading-none whitespace-nowrap shrink-0 select-none ${sizeClass} ${className}`}
    >
      <span className={jeeColor}>{SITE_CONFIG.brandPrefix}</span>
      <span
        className={`inline-block -rotate-3 rounded-md border-[1.5px] border-[#0F1E3D] bg-[#FFB020] text-[#0F1E3D] ${stickerPad} ${stickerShadow}`}
      >
        {SITE_CONFIG.brandAccent}
      </span>
    </span>
  );
}
