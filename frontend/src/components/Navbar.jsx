import { Link, NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ShoppingBag, Store } from 'lucide-react';
import { selectCartTotalItems } from '../store/cartSlice';

export const Navbar = () => {
  const totalItems = useSelector(selectCartTotalItems);

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
      isActive
        ? 'bg-[#1a1a1a] text-white'
        : 'text-[#5c5b57] hover:bg-[#f3f2ee] hover:text-[#1a1a1a]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e6e4de] bg-[#fbfbf9]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="group inline-flex items-center gap-2.5 text-[#1a1a1a] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9a3412]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1a1a1a] text-white transition-transform group-hover:scale-105">
            <Store className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight">ATELIER</span>
            <span className="text-[10px] font-medium tracking-[0.18em] text-[#8a8882] uppercase">
              Curated Goods
            </span>
          </div>
        </Link>

        <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3">
          <NavLink to="/" end className={navLinkClass}>
            Catalog
          </NavLink>

          <NavLink
            to="/cart"
            className={({ isActive }) =>
              `relative inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-all ${
                isActive
                  ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white'
                  : 'border-[#e6e4de] bg-white text-[#1a1a1a] hover:border-[#1a1a1a]'
              }`
            }
          >
            <ShoppingBag className="h-4 w-4" aria-hidden="true" />
            <span>Cart</span>
            <span
              aria-label={`${totalItems} items in cart`}
              className={`inline-flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-xs font-semibold tabular-nums ${
                totalItems > 0
                  ? 'bg-[#9a3412] text-white'
                  : 'bg-[#f3f2ee] text-[#5c5b57]'
              }`}
            >
              {totalItems}
            </span>
          </NavLink>
        </nav>
      </div>
    </header>
  );
};
