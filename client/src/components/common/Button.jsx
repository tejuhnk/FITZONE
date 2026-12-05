import { Link } from 'react-router-dom';

const VARIANT_CLASSES = {
  primary:
    'bg-primary hover:bg-primary-hover text-on-primary border border-transparent',
  secondary:
    'bg-surface-container hover:bg-surface-container-high text-on-surface border border-outline',
  surface:
    'bg-surface-container-high hover:bg-outline text-on-surface border border-outline',
  icon:
    'w-10 h-10 p-0 bg-surface-container hover:bg-surface-container-high text-on-surface border border-outline',
};

const SIZE_CLASSES = {
  sm: 'px-4 py-2.5 text-label-lg',
  md: 'px-6 py-3 text-label-lg',
  lg: 'px-6 py-3.5 text-label-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  to,
  href,
  type = 'button',
  className = '',
  disabled = false,
  ...props
}) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 font-body rounded transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:pointer-events-none';

  const sizeClass = variant === 'icon' ? '' : SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const widthClass = fullWidth ? 'w-full' : '';
  const combined = `${baseClasses} ${VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary} ${sizeClass} ${widthClass} ${className}`.trim();

  if (to) {
    return (
      <Link to={to} className={combined} {...props}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={combined} {...props}>
        {children}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} className={combined} {...props}>
      {children}
    </button>
  );
}
