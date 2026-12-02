import Skeleton from './Skeleton';

/**
 * Skeleton Placeholder Component (replaces legacy spinner usage cleanly)
 */
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'h-4 w-20',
    md: 'h-16 w-full max-w-sm',
    lg: 'h-36 w-full',
  };

  return <Skeleton className={`rounded-xl ${sizeClasses[size]} ${className}`} />;
}
