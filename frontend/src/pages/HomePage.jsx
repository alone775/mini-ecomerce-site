import { useCallback, useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X, PackageSearch, AlertTriangle, RefreshCw } from 'lucide-react';
import { getApiErrorMessage, productService } from '../services/api';
import { ProductCard } from '../components/ProductCard';
import { ProductSkeletonGrid } from '../components/ProductSkeleton';
import { EmptyState } from '../components/EmptyState';

export const HomePage = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Debounce search input so typing feels snappy without flooding the API
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 260);
    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch category pills once on mount
  useEffect(() => {
    let active = true;
    productService
      .getCategories()
      .then((res) => {
        if (active && Array.isArray(res.categories)) {
          setCategories(['All', ...res.categories]);
        }
      })
      .catch(() => {
        // Fallback categories will still allow browsing
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await productService.getProducts({
        search: debouncedSearch,
        category: selectedCategory,
        sort: sortBy,
      });
      setProducts(Array.isArray(res.products) ? res.products : []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load products.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, selectedCategory, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const hasActiveFilters =
    debouncedSearch.trim() !== '' || selectedCategory !== 'All';

  const handleResetFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setSelectedCategory('All');
    setSortBy('newest');
  };

  return (
    <div className="page-enter mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* Editorial Hero Header */}
      <section className="mb-10 flex flex-col justify-between gap-6 border-b border-[#e6e4de] pb-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#9a3412] uppercase">
            Curated Collection // Fall 2026
          </p>
          <h1 className="font-editorial mt-2 text-4xl leading-[1.08] tracking-tight text-[#1a1a1a] sm:text-5xl">
            Everyday objects designed for clarity and longevity.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-[#5c5b57] sm:text-base">
            Explore tactile workspace tools, precision audio, and quiet home
            essentials — backed by live PostgreSQL inventory and instant
            Redux-powered checkout.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs font-medium text-[#5c5b57]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4de] bg-white px-3 py-1.5 tabular-nums">
            <span className="h-2 w-2 rounded-full bg-emerald-600" />
            {loading
              ? 'Syncing catalog...'
              : `${products.length} ${products.length === 1 ? 'item' : 'items'} shown`}
          </span>
        </div>
      </section>

      {/* Search, Category Pills & Sort Bar */}
      <section aria-label="Filter and search catalog" className="mb-8 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <search className="relative flex-1 md:max-w-md">
            <label htmlFor="product-search" className="sr-only">
              Search products by name or description
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#8a8882]"
              aria-hidden="true"
            />
            <input
              id="product-search"
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search headphones, walnut, lamp..."
              className="w-full rounded-full border border-[#e6e4de] bg-white py-2.5 pr-10 pl-10 text-sm text-[#1a1a1a] placeholder:text-[#8a8882] transition focus:border-[#1a1a1a] focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setDebouncedSearch('');
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 text-[#8a8882] transition hover:bg-[#f3f2ee] hover:text-[#1a1a1a]"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </search>

          <div className="flex items-center gap-2.5 self-start md:self-auto">
            <SlidersHorizontal
              className="h-4 w-4 text-[#8a8882]"
              aria-hidden="true"
            />
            <label htmlFor="sort-select" className="text-xs font-medium text-[#5c5b57]">
              Sort:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-[#e6e4de] bg-white px-3.5 py-2 text-xs font-semibold text-[#1a1a1a] transition focus:border-[#1a1a1a] focus:outline-none"
            >
              <option value="newest">Featured / Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2"
        >
          {categories.map((category) => {
            const isSelected = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isSelected}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#1a1a1a] text-white shadow-xs'
                    : 'border border-[#e6e4de] bg-white text-[#5c5b57] hover:border-[#1a1a1a] hover:text-[#1a1a1a]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Catalog Grid / Loading / Error / Empty States */}
      {loading ? (
        <ProductSkeletonGrid count={8} />
      ) : error ? (
        <EmptyState
          variant="error"
          icon={AlertTriangle}
          title="Could not load products"
          description={error}
          action={
            <button
              type="button"
              onClick={fetchProducts}
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Retry Connection
            </button>
          }
        />
      ) : products.length === 0 ? (
        <EmptyState
          icon={PackageSearch}
          title="No matching products found"
          description={
            hasActiveFilters
              ? 'Try clearing your search query or switching back to all categories.'
              : 'There are currently no products available in the catalog.'
          }
          action={
            hasActiveFilters ? (
              <button
                type="button"
                onClick={handleResetFilters}
                className="rounded-full bg-[#1a1a1a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
              >
                Reset Filters
              </button>
            ) : null
          }
        />
      ) : (
        <section
          aria-label="Product catalog"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </section>
      )}
    </div>
  );
};
