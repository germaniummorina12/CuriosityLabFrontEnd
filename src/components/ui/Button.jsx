import Icon from './Icon';

/**
 * variant: 'primary' (filled amber) | 'secondary' (ink outline) | 'ghost' (text only)
 */
export default function Button({
  variant = 'secondary',
  icon,
  children,
  type = 'button',
  className = '',
  ...rest
}) {
  return (
    <button type={type} className={`btn btn--${variant} ${className}`} {...rest}>
      {icon && <Icon name={icon} />}
      {children && <span>{children}</span>}
    </button>
  );
}
