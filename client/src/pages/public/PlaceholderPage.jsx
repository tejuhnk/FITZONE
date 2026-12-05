import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';
import StatusBadge from '../../components/common/StatusBadge.jsx';

export default function PlaceholderPage({ title, phaseLabel }) {
  return (
    <section className="py-20 px-6">
      <div className="max-w-lg mx-auto">
        <Card className="flex flex-col items-start gap-5">
          <StatusBadge tone="neutral">{phaseLabel}</StatusBadge>
          <h1 className="font-headline text-headline-lg text-on-surface">{title}</h1>
          <p className="font-body text-body-md text-on-surface-variant">
            This route is registered in Phase 2 and will be implemented in {phaseLabel}.
          </p>
          <Button variant="primary" to="/">
            Return to Homepage
          </Button>
        </Card>
      </div>
    </section>
  );
}
