import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Plus, Check } from 'lucide-react';
import { addToCart, selectCartItemById } from '../store/cartSlice';
import { useToast } from '../context/ToastContext';

const FALLBACK_IMAGE =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600" viewBox="0 0 800 600"><rect width="800" height="600" fill="#f3f2ee"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="#8a8882" font-family="sans-serif" font-size="24">Product Image</text></svg>'
  );

export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount) || 0);

export const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const cartItem = useSelector(selectCartItemById(product.id));

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const inCartQty = cartItem?.quantity || 0;
  const atStockLimit = inCartQty >= product.stock;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      showToast(`"${product.name}" is out of stock.`, 'error');
      return;
    }
    if (atStockLimit) {
      showToast(
        `Maximum available stock (${product.stock}) already in cart.`,
        'info'
      );
      return;
    }

    dispatch(addToCart({ product, quantity: 1 }));
    showToast(`Added "${product.name}" to cart.`, 'success');
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#e6e4de] bg-white transition-all duration-300 hover:-translate-y-0.5 hover:border-[#d5d2ca] hover:shadow-[0_14px_30px_-14px_rgba(26,26,26,0.14)]">
      {/* Stretched image link */}
      <Link
        to={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-[#f3f2ee]"
      >
        <img
          src={product.image_url || FALLBACK_IMAGE}
          alt={product.name}
          loading="lazy"
          width="600"
          height="450"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_IMAGE;
          }}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
        />

        {/* Stock pill */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          {isOutOfStock ? (
            <span className="rounded-full bg-[#1a1a1a]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
              Sold Out
            </span>
          ) : isLowStock ? (
            <span className="rounded-full bg-amber-100/95 px-2.5 py-1 text-[11px] font-semibold text-amber-900 backdrop-blur-sm">
              Only {product.stock} left
            </span>
          ) : null}
        </div>
      </Link>

      {/* Card body */}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#8a8882] uppercase">
          {product.category}
        </p>

        <h2 className="mt-1.5 text-base font-semibold leading-snug tracking-tight text-[#1a1a1a]">
          <Link
            to={`/products/${product.id}`}
            className="transition-colors hover:text-[#9a3412] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9a3412]"
          >
            {product.name}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5c5b57]">
          {product.description}
        </p>

        {/* Card footer */}
        <footer className="mt-auto flex items-center justify-between gap-3 pt-5">
          <div>
            <span className="text-lg font-bold tracking-tight text-[#1a1a1a] tabular-nums">
              {formatCurrency(product.price)}
            </span>
            {inCartQty > 0 && (
              <p className="text-[11px] font-medium text-emerald-700">
                {inCartQty} in cart
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all active:scale-[0.97] ${
              isOutOfStock
                ? 'cursor-not-allowed bg-[#f3f2ee] text-[#8a8882]'
                : atStockLimit
                  ? 'border border-[#e6e4de] bg-[#f3f2ee] text-[#1a1a1a]'
                  : 'bg-[#1a1a1a] text-white hover:bg-[#9a3412]'
            }`}
          >
            {isOutOfStock ? (
              'Unavailable'
            ) : atStockLimit ? (
              <>
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                Max in Cart
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Add to Cart
              </>
            )}
          </button>
        </footer>
      </div>
    </article>
  );
};
