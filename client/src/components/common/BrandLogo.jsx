import { Link } from 'react-router-dom';
import { Dumbbell } from 'lucide-react';

export default function BrandLogo({ showTagline = true, size = 'md', to = '/' }) {
  const boxClass = size === 'sm' ? 'w-9 h-9' : 'w-10 h-10';
  const iconClass = size === 'sm' ? 'w-5 h-5' : 'w-5 h-5';

  const content = (
    <div className="flex items-center gap-3">
      <div
        className={`${boxClass} rounded bg-primary flex items-center justify-center text-on-primary shrink-0`}
      >
        <Dumbbell className={iconClass} aria-hidden="true" />
      </div>
      <div className="flex flex-col">
        <span className="font-headline text-headline-sm text-on-surface tracking-tight leading-none">
          FITZONE
        </span>
        {showTagline && (
          <span className="font-body text-label-sm text-primary uppercase mt-1 leading-none">
            Train Hard. Stay Strong.
          </span>
        )}
      </div>
    </div>
  );

  if (!to) {
    return content;
  }

  return (
    <Link
      to={to}
      className="inline-flex items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
    >
      {content}
    </Link>
  );
}
