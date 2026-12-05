import { CheckCircle2 } from 'lucide-react';
import Card from '../common/Card.jsx';
import Button from '../common/Button.jsx';
import StatusBadge from '../common/StatusBadge.jsx';

export default function PlanCard({
  durationLabel,
  name,
  description,
  priceDisplay = '₹[PRICE]',
  features = [],
  highlighted = false,
  badgeText,
  ctaLabel = 'Choose Plan',
  ctaTo = '/plans',
  variant = 'nested',
}) {
  return (
    <Card
      variant={variant}
      highlighted={highlighted}
      className="h-full flex flex-col justify-between gap-8 transition-colors duration-state-change hover:border-primary/70"
    >
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-body text-label-md uppercase ${
                highlighted ? 'text-primary' : 'text-on-surface-variant'
              }`}
            >
              {durationLabel}
            </span>
            {badgeText && <StatusBadge tone="primary">{badgeText}</StatusBadge>}
          </div>
          <h3 className="font-headline text-headline-md text-on-surface">{name}</h3>
          {description && (
            <p className="font-body text-body-md text-on-surface-variant">
              {description}
            </p>
          )}
          <div className="pt-2">
            <span className="font-headline text-display-md-mobile lg:text-display-md text-on-surface tabular-nums">
              {priceDisplay}
            </span>
          </div>
        </header>

        <ul className="flex flex-col gap-3 border-t border-outline pt-6">
          {features.map((feature) => (
            <li key={feature} className="flex items-center gap-3 text-body-md text-on-surface">
              <CheckCircle2 className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      <footer>
        <Button variant={highlighted ? 'primary' : 'surface'} fullWidth to={ctaTo}>
          {ctaLabel}
        </Button>
      </footer>
    </Card>
  );
}
