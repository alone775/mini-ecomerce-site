export const EmptyState = ({
  icon: Icon,
  title,
  description,
  action,
  variant = 'neutral',
}) => {
  const isError = variant === 'error';

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`mx-auto flex max-w-lg flex-col items-center rounded-2xl border px-6 py-12 text-center ${
        isError
          ? 'border-red-200 bg-red-50/70'
          : 'border-[#e6e4de] bg-white'
      }`}
    >
      {Icon && (
        <div
          className={`mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            isError
              ? 'bg-red-100 text-red-700'
              : 'bg-[#f3f2ee] text-[#5c5b57]'
          }`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      <h2 className="text-lg font-semibold text-[#1a1a1a]">{title}</h2>
      <p className="mt-1.5 text-sm leading-relaxed text-[#5c5b57]">
        {description}
      </p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
};
