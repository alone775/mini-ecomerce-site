import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import {
  clearCart,
  decreaseQuantity,
  increaseQuantity,
  removeFromCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartTotalItems,
} from '../store/cartSlice';
import { formatCurrency } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

export const CartPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const items = useSelector(selectCartItems);
  const totalItems = useSelector(selectCartTotalItems);
  const subtotal = useSelector(selectCartSubtotal);

  const handleIncrease = (item) => {
    if (item.quantity >= item.stock) {
      showToast(`Only ${item.stock} units of "${item.name}" in stock.`, 'info');
      return;
    }
    dispatch(increaseQuantity(item.id));
  };

  const handleRemove = (item) => {
    dispatch(removeFromCart(item.id));
    showToast(`Removed "${item.name}" from cart.`, 'info');
  };

  const handleClear = () => {
    dispatch(clearCart());
    showToast('Shopping cart cleared.', 'info');
  };

  return (
    <div className="page-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#e6e4de] pb-6">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-[#9a3412] uppercase">
            Your Bag
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#1a1a1a] sm:text-4xl">
            Shopping Cart
          </h1>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e6e4de] bg-white px-4 py-2 text-xs font-semibold text-[#5c5b57] transition hover:border-red-300 hover:bg-red-50 hover:text-red-700"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="Your shopping cart is empty"
          description="Browse our catalog to add workspace tools, audio gear, or everyday home essentials to your bag."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Browse Products
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Cart Items List */}
          <section aria-label="Cart items" className="space-y-4 lg:col-span-8">
            {items.map((item) => {
              const lineTotal = Number(item.price) * item.quantity;
              return (
                <article
                  key={item.id}
                  className="flex flex-col gap-4 rounded-2xl border border-[#e6e4de] bg-white p-4 sm:flex-row sm:items-center sm:p-5"
                >
                  <Link
                    to={`/products/${item.id}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-[#f3f2ee] sm:w-28"
                  >
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-semibold tracking-wider text-[#8a8882] uppercase">
                      {item.category}
                    </p>
                    <h2 className="mt-0.5 truncate text-base font-semibold text-[#1a1a1a]">
                      <Link
                        to={`/products/${item.id}`}
                        className="hover:text-[#9a3412]"
                      >
                        {item.name}
                      </Link>
                    </h2>
                    <p className="mt-1 text-sm text-[#5c5b57] tabular-nums">
                      {formatCurrency(item.price)} each
                    </p>
                  </div>

                  {/* Quantity & Line Total */}
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <div className="inline-flex items-center rounded-full border border-[#e6e4de] bg-[#fbfbf9] p-0.5">
                      <button
                        type="button"
                        aria-label={`Decrease quantity of ${item.name}`}
                        onClick={() => dispatch(decreaseQuantity(item.id))}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#1a1a1a] transition hover:bg-white"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span className="w-8 text-center text-sm font-semibold tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity of ${item.name}`}
                        disabled={item.quantity >= item.stock}
                        onClick={() => handleIncrease(item)}
                        className="flex h-8 w-8 items-center justify-center rounded-full text-[#1a1a1a] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="min-w-[80px] text-right">
                      <p className="text-base font-bold text-[#1a1a1a] tabular-nums">
                        {formatCurrency(lineTotal)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemove(item)}
                      aria-label={`Remove ${item.name} from cart`}
                      className="rounded-full p-2 text-[#8a8882] transition hover:bg-red-50 hover:text-red-700"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Order Summary Sidebar */}
          <aside className="lg:col-span-4">
            <div className="sticky top-24 rounded-2xl border border-[#e6e4de] bg-white p-6">
              <h2 className="text-lg font-bold tracking-tight text-[#1a1a1a]">
                Order Summary
              </h2>

              <dl className="mt-5 space-y-3 border-b border-[#e6e4de] pb-5 text-sm">
                <div className="flex justify-between text-[#5c5b57]">
                  <dt>Items ({totalItems})</dt>
                  <dd className="font-medium text-[#1a1a1a] tabular-nums">
                    {formatCurrency(subtotal)}
                  </dd>
                </div>
                <div className="flex justify-between text-[#5c5b57]">
                  <dt>Shipping</dt>
                  <dd className="font-medium text-emerald-700">Free</dd>
                </div>
              </dl>

              <div className="mt-5 flex items-baseline justify-between">
                <span className="text-base font-semibold text-[#1a1a1a]">
                  Total
                </span>
                <span className="text-2xl font-bold tracking-tight text-[#1a1a1a] tabular-nums">
                  {formatCurrency(subtotal)}
                </span>
              </div>

              <Link
                to="/checkout"
                className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
              >
                Proceed to Checkout
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                to="/"
                className="mt-3 block text-center text-xs font-semibold text-[#5c5b57] transition hover:text-[#1a1a1a]"
              >
                Continue Shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};
