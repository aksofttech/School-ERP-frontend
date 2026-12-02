import Skeleton from './Skeleton';

/**
 * Loader Component
 * Uses Skeleton placeholders instead of blocking spinners.
 */
interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  text?: string;
}

const sizeClasses = {
  sm: 'h-4 w-24',
  md: 'h-24 w-full max-w-md',
  lg: 'h-48 w-full',
};

export default function Loader({ size = 'md', className = '', text }: LoaderProps) {
  return (
    <div className={`flex flex-col items-center justify-center gap-3 w-full ${className}`}>
      <Skeleton className={`rounded-2xl ${sizeClasses[size]}`} />
      {text && <p className="text-xs font-medium text-slate-400">{text}</p>}
    </div>
  );
}
