import { useState, createContext, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Tab Context
const TabsContext = createContext(null);

const Tabs = ({
  defaultValue,
  value,
  onChange,
  children,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState(defaultValue);
  const currentValue = value !== undefined ? value : activeTab;

  const handleChange = (newValue) => {
    setActiveTab(newValue);
    onChange?.(newValue);
  };

  return (
    <TabsContext.Provider value={{ value: currentValue, onChange: handleChange }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

// Tab List
Tabs.List = ({
  children,
  className = '',
  variant = 'default',
}) => {
  const variants = {
    default: 'bg-slate-100 p-1 rounded-xl',
    border: 'border-b border-slate-200',
    pills: 'flex gap-2',
  };

  return (
    <div className={`${variants[variant]} ${className}`} role="tablist">
      {children}
    </div>
  );
};

// Tab Trigger
Tabs.Trigger = ({
  value,
  children,
  className = '',
  disabled = false,
}) => {
  const { value: activeValue, onChange } = useContext(TabsContext);
  const isActive = activeValue === value;

  const baseClasses = `
    flex-1 px-4 py-2.5 text-sm font-medium rounded-lg
    transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-primary/20
  `;

  const activeClasses = 'bg-white text-primary shadow-sm';
  const inactiveClasses = 'text-slate-500 hover:text-slate-700';
  const disabledClasses = 'opacity-50 cursor-not-allowed';

  return (
    <button
      role="tab"
      aria-selected={isActive}
      disabled={disabled}
      onClick={() => onChange(value)}
      className={`
        ${baseClasses}
        ${isActive ? activeClasses : inactiveClasses}
        ${disabled ? disabledClasses : ''}
        ${className}
      `}
    >
      {children}
    </button>
  );
};

// Tab Content
Tabs.Content = ({
  value,
  children,
  className = '',
}) => {
  const { value: activeValue } = useContext(TabsContext);

  return (
    <AnimatePresence mode="wait">
      {activeValue === value && (
        <motion.div
          role="tabpanel"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
};

// Accordion Component
const Accordion = ({
  items,
  allowMultiple = false,
  className = '',
}) => {
  const [openItems, setOpenItems] = useState(new Set());

  const toggleItem = (value) => {
    setOpenItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(value)) {
        newSet.delete(value);
      } else {
        if (!allowMultiple) {
          newSet.clear();
        }
        newSet.add(value);
      }
      return newSet;
    });
  };

  return (
    <div className={`space-y-3 ${className}`}>
      {items.map((item) => (
        <AccordionItem
          key={item.value}
          item={item}
          isOpen={openItems.has(item.value)}
          onToggle={() => toggleItem(item.value)}
        />
      ))}
    </div>
  );
};

const AccordionItem = ({ item, isOpen, onToggle }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-slate-50 transition-colors"
      >
        <span className="font-medium text-slate-900">{item.title}</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-slate-400"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.span>
      </button>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <div className="px-5 pb-4 text-slate-600 border-t border-slate-100 pt-4">
              {item.content}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Progress Component
const Progress = ({
  value = 0,
  max = 100,
  size = 'md',
  variant = 'primary',
  showLabel = false,
  className = '',
}) => {
  const percentage = Math.min(Math.max((value / max) * 100, 0), 100);

  const sizes = {
    sm: 'h-1',
    md: 'h-2',
    lg: 'h-3',
  };

  const variants = {
    primary: 'bg-primary',
    secondary: 'bg-secondary',
    success: 'bg-emerald-500',
    warning: 'bg-amber-500',
    error: 'bg-red-500',
  };

  return (
    <div className={className}>
      <div className={`w-full bg-slate-100 rounded-full overflow-hidden ${sizes[size]}`}>
        <motion.div
          className={`h-full rounded-full ${variants[variant]}`}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-1.5 text-xs text-slate-500">
          <span>{value}</span>
          <span>{max}</span>
        </div>
      )}
    </div>
  );
};

// Progress Circle (Circular Progress)
const ProgressCircle = ({
  value = 0,
  size = 120,
  strokeWidth = 8,
  variant = 'primary',
  showValue = true,
  className = '',
}) => {
  const percentage = Math.min(Math.max(value, 0), 100);
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (percentage / 100) * circumference;

  const variants = {
    primary: '#6366f1',
    secondary: '#14b8a6',
    success: '#10b981',
    warning: '#f59e0b',
    error: '#ef4444',
  };

  return (
    <div className={`relative inline-flex items-center justify-center ${className}`} style={{ width: size, height: size }}>
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Background Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth={strokeWidth}
        />
        {/* Progress Circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={variants[variant]}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            strokeDasharray: circumference,
          }}
        />
      </svg>
      {showValue && (
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <span className="text-2xl font-bold text-slate-900">{Math.round(percentage)}%</span>
        </motion.div>
      )}
    </div>
  );
};

// Avatar Component
const Avatar = ({
  src,
  alt = '',
  fallback,
  size = 'md',
  status,
  className = '',
}) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  };

  const statusSizes = {
    sm: 'w-2 h-2',
    md: 'w-2.5 h-2.5',
    lg: 'w-3 h-3',
    xl: 'w-4 h-4',
  };

  const statusColors = {
    online: 'bg-emerald-500',
    offline: 'bg-slate-400',
    busy: 'bg-red-500',
    away: 'bg-amber-500',
  };

  return (
    <div className={`relative inline-block ${className}`}>
      {src ? (
        <img
          src={src}
          alt={alt}
          className={`${sizes[size]} rounded-full object-cover ring-2 ring-white`}
        />
      ) : (
        <div className={`${sizes[size]} rounded-full bg-gradient-to-br from-primary to-violet-500 flex items-center justify-center text-white font-medium ring-2 ring-white`}>
          {fallback || alt?.charAt(0)?.toUpperCase() || '?'}
        </div>
      )}
      {status && (
        <span className={`absolute bottom-0 right-0 ${statusSizes[size]} ${statusColors[status]} rounded-full ring-2 ring-white`} />
      )}
    </div>
  );
};

// Avatar Group
Avatar.Group = ({ children, max = 4, className = '' }) => {
  const childArray = Array.isArray(children) ? children : [children];
  const visibleChildren = childArray.slice(0, max);
  const remaining = childArray.length - max;

  return (
    <div className={`flex -space-x-3 ${className}`}>
      {visibleChildren}
      {remaining > 0 && (
        <div className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center text-sm font-medium text-slate-600 ring-2 ring-white">
          +{remaining}
        </div>
      )}
    </div>
  );
};

// Tooltip Component
const Tooltip = ({
  content,
  children,
  position = 'top',
  className = '',
}) => {
  const [isVisible, setIsVisible] = useState(false);

  const positions = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 mr-2',
    right: 'left-full top-1/2 -translate-y-1/2 ml-2',
  };

  return (
    <div
      className={`relative inline-block ${className}`}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`absolute ${positions[position]} z-50 px-3 py-1.5 bg-slate-900 text-white text-xs rounded-lg whitespace-nowrap`}
          >
            {content}
            {/* Arrow */}
            <div className={`absolute w-2 h-2 bg-slate-900 transform rotate-45 ${
              position === 'top' ? 'top-full left-1/2 -translate-x-1/2 -mt-1' :
              position === 'bottom' ? 'bottom-full left-1/2 -translate-x-1/2 -mb-1' :
              position === 'left' ? 'left-full top-1/2 -translate-y-1/2 -ml-1' :
              'right-full top-1/2 -translate-y-1/2 -mr-1'
            }`} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export { Tabs, Accordion, Progress, ProgressCircle, Avatar, Tooltip };
export default Tabs;
