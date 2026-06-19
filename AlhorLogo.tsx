interface AlhorLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  showSubtitle?: boolean;
  subtitle?: string;
  className?: string;
}

const sizeMap = {
  sm: { img: 28, text: 'text-lg', sub: 'text-[10px]' },
  md: { img: 36, text: 'text-xl', sub: 'text-xs' },
  lg: { img: 48, text: 'text-2xl', sub: 'text-sm' },
  xl: { img: 64, text: 'text-3xl', sub: 'text-base' },
};

export default function AlhorLogo({
  size = 'md',
  showText = true,
  showSubtitle = false,
  subtitle,
  className = '',
}: AlhorLogoProps) {
  const s = sizeMap[size];

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <div
        className="relative flex-shrink-0"
        style={{ width: s.img, height: s.img }}
      >
        {/* Glow ring */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(212,175,55,0.35) 0%, rgba(139,92,246,0.2) 50%, transparent 70%)',
            filter: 'blur(4px)',
          }}
        />
        <img
          src="https://d2xsxph8kpxj0f.cloudfront.net/310519663771409778/73H66mntKiHzVig85Sm7uQ/alhor-logo-4KaJGUMSHR7Tm2cH5LgDHM.webp"
          alt="الحر"
          width={s.img}
          height={s.img}
          className="relative z-10 object-contain drop-shadow-[0_0_8px_rgba(212,175,55,0.6)]"
          style={{ filter: 'drop-shadow(0 0 6px rgba(212,175,55,0.5)) drop-shadow(0 0 12px rgba(139,92,246,0.3))' }}
        />
      </div>

      {showText && (
        <div className="flex flex-col leading-none">
          <span
            className={`font-black ${s.text} font-cairo`}
            style={{
              background: 'linear-gradient(135deg, #D4AF37 0%, #F5D76E 40%, #B8860B 70%, #8B5CF6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              textShadow: 'none',
              filter: 'drop-shadow(0 0 8px rgba(212,175,55,0.4))',
            }}
          >
            الحر
          </span>
          {showSubtitle && (
            <span className={`${s.sub} text-muted-foreground font-medium mt-0.5`}>
              {subtitle || 'منصة التسويق الاجتماعي'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
