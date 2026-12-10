import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Check,
  Minus,
  Plus,
  ShoppingBag,
  ShieldCheck,
  Truck,
  AlertTriangle,
} from 'lucide-react';
import { getApiErrorMessage, productService } from '../services/api';
import { addToCart, selectCartItemById } from '../store/cartSlice';
import { useToast } from '../context/ToastContext';
import { formatCurrency } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';

export const ProductDetailsPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const existingCartItem = useSelector(selectCartItemById(id));

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setQuantity(1);

    productService
      .getProductById(id)
      .then((res) => {
        if (active) {
          setProduct(res.product || null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, 'Unable to load product details.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div
        aria-busy="true"
        aria-label="Loading product details"
        className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8"
      >
        <div className="skeleton-block mb-8 h-5 w-36 rounded-md" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
          <div className="skeleton-block aspect-[4/3] w-full rounded-2xl" />
          <div className="space-y-4 py-2">
            <div className="skeleton-block h-4 w-28 rounded-full" />
            <div className="skeleton-block h-10 w-3/4 rounded-lg" />
            <div className="skeleton-block h-8 w-32 rounded-md" />
            <div className="skeleton-block mt-4 h-24 w-full rounded-xl" />
            <div className="skeleton-block mt-6 h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="page-enter mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          variant="error"
          icon={AlertTriangle}
          title="Product Unavailable"
          description={error || 'The requested product could not be found.'}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Catalog
            </Link>
          }
        />
      </div>
    );
  }

  const inCartQty = existingCartItem?.quantity || 0;
  const remainingAddable = Math.max(0, product.stock - inCartQty);
  const isOutOfStock = product.stock <= 0;
  const clampedQty = Math.min(quantity, Math.max(1, remainingAddable || 1));

  const handleAdd = () => {
    if (isOutOfStock) {
      showToast('This product is currently out of stock.', 'error');
      return;
    }
    if (remainingAddable <= 0) {
      showToast(
        `You already have all ${product.stock} available units in your cart.`,
        'info'
      );
      return;
    }

    dispatch(addToCart({ product, quantity: clampedQty }));
    showToast(
      `Added ${clampedQty} × "${product.name}" to your cart.`,
      'success'
    );
    setQuantity(1);
  };

  return (
    <div className="page-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#5c5b57] transition hover:text-[#1a1a1a]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Catalog
        </Link>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
        {/* Product Image */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-[#e6e4de] bg-white">
            <img
              src={product.image_url}
              alt={product.name}
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>

        {/* Product Info */}
        <div className="flex flex-col lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-[#f3f2ee] px-3 py-1 text-xs font-semibold tracking-wider text-[#5c5b57] uppercase">
              {product.category}
            </span>

            {isOutOfStock ? (
              <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800">
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
                Low Stock ({product.stock} left)
              </span>
            ) : (
              <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900">
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <h1 className="font-editorial mt-4 text-3xl leading-tight text-[#1a1a1a] sm:text-4xl">
            {product.name}
          </h1>

          <p className="mt-4 text-2xl font-bold tracking-tight text-[#1a1a1a] tabular-nums">
            {formatCurrency(product.price)}
          </p>

          <p className="mt-5 text-sm leading-relaxed text-[#5c5b57] sm:text-base">
            {product.description}
          </p>

          {/* Quantity & Add to Cart Controls */}
          <div className="mt-8 space-y-4 border-t border-[#e6e4de] pt-6">
            {!isOutOfStock && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-[#1a1a1a]">
                  Quantity
                </span>
                <div className="inline-flex items-center rounded-full border border-[#e6e4de] bg-white p-1">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={clampedQty <= 1}
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1a1a1a] transition hover:bg-[#f3f2ee] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span className="w-10 text-center text-sm font-semibold tabular-nums">
                    {clampedQty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={clampedQty >= Math.max(1, remainingAddable)}
                    onClick={() =>
                      setQuantity((q) =>
                        Math.min(Math.max(1, remainingAddable), q + 1)
                      )
                    }
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[#1a1a1a] transition hover:bg-[#f3f2ee] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleAdd}
                disabled={isOutOfStock || remainingAddable <= 0}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#9a3412] disabled:cursor-not-allowed disabled:bg-[#d6d3cb] disabled:text-[#5c5b57]"
              >
                {isOutOfStock ? (
                  'Out of Stock'
                ) : remainingAddable <= 0 ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Max Stock in Cart
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                    Add to Cart — {formatCurrency(product.price * clampedQty)}
                  </>
                )}
              </button>

              {inCartQty > 0 && (
                <Link
                  to="/cart"
                  className="inline-flex items-center justify-center rounded-full border border-[#1a1a1a] bg-white px-6 py-3.5 text-sm font-semibold text-[#1a1a1a] transition hover:bg-[#f3f2ee]"
                >
                  View Cart ({inCartQty})
                </Link>
              )}
            </div>
          </div>

          {/* Fulfillment Highlights */}
          <dl className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-[#e6e4de] bg-white p-4 text-xs text-[#5c5b57] sm:grid-cols-2">
            <div className="flex items-start gap-2.5">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#9a3412]" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-[#1a1a1a]">Complimentary Shipping</dt>
                <dd className="mt-0.5">Tracked dispatch on every order</dd>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9a3412]" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-[#1a1a1a]">Verified Stock</dt>
                <dd className="mt-0.5">Real-time transactional reservation</dd>
              </div>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
};
