const TONE_CLASSES = {
  primary: 'bg-primary text-on-primary',
  success: 'bg-success-container text-on-success-container',
  warning: 'bg-warning-container text-on-warning-container',
  error: 'bg-error-container text-on-error-container',
  neutral: 'bg-surface-container-high text-on-surface-variant border border-outline',
};

export default function StatusBadge({ children, tone = 'primary', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-3 py-1 rounded-full font-body text-label-sm uppercase ${TONE_CLASSES[tone] || TONE_CLASSES.primary} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
