import BrandLogo from '../components/common/BrandLogo.jsx';

export default function AuthLayout({
  headline,
  subtitle,
  leftColsClass = 'lg:col-span-6',
  rightColsClass = 'lg:col-span-6',
  cardMaxWidthClass = 'max-w-md',
  children,
}) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-on-surface">
      <section
        className={`relative ${leftColsClass} min-h-[280px] lg:min-h-screen flex flex-col justify-between p-8 lg:p-14 border-b lg:border-b-0 lg:border-r border-outline overflow-hidden`}
      >
        <div className="absolute inset-0">
          <img
            src="/images/auth-visual.jpg"
            alt="Athlete preparing for a barbell lift at FITZONE"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/75 to-surface/40" />
        </div>

        <div className="relative z-10">
          <BrandLogo />
        </div>

        <div className="relative z-10 max-w-md flex flex-col gap-3 pt-12">
          <h1 className="font-display text-display-md-mobile lg:text-display-lg text-on-surface uppercase">
            {headline}
          </h1>
          <p className="font-body text-body-lg text-on-surface-variant text-pretty">
            {subtitle}
          </p>
        </div>
      </section>

      <main className={`${rightColsClass} flex items-center justify-center p-6 sm:p-10 lg:p-16 bg-surface`}>
        <div
          className={`w-full ${cardMaxWidthClass} bg-surface-container border border-outline rounded-md p-8 sm:p-10 flex flex-col gap-7`}
        >
          {children}
        </div>
      </main>
    </div>
  );
}
