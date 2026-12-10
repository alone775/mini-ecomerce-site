export const ProductSkeletonGrid = ({ count = 8 }) => {
  return (
    <div
      aria-busy="true"
      aria-label="Loading products"
      className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col overflow-hidden rounded-2xl border border-[#e6e4de] bg-white"
        >
          <div className="skeleton-block aspect-[4/3] w-full" />
          <div className="flex flex-1 flex-col p-5">
            <div className="skeleton-block h-3 w-20 rounded-full" />
            <div className="skeleton-block mt-2.5 h-5 w-4/5 rounded-md" />
            <div className="skeleton-block mt-3 h-3.5 w-full rounded-md" />
            <div className="skeleton-block mt-1.5 h-3.5 w-2/3 rounded-md" />
            <div className="mt-6 flex items-center justify-between pt-2">
              <div className="skeleton-block h-6 w-16 rounded-md" />
              <div className="skeleton-block h-9 w-28 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
