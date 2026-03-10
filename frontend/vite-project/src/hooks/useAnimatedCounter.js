import React, { useEffect, useState, useRef } from "react";

/**
 * Animated Counter Hook
 * Reusable hook for animated number counters
 */
export function useAnimatedCounter(end, duration = 1000) {
  const [count, setCount] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    let startTime;
    let animationFrame;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      
      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrame);
  }, [isVisible, end, duration]);

  return [count, ref];
}

/**
 * Page Container Component
 * Provides consistent page wrapper with animations and layout
 */
export default function PageContainer({
  children,
  className = "",
  maxWidth = "1400px",
  padding = true,
  animationDelay = 0,
}) {
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, animationDelay);

    return () => clearTimeout(timer);
  }, [animationDelay]);

  return (
    <div
      className={`page-container ${isLoaded ? "animate-fade-in" : ""} ${className}`}
      style={{
        maxWidth,
        padding: padding ? "24px" : "0",
        margin: "0 auto",
        opacity: isLoaded ? 1 : 0,
        transition: "opacity 0.4s ease",
      }}
    >
      {children}
    </div>
  );
}

/**
 * Section Container Component
 * For organizing page sections with consistent spacing
 */
export function SectionContainer({
  children,
  title,
  subtitle,
  icon,
  className = "",
  delay = 0,
}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={ref}
      className={`section-container ${isVisible ? "animate-slide-up" : ""} ${className}`}
      style={{
        marginBottom: "24px",
        opacity: isVisible ? 1 : 0,
        animationDelay: `${delay}ms`,
      }}
    >
      {(title || icon) && (
        <div className="section-header mb-4">
          {icon && <span className="section-icon mr-3">{icon}</span>}
          {title && <h2 className="section-title">{title}</h2>}
          {subtitle && <p className="section-subtitle">{subtitle}</p>}
        </div>
      )}
      <div className="section-content">{children}</div>
    </section>
  );
}

/**
 * Stats Grid Component
 * Grid layout for stat cards with consistent spacing
 */
export function StatsGrid({ children, className = "", columns = 4 }) {
  return (
    <div
      className={`stats-grid ${className}`}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fit, minmax(200px, 1fr))`,
        gap: "20px",
        marginBottom: "24px",
      }}
    >
      {children}
    </div>
  );
}

/**
 * Two Column Grid Component
 */
export function TwoColumnGrid({ children, className = "", leftWidth = "1fr", rightWidth = "1fr" }) {
  return (
    <div
      className={`two-column-grid ${className}`}
      style={{
        display: "grid",
        gridTemplateColumns: `${leftWidth} ${rightWidth}`,
        gap: "24px",
        marginBottom: "24px",
      }}
    >
      {children}
    </div>
  );
}

/**
 * Card Grid Component
 * Flexible grid for card layouts
 */
export function CardGrid({
  children,
  className = "",
  minWidth = "350px",
  gap = "24px",
}) {
  return (
    <div
      className={`card-grid ${className}`}
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(auto-fill, minmax(${minWidth}, 1fr))`,
        gap,
      }}
    >
      {children}
    </div>
  );
}

/**
 * Skeleton Loading Component
 * For loading states
 */
export function SkeletonCard({ className = "" }) {
  return (
    <div className={`skeleton-wrapper ${className}`}>
      <div className="flex items-center gap-4 mb-4">
        <div className="skeleton-circle"></div>
        <div className="flex-1">
          <div className="skeleton-line short"></div>
        </div>
      </div>
      <div className="skeleton-line medium"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line short"></div>
    </div>
  );
}

/**
 * Loading Grid Component
 * Shows skeleton cards while loading
 */
export function LoadingGrid({ count = 4, className = "" }) {
  return (
    <StatsGrid className={className}>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </StatsGrid>
  );
}

/**
 * Empty State Component
 */
export function EmptyState({
  icon = "📭",
  title = "No Data",
  description = "There is no data to display",
  action,
  className = "",
}) {
  return (
    <div className={`empty-state ${className}`}>
      <div className="empty-state-icon">{icon}</div>
      <div className="empty-state-title">{title}</div>
      <div className="empty-state-description">{description}</div>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/**
 * Glass Card Component
 * Card with glassmorphism effect
 */
export function GlassCard({ children, className = "", hoverEffect = true }) {
  return (
    <div
      className={`glass-card ${hoverEffect ? "hover:scale-[1.02] transition-transform" : ""} ${className}`}
    >
      {children}
    </div>
  );
}

/**
 * Gradient Border Card Component
 */
export function GradientBorderCard({ children, className = "" }) {
  return (
    <div className={`gradient-border ${className}`}>
      <div className="p-6">{children}</div>
    </div>
  );
}
