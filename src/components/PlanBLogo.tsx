import clsx from 'clsx';

type PlanBLogoProps = {
  className?: string;
  /** أيقونة فقط بدون اسم الشركة */
  iconOnly?: boolean;
  /** للخلفيات الداكنة */
  variant?: 'light' | 'dark';
};

/**
 * شعار Plan B — خطوط معمارية ذهبية مع كلمة Plan B
 */
export default function PlanBLogo({
  className,
  iconOnly = false,
  variant = 'light',
}: PlanBLogoProps) {
  const stroke = variant === 'dark' ? '#faf8f3' : '#1c1917';
  const goldMid = '#c9a227';
  const goldDeep = '#876912';

  return (
    <div className={clsx('flex items-center gap-2.5', className)}>
      <svg
        viewBox="0 0 40 40"
        className="h-9 w-9 shrink-0"
        aria-hidden
      >
        <defs>
          <linearGradient id="planb-gold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#e8d48b" />
            <stop offset="50%" stopColor={goldMid} />
            <stop offset="100%" stopColor={goldDeep} />
          </linearGradient>
        </defs>
        {/* إطار معماري خفيف */}
        <rect
          x="4"
          y="4"
          width="32"
          height="32"
          rx="6"
          fill="none"
          stroke={stroke}
          strokeWidth="1.25"
          opacity={variant === 'dark' ? 0.9 : 0.35}
        />
        {/* أعمدة / واجهة */}
        <path
          d="M11 28V14h4v14h-4zm7 0V10h4v18h-4zm7 0V17h4v11h-4z"
          fill="url(#planb-gold)"
        />
        <path
          d="M9 28h23"
          stroke={goldDeep}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.85"
        />
      </svg>

      {!iconOnly && (
        <div className="flex flex-col items-start leading-none gap-0.5">
          <span
            className={clsx(
              'text-xl font-bold tracking-tight',
              variant === 'dark' ? 'text-white' : 'text-neutral-900'
            )}
          >
            Plan{' '}
            <span className="text-gold-600">B</span>
          </span>
          <span className="text-[11px] font-medium uppercase tracking-[0.18em] text-gold-600">
            عقارات
          </span>
        </div>
      )}
    </div>
  );
}
