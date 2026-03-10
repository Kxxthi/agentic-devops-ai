import { motion } from "framer-motion";

export default function Badge({ label, type = "info", size = "sm" }) {
  const getBadgeStyles = () => {
    switch (type) {
      case 'success':
      case 'SUGGEST_ONLY':
      case 'AUTO_SAFE':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'warning':
      case 'INFO_ONLY':
        return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'error':
      case 'failed':
      case 'AUTO_RESTRICTED':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'info':
      case 'running':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'primary':
        return 'bg-indigo-100 text-indigo-700 border-indigo-200';
      case 'secondary':
      case 'purple':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'teal':
        return 'bg-teal-100 text-teal-700 border-teal-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-sm'
  };

  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      className={`
        inline-flex items-center gap-1 font-medium rounded-full border
        ${getBadgeStyles()}
        ${sizeClasses[size]}
      `}
    >
      {type === 'error' || type === 'failed' ? (
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
      ) : type === 'success' ? (
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
      ) : type === 'warning' ? (
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
      ) : type === 'running' || type === 'info' ? (
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
      ) : null}
      {label}
    </motion.span>
  );
}
