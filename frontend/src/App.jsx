import { BrowserRouter, Route, Routes, Link } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ToastProvider } from './context/ToastContext';
import { HomePage } from './pages/HomePage';
import { ProductDetailsPage } from './pages/ProductDetailsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrderSuccessPage } from './pages/OrderSuccessPage';
import { EmptyState } from './components/EmptyState';
import { Compass } from 'lucide-react';

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <div className="flex min-h-dvh flex-col bg-[#fbfbf9] text-[#1a1a1a]">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products/:id" element={<ProductDetailsPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/order-success/:id" element={<OrderSuccessPage />} />
              <Route
                path="*"
                element={
                  <div className="mx-auto max-w-4xl px-4 py-16">
                    <EmptyState
                      icon={Compass}
                      title="Page not found"
                      description="The route you visited does not exist."
                      action={
                        <Link
                          to="/"
                          className="rounded-full bg-[#1a1a1a] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#9a3412]"
                        >
                          Back to Catalog
                        </Link>
                      }
                    />
                  </div>
                }
              />
            </Routes>
          </main>
          <Footer />
        </div>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;
