import { AlertCircle } from 'lucide-react';
import Button from './Button.jsx';

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="bg-error-container border border-error rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3 text-on-error-container">
        <AlertCircle className="w-5 h-5 shrink-0 text-error" aria-hidden="true" />
        <p className="font-body text-body-md">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
