import { forwardRef, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon, type IconName } from './Icon';

type Variant = 'primary' | 'secondary' | 'ghost' | 'light';
type Size = 'sm' | 'md' | 'lg';

interface BaseProps {
  variant?: Variant;
  size?: Size;
  icon?: IconName;
  iconSide?: 'left' | 'right';
  children: ReactNode;
  className?: string;
  fullWidth?: boolean;
}

interface ButtonAsButton extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  to?: undefined;
  href?: undefined;
}

interface ButtonAsLink extends BaseProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'> {
  to: string;
  href?: undefined;
}

interface ButtonAsExternal extends BaseProps, Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href'> {
  href: string;
  to?: undefined;
}

export type ButtonProps = ButtonAsButton | ButtonAsLink | ButtonAsExternal;

const sizeClasses: Record<Size, string> = {
  sm: 'btn--sm',
  md: '',
  lg: 'btn--lg',
};

export const Button = forwardRef<HTMLButtonElement | HTMLAnchorElement, ButtonProps>(
  function Button(props, ref) {
    const { variant = 'primary', size = 'md', icon, iconSide = 'right', className = '', fullWidth, children } = props;
    const cls = [
      'btn',
      `btn--${variant}`,
      sizeClasses[size],
      fullWidth ? 'btn--block' : '',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    const inner = (
      <>
        {icon && iconSide === 'left' && <Icon name={icon} size={18} />}
        <span>{children}</span>
        {icon && iconSide === 'right' && <Icon name={icon} size={18} />}
      </>
    );

    if ('to' in props && props.to !== undefined) {
      const { to, variant: _v, size: _s, icon: _i, iconSide: _is, fullWidth: _fw, className: _c, children: _ch, ...rest } = props;
      return (
        <Link to={to} className={cls} ref={ref as React.Ref<HTMLAnchorElement>} {...rest}>
          {inner}
        </Link>
      );
    }

    if ('href' in props && props.href !== undefined) {
      const { href, variant: _v, size: _s, icon: _i, iconSide: _is, fullWidth: _fw, className: _c, children: _ch, ...rest } = props;
      return (
        <a href={href} className={cls} ref={ref as React.Ref<HTMLAnchorElement>} {...rest}>
          {inner}
        </a>
      );
    }

    const { to: _to, ...rest } = props as ButtonAsButton;
    // Strip BaseProps already consumed
    const { variant: _v2, size: _s2, icon: _i2, iconSide: _is2, fullWidth: _fw2, className: _c2, children: _ch2, ...buttonRest } = rest;
    return (
      <button className={cls} ref={ref as React.Ref<HTMLButtonElement>} {...buttonRest}>
        {inner}
      </button>
    );
  },
);
