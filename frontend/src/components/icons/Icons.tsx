// SVG 아이콘 컴포넌트들 - 일관된 크기 관리 및 최적화된 스타일

interface IconProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
}

const sizeClasses = {
  xs: 'w-2.5 h-2.5',   // 10px (2.5 * 4px = 10px)
  sm: 'w-3 h-3',       // 12px (3 * 4px = 12px)
  md: 'w-3.5 h-3.5',   // 14px (3.5 * 4px = 14px)
  lg: 'w-4 h-4',       // 16px (4 * 4px = 16px)
  xl: 'w-5 h-5',       // 20px (5 * 4px = 20px)
};

// strokeWidth를 크기에 따라 동적으로 조절
const getStrokeWidth = (size: 'xs' | 'sm' | 'md' | 'lg' | 'xl'): number => {
  switch (size) {
    case 'xs': return 1.5;
    case 'sm': return 1.5;
    case 'md': return 1.5;
    case 'lg': return 1.5;
    case 'xl': return 2;
    default: return 1.5;
  }
};

export const HomeIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
  );
};

export const DashboardIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
};

export const DisplayIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
};

export const LoginIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
    </svg>
  );
};

export const LogoutIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
};

export const CheckIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
};

export const EyeIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      <path d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
    </svg>
  );
};

export const ParkingIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="currentColor" 
      viewBox="0 0 24 24"
    >
      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
    </svg>
  );
};

export const AreaIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
    </svg>
  );
};

export const BuildingIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
    </svg>
  );
};

export const LocationIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
      <path d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  );
};

export const EditIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
};

export const TrashIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
};

export const PlusIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 4v16m8-8H4" />
    </svg>
  );
};

export const CopyIcon = ({ className = '', size = 'sm' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
};

export const ArrowLeftIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M19 12H5M12 19l-7-7 7-7" />
    </svg>
  );
};

export const PhoneIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  );
};

export const ChevronLeftIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M15 18l-6-6 6-6" />
    </svg>
  );
};

export const ChevronRightIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 18l6-6-6-6" />
    </svg>
  );
};

export const UsersIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
};

export const ProfileIcon = ({ className = '', size = 'md' }: IconProps) => {
  const sizeClass = sizeClasses[size];
  const strokeWidth = getStrokeWidth(size);
  return (
    <svg 
      className={`${sizeClass} ${className}`} 
      fill="none" 
      stroke="currentColor" 
      viewBox="0 0 24 24" 
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
};


