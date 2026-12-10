import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  Lock,
  ShoppingBag,
} from 'lucide-react';
import {
  clearCart,
  selectCartItems,
  selectCartSubtotal,
  selectCartTotalItems,
} from '../store/cartSlice';
import { getApiErrorMessage, orderService } from '../services/api';
import { formatCurrency } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';
import { useToast } from '../context/ToastContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const generateIdempotencyKey = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();

  const items = useSelector(selectCartItems);
  const totalItems = useSelector(selectCartTotalItems);
  const subtotal = useSelector(selectCartSubtotal);

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Stable key per checkout attempt batch so double-clicks cannot create duplicate orders
  const idempotencyKey = useMemo(() => generateIdempotencyKey(), []);

  if (items.length === 0) {
    return (
      <div className="page-enter mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          icon={ShoppingBag}
          title="Your cart is empty"
          description="Add at least one product to your cart before proceeding to checkout."
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Return to Store
            </Link>
          }
        />
      </div>
    );
  }

  const validateForm = () => {
    const errors = {};
    if (customerName.trim().length < 2) {
      errors.customerName = 'Please enter your full name (at least 2 characters).';
    }
    if (!EMAIL_REGEX.test(customerEmail.trim())) {
      errors.customerEmail = 'Please enter a valid email address.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = {
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        idempotency_key: idempotencyKey,
        items: items.map((item) => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
      };

      const res = await orderService.createOrder(payload);
      const createdOrderId = res?.order?.id;

      dispatch(clearCart());
      showToast('Order confirmed!', 'success');
      navigate(`/order-success/${createdOrderId}`, {
        replace: true,
        state: { order: res.order },
      });
    } catch (err) {
      const message = getApiErrorMessage(
        err,
        'Unable to submit order. Please verify your cart and try again.'
      );
      setSubmitError(message);
      showToast(message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="page-enter mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="mb-8 border-b border-[#e6e4de] pb-6">
        <Link
          to="/cart"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5b57] transition hover:text-[#1a1a1a]"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Back to Cart
        </Link>
        <h1 className="font-editorial mt-2 text-3xl text-[#1a1a1a] sm:text-4xl">
          Checkout
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Customer Details Form */}
        <section className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="rounded-2xl border border-[#e6e4de] bg-white p-6 sm:p-8"
          >
            <h2 className="text-lg font-bold tracking-tight text-[#1a1a1a]">
              Customer Information
            </h2>
            <p className="mt-1 text-sm text-[#5c5b57]">
              We will use these details to generate your order confirmation.
            </p>

            {submitError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="customer-name"
                  className="block text-sm font-semibold text-[#1a1a1a]"
                >
                  Full Name <span className="text-[#9a3412]">*</span>
                </label>
                <input
                  id="customer-name"
                  name="customer_name"
                  type="text"
                  required
                  autoComplete="name"
                  value={customerName}
                  onChange={(e) => {
                    setCustomerName(e.target.value);
                    if (fieldErrors.customerName) {
                      setFieldErrors((prev) => ({ ...prev, customerName: '' }));
                    }
                  }}
                  placeholder="e.g. Ayesha Khan"
                  className={`mt-1.5 w-full rounded-xl border bg-[#fbfbf9] px-4 py-3 text-sm text-[#1a1a1a] placeholder:text-[#8a8882] transition focus:bg-white focus:outline-none ${
                    fieldErrors.customerName
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-[#e6e4de] focus:border-[#1a1a1a]'
                  }`}
                />
                {fieldErrors.customerName && (
                  <p className="mt-1.5 text-xs font-medium text-red-700">
                    {fieldErrors.customerName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="customer-email"
                  className="block text-sm font-semibold text-[#1a1a1a]"
                >
                  Email Address <span className="text-[#9a3412]">*</span>
                </label>
                <input
                  id="customer-email"
                  name="customer_email"
                  type="email"
                  inputMode="email"
                  required
                  autoComplete="email"
                  value={customerEmail}
                  onChange={(e) => {
                    setCustomerEmail(e.target.value);
                    if (fieldErrors.customerEmail) {
                      setFieldErrors((prev) => ({ ...prev, customerEmail: '' }));
                    }
                  }}
                  placeholder="e.g. ayesha@example.com"
                  className={`mt-1.5 w-full rounded-xl border bg-[#fbfbf9] px-4 py-3 text-sm text-[#1a1a1a] placeholder:text-[#8a8882] transition focus:bg-white focus:outline-none ${
                    fieldErrors.customerEmail
                      ? 'border-red-400 focus:border-red-600'
                      : 'border-[#e6e4de] focus:border-[#1a1a1a]'
                  }`}
                />
                {fieldErrors.customerEmail && (
                  <p className="mt-1.5 text-xs font-medium text-red-700">
                    {fieldErrors.customerEmail}
                  </p>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#9a3412] disabled:cursor-not-allowed disabled:opacity-65"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Processing Order...
                </>
              ) : (
                <>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Place Order — {formatCurrency(subtotal)}
                </>
              )}
            </button>

            <p className="mt-3 text-center text-xs text-[#8a8882]">
              Final prices and stock availability are verified server-side inside
              a PostgreSQL transaction.
            </p>
          </form>
        </section>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-[#e6e4de] bg-white p-6">
            <h2 className="text-lg font-bold tracking-tight text-[#1a1a1a]">
              Order Summary ({totalItems} {totalItems === 1 ? 'item' : 'items'})
            </h2>

            <ul className="mt-5 divide-y divide-[#e6e4de]">
              {items.map((item) => (
                <li key={item.id} className="flex items-center gap-3.5 py-3.5">
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className="h-14 w-14 shrink-0 rounded-xl bg-[#f3f2ee] object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#1a1a1a]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5c5b57]">
                      Qty: {item.quantity} × {formatCurrency(item.price)}
                    </p>
                  </div>
                  <p className="text-sm font-semibold text-[#1a1a1a] tabular-nums">
                    {formatCurrency(Number(item.price) * item.quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-[#e6e4de] pt-4 text-sm">
              <div className="flex justify-between text-[#5c5b57]">
                <dt>Subtotal</dt>
                <dd className="font-medium text-[#1a1a1a] tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
              <div className="flex justify-between text-[#5c5b57]">
                <dt>Shipping</dt>
                <dd className="font-medium text-emerald-700">Free</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-[#e6e4de] pt-3">
                <dt className="text-base font-semibold text-[#1a1a1a]">Total</dt>
                <dd className="text-xl font-bold text-[#1a1a1a] tabular-nums">
                  {formatCurrency(subtotal)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
};
