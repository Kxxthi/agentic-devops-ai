import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, Check } from 'lucide-react';

const Input = forwardRef(({
  type = 'text',
  label,
  placeholder,
  value,
  onChange,
  error,
  success,
  disabled = false,
  required = false,
  icon: Icon,
  iconPosition = 'left',
  className = '',
  ...props
}, ref) => {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';
  const inputType = isPassword ? (showPassword ? 'text' : 'password') : type;

  const baseClasses = `
    w-full px-4 py-3 bg-white border rounded-xl text-slate-900
    placeholder:text-slate-400 transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-offset-0
    disabled:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60
  `;

  const stateClasses = error
    ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
    : success
    ? 'border-emerald-300 focus:border-emerald-500 focus:ring-emerald-100'
    : 'border-slate-200 focus:border-primary focus:ring-primary/10';

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && iconPosition === 'left' && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            <Icon size={18} />
          </div>
        )}
        <input
          ref={ref}
          type={inputType}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          className={`
            ${baseClasses}
            ${stateClasses}
            ${Icon && iconPosition === 'left' ? 'pl-12' : ''}
            ${isPassword || error || success ? 'pr-12' : ''}
          `}
          {...props}
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {error && <AlertCircle size={18} className="text-red-500" />}
          {success && !error && <Check size={18} className="text-emerald-500" />}
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="text-slate-400 hover:text-slate-600 transition-colors"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          )}
        </div>
      </div>
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1.5 text-sm text-red-500"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

// Textarea Component
export const Textarea = forwardRef(({
  label,
  placeholder,
  value,
  onChange,
  error,
  disabled = false,
  required = false,
  rows = 4,
  resize = true,
  className = '',
  ...props
}, ref) => {
  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <textarea
        ref={ref}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        required={required}
        rows={rows}
        className={`
          w-full px-4 py-3 bg-white border rounded-xl text-slate-900
          placeholder:text-slate-400 transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-offset-0
          disabled:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60
          ${resize ? 'resize-y' : 'resize-none'}
          ${error
            ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
            : 'border-slate-200 focus:border-primary focus:ring-primary/10'
          }
        `}
        {...props}
      />
      {error && (
        <motion.p
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-1.5 text-sm text-red-500"
        >
          {error}
        </motion.p>
      )}
    </div>
  );
});

Textarea.displayName = 'Textarea';

// Checkbox Component
export const Checkbox = forwardRef(({
  label,
  checked,
  onChange,
  disabled = false,
  error,
  className = '',
  ...props
}, ref) => {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          ref={ref}
          type="checkbox"
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className={`
          w-5 h-5 border-2 rounded-md transition-all duration-200
          ${checked ? 'bg-primary border-primary' : 'bg-white border-slate-300'}
          ${error ? 'border-red-500' : ''}
          peer-focus:ring-2 peer-focus:ring-primary/20
        `}>
          <motion.div
            initial={false}
            animate={{ scale: checked ? 1 : 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </motion.div>
        </div>
      </div>
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </label>
  );
});

Checkbox.displayName = 'Checkbox';

// Radio Component
export const Radio = forwardRef(({
  label,
  name,
  value,
  checked,
  onChange,
  disabled = false,
  className = '',
  ...props
}, ref) => {
  return (
    <label className={`flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}>
      <div className="relative">
        <input
          ref={ref}
          type="radio"
          name={name}
          value={value}
          checked={checked}
          onChange={onChange}
          disabled={disabled}
          className="sr-only peer"
          {...props}
        />
        <div className="w-5 h-5 border-2 border-slate-300 rounded-full transition-all duration-200 peer-checked:border-primary">
          <motion.div
            initial={false}
            animate={{ scale: checked ? 1 : 0 }}
            transition={{ duration: 0.15 }}
            className="absolute inset-[3px] bg-primary rounded-full"
          />
        </div>
      </div>
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </label>
  );
});

Radio.displayName = 'Radio';

// Toggle/Switch Component
export const Toggle = forwardRef(({
  label,
  checked,
  onChange,
  disabled = false,
  size = 'md',
  className = '',
  ...props
}, ref) => {
  const sizes = {
    sm: { width: 9, height: 5, dot: 3 },
    md: { width: 11, height: 6, dot: 4 },
    lg: { width: 14, height: 7, dot: 5 },
  };

  const { width, height, dot } = sizes[size];

  return (
    <label className={`flex items-center gap-3 cursor-pointer ${disabled ? 'opacity-60 cursor-not-allowed' : ''} ${className}`}>
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onChange(!checked)}
        className={`
          relative inline-flex shrink-0 rounded-full transition-colors duration-200
          focus:outline-none focus:ring-2 focus:ring-primary/20
          ${checked ? 'bg-primary' : 'bg-slate-200'}
          ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}
        `}
        style={{ width: `${width * 4}px`, height: `${height * 4}px` }}
        {...props}
      >
        <span
          className={`
            absolute top-0.5 left-0.5 bg-white rounded-full shadow-md
            transition-transform duration-200 pointer-events-none
          `}
          style={{
            width: `${dot * 4}px`,
            height: `${dot * 4}px`,
            transform: checked ? `translateX(${width * 4 - dot * 4 - 4}px)` : 'translateX(0)',
          }}
        />
      </button>
      {label && <span className="text-sm text-slate-700">{label}</span>}
    </label>
  );
});

Toggle.displayName = 'Toggle';

// Form Group Component
export const FormGroup = ({ children, className = '' }) => (
  <div className={`space-y-1.5 ${className}`}>{children}</div>
);

// Form Label Component  
export const FormLabel = ({ children, required = false, className = '' }) => (
  <label className={`block text-sm font-medium text-slate-700 ${className}`}>
    {children}
    {required && <span className="text-red-500 ml-1">*</span>}
  </label>
);

// Form Error Component
export const FormError = ({ children, className = '' }) => (
  <AnimatePresence>
    {children && (
      <motion.p
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        className={`text-sm text-red-500 ${className}`}
      >
        {children}
      </motion.p>
    )}
  </AnimatePresence>
);

// Form Success Component
export const FormSuccess = ({ children, className = '' }) => (
  <AnimatePresence>
    {children && (
      <motion.p
        initial={{ opacity: 0, y: -5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        className={`text-sm text-emerald-500 ${className}`}
      >
        {children}
      </motion.p>
    )}
  </AnimatePresence>
);

export default Input;
