/**
 * Reusable button. variant: primary | secondary | danger | ghost
 * size: md (default) | sm
 */
const BASE =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border border-transparent font-medium transition-colors disabled:cursor-not-allowed disabled:pointer-events-none disabled:opacity-55';

const VARIANTS = {
  primary: 'bg-accent text-accent-ink hover:enabled:bg-accent-hover',
  secondary: 'bg-surface border-border-strong text-ink hover:enabled:bg-surface-sunken',
  danger: 'bg-danger-soft text-danger hover:enabled:bg-danger-hover',
  ghost: 'bg-transparent text-ink-soft hover:enabled:bg-surface-sunken hover:enabled:text-ink',
};

const SIZES = {
  md: 'px-3.5 py-2.5 text-[13.5px]',
  sm: 'px-2.5 py-1.5 text-[12.5px]',
};

export default function Button({ variant = 'primary', size = 'md', className = '', ...props }) {
  const classes = [BASE, VARIANTS[variant], SIZES[size], className].filter(Boolean).join(' ');
  return <button className={classes} {...props} />;
}
