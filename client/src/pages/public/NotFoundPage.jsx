import Card from '../../components/common/Card.jsx';
import Button from '../../components/common/Button.jsx';

export default function NotFoundPage() {
  return (
    <section className="py-24 px-6">
      <div className="max-w-lg mx-auto">
        <Card className="text-center flex flex-col items-center gap-5">
          <span className="font-body text-label-md text-primary uppercase">
            404 • Page Not Found
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            Route Not Found
          </h1>
          <p className="font-body text-body-md text-on-surface-variant">
            The page you requested does not exist or has been moved.
          </p>
          <Button variant="primary" to="/">
            Back to Home
          </Button>
        </Card>
      </div>
    </section>
  );
}
