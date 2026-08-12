import React from 'react';
import officialLogoImg from '../../assets/images/pardner_logo_official_1785806544033.jpg';

interface LogoProps {
  variant?: 'emblem' | 'horizontal' | 'stacked' | 'auto';
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  theme?: 'dark' | 'light';
  className?: string;
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'horizontal',
  size = 'md',
  theme = 'dark',
  className = '',
  showTagline = true,
}) => {
  const isLight = theme === 'light';
  const imageSrc = officialLogoImg || '/logo.jpg';

  // Size mappings for emblem
  const emblemSizes = {
    xs: 'w-6 h-6 border-amber-400/30',
    sm: 'w-8 h-8 border-amber-400/40',
    md: 'w-10 h-10 border-amber-400/50',
    lg: 'w-14 h-14 border-amber-400/60',
    xl: 'w-20 h-20 border-amber-400/70',
    '2xl': 'w-32 h-32 border-amber-400/80',
  };

  const titleSizes = {
    xs: 'text-xs',
    sm: 'text-sm sm:text-base',
    md: 'text-base sm:text-lg',
    lg: 'text-xl sm:text-2xl',
    xl: 'text-2xl sm:text-3xl',
    '2xl': 'text-4xl sm:text-5xl',
  };

  const taglineSizes = {
    xs: 'text-[8px]',
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-sm',
    '2xl': 'text-base',
  };

  if (variant === 'emblem') {
    return (
      <div className={`pcuk-emblem ${emblemSizes[size]} ${isLight ? 'border-emerald-700/40' : ''} ${className}`}>
        <img
          src={imageSrc}
          alt="Pardner Circle UK Official Emblem Logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-full"
        />
      </div>
    );
  }

  const isStacked = variant === 'stacked';

  return (
    <div className={`pcuk-header ${isStacked ? 'pcuk-stacked' : ''} ${isLight ? 'pcuk-light' : ''} ${className}`}>
      <div className={`pcuk-emblem ${emblemSizes[size]} ${isLight ? 'border-emerald-700/40' : ''}`}>
        <img
          src={imageSrc}
          alt="Pardner Circle UK Official Logo"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover rounded-full"
        />
      </div>

      <div className="pcuk-title-block">
        <h1 className={`pcuk-title ${titleSizes[size]}`}>
          Pardner Circle <span className="pcuk-title-highlight">UK</span>
        </h1>
        {showTagline && <div className="pcuk-divider" />}
        {showTagline && (
          <p className={`pcuk-tagline ${taglineSizes[size]}`}>
            UNITY • PROSPERITY • GROWTH • STRENGTH
          </p>
        )}
      </div>
    </div>
  );
};

