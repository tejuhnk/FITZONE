const PADDING_CLASSES = {
  none: '',
  md: 'p-6',
  lg: 'p-8',
};

export default function Card({
  children,
  variant = 'elevated',
  padding = 'lg',
  highlighted = false,
  as: Component = 'article',
  className = '',
  ...props
}) {
  const surfaceClass =
    variant === 'nested' ? 'bg-surface' : 'bg-surface-container';
  const borderClass = highlighted ? 'border border-primary' : 'border border-outline';
  const padClass = PADDING_CLASSES[padding] ?? PADDING_CLASSES.lg;

  return (
    <Component
      className={`${surfaceClass} ${borderClass} rounded-md ${padClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </Component>
  );
}
