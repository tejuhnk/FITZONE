import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Loading...', fullScreen = false }) {
  const wrapperClass = fullScreen
    ? 'min-h-screen bg-surface flex flex-col items-center justify-center gap-3 p-6'
    : 'flex flex-col items-center justify-center gap-3 py-12';

  return (
    <div className={wrapperClass} role="status" aria-live="polite">
      <Loader2 className="w-7 h-7 text-primary animate-spin" aria-hidden="true" />
      <span className="font-body text-body-md text-on-surface-variant">{label}</span>
    </div>
  );
}
