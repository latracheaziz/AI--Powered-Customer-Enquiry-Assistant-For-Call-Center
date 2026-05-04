import './UICard.css';

export default function UICard({
  children,
  title,
  subtitle,
  action,
  className = '',
  glowing = false,
  padding = true,
}) {
  return (
    <div className={`ui-card ${glowing ? 'ui-card--glowing' : ''} ${className}`}>
      {(title || action) && (
        <div className="ui-card-header">
          <div>
            {title && <h3 className="ui-card-title">{title}</h3>}
            {subtitle && <p className="ui-card-subtitle">{subtitle}</p>}
          </div>
          {action && <div className="ui-card-action">{action}</div>}
        </div>
      )}
      <div className={`ui-card-body ${!padding ? 'ui-card-body--no-padding' : ''}`}>
        {children}
      </div>
    </div>
  );
}
