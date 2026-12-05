import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function InputField({
  label,
  id,
  type = 'text',
  icon: Icon,
  error,
  className = '',
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const resolvedType = isPassword && showPassword ? 'text' : type;

  const leftPad = Icon ? 'pl-11' : 'pl-4';
  const rightPad = isPassword ? 'pr-12' : 'pr-4';
  const borderClass = error
    ? 'border-error focus:border-error focus:ring-error'
    : 'border-outline focus:border-primary focus:ring-primary';

  return (
    <label htmlFor={id} className={`flex flex-col gap-2 ${className}`.trim()}>
      {label && (
        <span className="font-body text-label-md text-on-surface">{label}</span>
      )}
      <div className="relative flex items-center">
        {Icon && (
          <Icon
            className="w-4 h-4 absolute left-3.5 text-on-surface-variant pointer-events-none"
            aria-hidden="true"
          />
        )}
        <input
          id={id}
          type={resolvedType}
          className={`w-full bg-surface border ${borderClass} focus:ring-1 rounded ${leftPad} ${rightPad} py-3 text-body-md text-on-surface placeholder-on-surface-variant transition-colors duration-state-change focus:outline-none`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-3 text-on-surface-variant hover:text-on-surface p-1 rounded transition-colors duration-state-change"
          >
            {showPassword ? (
              <EyeOff className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Eye className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
      {error && (
        <span className="font-body text-label-md text-on-error-container">
          {error}
        </span>
      )}
    </label>
  );
}
