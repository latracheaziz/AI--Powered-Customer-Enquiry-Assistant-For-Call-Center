import './Badge.css';

export default function Badge({ children, variant = 'primary', size = 'md', dot = false }) {
  return (
    <span className={`badge-pill badge-pill--${variant} badge-pill--${size}`}>
      {dot && <span className="badge-pill-dot" />}
      {children}
    </span>
  );
}
