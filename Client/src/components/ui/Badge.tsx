interface BadgeProps {
  children: React.ReactNode;
  variant?: 'primary' | 'accent' | 'surface';
  className?: string;
}

export default function Badge({ children, variant = 'surface', className = '' }: BadgeProps) {
  const variants = {
    primary: 'bg-primary-container text-primary-fixed-dim',
    accent: 'bg-on-tertiary-container text-white',
    surface: 'bg-surface-container-high text-on-surface',
  };
  return (
    <span className={`px-3 py-1 rounded-md text-[10px] font-bold tracking-widest uppercase ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
}
