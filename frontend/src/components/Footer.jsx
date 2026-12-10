import { Link } from 'react-router-dom';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-[#e6e4de] bg-white/70">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 py-8 text-sm text-[#5c5b57] sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <div>
          <p className="font-semibold text-[#1a1a1a]">
            ATELIER // WebEng OEL E-Commerce Module
          </p>
          <p className="mt-0.5 text-xs text-[#8a8882]">
            PERN Stack — React 19, Redux Toolkit, Express.js &amp; PostgreSQL
          </p>
        </div>
        <div className="flex items-center gap-5 text-xs font-medium">
          <Link to="/" className="transition hover:text-[#1a1a1a]">
            Browse Catalog
          </Link>
          <Link to="/cart" className="transition hover:text-[#1a1a1a]">
            Shopping Cart
          </Link>
          <Link to="/checkout" className="transition hover:text-[#1a1a1a]">
            Checkout
          </Link>
        </div>
      </div>
    </footer>
  );
};
