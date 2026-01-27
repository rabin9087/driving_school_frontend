import { Scissors } from 'lucide-react';
import { Link } from 'react-router-dom';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
}

export function Logo({ size = 'md', showText = true }: LogoProps) {
  const sizes = {
    sm: 'h-6 w-6',
    md: 'h-8 w-8',
    lg: 'h-10 w-10',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <Link to="/" className="flex items-center gap-2 group">
      <div className="relative">
        <div className="absolute inset-0 gradient-rose rounded-lg blur-sm opacity-50 group-hover:opacity-75 transition-opacity" />
        <div className="relative gradient-rose rounded-lg p-1.5">
          <Scissors className={`${sizes[size]} text-primary-foreground`} />
        </div>
      </div>
      {showText && (
        <span className={`font-display font-semibold ${textSizes[size]} text-foreground`}>
          Glam<span className="text-primary">Book</span>
        </span>
      )}
    </Link>
  );
}
