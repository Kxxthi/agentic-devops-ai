import { motion } from "framer-motion";

export default function Card({ 
  title, 
  children, 
  icon, 
  className = '',
  hoverEffect = true,
  gradient = false
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      whileHover={hoverEffect ? { y: -4, scale: 1.01 } : {}}
      className={`
        relative overflow-hidden
        bg-white/80 backdrop-blur-sm
        border border-slate-200/50
        rounded-2xl shadow-lg
        ${gradient ? 'bg-gradient-to-br from-white to-slate-50' : ''}
        ${hoverEffect ? 'hover:shadow-xl hover:border-primary/30 transition-all duration-300' : ''}
        ${className}
      `}
    >
      {/* Decorative gradient blob */}
      <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary/5 rounded-full blur-2xl" />
      <div className="absolute -bottom-10 -left-10 w-24 h-24 bg-secondary/5 rounded-full blur-2xl" />
      
      {title && (
        <div className="flex items-center gap-3 px-6 py-4 border-b border-slate-100">
          {icon && (
            <div className="p-2 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl">
              {icon}
            </div>
          )}
          <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
        </div>
      )}
      <div className="p-6 relative z-10">
        {children}
      </div>
    </motion.div>
  );
}
