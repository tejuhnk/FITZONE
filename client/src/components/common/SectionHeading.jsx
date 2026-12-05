export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className = '',
}) {
  const alignClasses =
    align === 'center' ? 'text-center max-w-2xl mx-auto items-center' : 'max-w-2xl';

  return (
    <div className={`flex flex-col gap-3 ${alignClasses} ${className}`.trim()}>
      {eyebrow && (
        <span className="font-body text-label-md text-primary uppercase">
          {eyebrow}
        </span>
      )}
      <h2 className="font-headline text-display-md-mobile lg:text-display-md text-on-surface uppercase text-balance">
        {title}
      </h2>
      {description && (
        <p className="font-body text-body-lg text-on-surface-variant text-pretty">
          {description}
        </p>
      )}
    </div>
  );
}
