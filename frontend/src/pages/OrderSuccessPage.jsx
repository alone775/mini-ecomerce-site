import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ArrowRight,
  AlertTriangle,
  Receipt,
} from 'lucide-react';
import { getApiErrorMessage, orderService } from '../services/api';
import { formatCurrency } from '../components/ProductCard';
import { EmptyState } from '../components/EmptyState';

export const OrderSuccessPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const initialOrder = location.state?.order || null;

  const [order, setOrder] = useState(initialOrder);
  const [loading, setLoading] = useState(!initialOrder);
  const [error, setError] = useState('');

  // Always verify from backend if refreshed or navigated directly
  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    orderService
      .getOrderById(id)
      .then((res) => {
        if (active && res.order) {
          setOrder(res.order);
        }
      })
      .catch((err) => {
        if (active && !initialOrder) {
          setError(getApiErrorMessage(err, 'Unable to retrieve order details.'));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, initialOrder]);

  if (loading && !order) {
    return (
      <div
        aria-busy="true"
        className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8"
      >
        <div className="skeleton-block h-72 w-full rounded-3xl" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page-enter mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          variant="error"
          icon={AlertTriangle}
          title="Order Not Found"
          description={error || `We could not find order #${id}.`}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
            >
              Continue Shopping
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page-enter mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="overflow-hidden rounded-3xl border border-[#e6e4de] bg-white p-6 shadow-xs sm:p-10">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-8 w-8" aria-hidden="true" />
          </div>

          <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-emerald-700 uppercase">
            Order Confirmed
          </p>
          <h1 className="font-editorial mt-1 text-3xl text-[#1a1a1a] sm:text-4xl">
            Thank you, {order.customer_name}!
          </h1>
          <p className="mt-2 max-w-md text-sm text-[#5c5b57]">
            Your order has been recorded in PostgreSQL and is confirmed for
            dispatch. A summary has been prepared for{' '}
            <span className="font-medium text-[#1a1a1a]">
              {order.customer_email}
            </span>
            .
          </p>
        </div>

        {/* Order Meta Banner */}
        <dl className="mt-8 grid grid-cols-1 gap-4 rounded-2xl border border-[#e6e4de] bg-[#fbfbf9] p-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-[#8a8882]">Order ID</dt>
            <dd className="mt-0.5 font-bold text-[#1a1a1a] tabular-nums">
              #{order.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#8a8882]">Status</dt>
            <dd className="mt-0.5 inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 capitalize">
              {order.status}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-[#8a8882]">Total Paid</dt>
            <dd className="mt-0.5 font-bold text-[#1a1a1a] tabular-nums">
              {formatCurrency(order.total_amount)}
            </dd>
          </div>
        </dl>

        {/* Line Items */}
        <div className="mt-8">
          <div className="flex items-center gap-2 border-b border-[#e6e4de] pb-3">
            <Receipt className="h-4 w-4 text-[#8a8882]" aria-hidden="true" />
            <h2 className="text-sm font-bold tracking-wide text-[#1a1a1a] uppercase">
              Order Summary
            </h2>
          </div>

          <ul className="divide-y divide-[#e6e4de]">
            {(order.items || []).map((item) => (
              <li
                key={item.id || item.product_id}
                className="flex items-center gap-4 py-4"
              >
                {item.image_url && (
                  <img
                    src={item.image_url}
                    alt={item.product_name}
                    className="h-14 w-14 shrink-0 rounded-xl bg-[#f3f2ee] object-cover"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#1a1a1a]">
                    {item.product_name}
                  </p>
                  <p className="text-xs text-[#5c5b57]">
                    {item.quantity} × {formatCurrency(item.unit_price)}
                  </p>
                </div>
                <p className="text-sm font-bold text-[#1a1a1a] tabular-nums">
                  {formatCurrency(
                    item.line_total ?? item.quantity * item.unit_price
                  )}
                </p>
              </li>
            ))}
          </ul>

          <div className="flex items-baseline justify-between border-t border-[#e6e4de] pt-4">
            <span className="text-base font-semibold text-[#1a1a1a]">
              Total Amount
            </span>
            <span className="text-2xl font-bold text-[#1a1a1a] tabular-nums">
              {formatCurrency(order.total_amount)}
            </span>
          </div>
        </div>

        <div className="mt-9 flex justify-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#1a1a1a] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
          >
            Continue Shopping
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
};
