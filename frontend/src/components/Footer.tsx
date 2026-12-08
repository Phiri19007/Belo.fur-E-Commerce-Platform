
import { useEffect, useState, type SubmitEvent } from 'react';
import { Link } from 'react-router-dom';
import { useCategoryStore } from "../stores/categoryStore";

interface FooterProps {
  onShowToast?: (message: string) => void;
}

function Footer({ onShowToast }: FooterProps) {
  const [email, setEmail] = useState('');

  // Zustand category store
  const categories = useCategoryStore((state) => state.categories);
  const loading = useCategoryStore((state) => state.loading);
  const fetchCategories = useCategoryStore((state) => state.fetchCategories);

  // Fetch categories when Footer mounts
  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories();
    }
  }, [categories.length, fetchCategories]);

  // Newsletter submission
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!email.trim()) return;

    onShowToast?.('Thank you for subscribing to Belo.fur!');
    setEmail('');
  };

  return (
    <footer className="bg-white border-t border-slate-100 pt-16 pb-8 text-xs text-slate-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 pb-12">

          {/* Left: Brand & Newsletter */}
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-brand-logo">
              Belo.fur
            </h2>

            <p className="text-slate-600 font-medium">
              subscribe for newsletter
            </p>

            <form
              onSubmit={handleSubmit}
              className="flex items-center space-x-2 max-w-sm"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter Your Email"
                className="w-full bg-slate-100 border border-slate-200/60 rounded-lg px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-400"
              />

              <button
                type="submit"
                className="text-btn-label bg-[#111827] text-white px-5 py-2.5 rounded-lg text-[11px] hover:bg-slate-800 transition-colors shrink-0"
              >
                SUBMIT
              </button>
            </form>

            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">

              {/* Twitter / X */}
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Twitter"
              >
                <svg
                  className="w-3.5 h-3.5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </a>

              {/* Instagram */}
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Instagram"
              >
                <svg
                  className="w-4 h-4 stroke-current"
                  fill="none"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  viewBox="0 0 24 24"
                >
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              {/* TikTok */}
              <a
                href="#"
                className="w-8 h-8 rounded-full border border-slate-200 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="TikTok"
              >
                <svg
                  className="w-3.5 h-3.5 fill-current"
                  viewBox="0 0 24 24"
                >
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 3 15.68 6.34 6.34 0 0 0 9.38 22a6.34 6.34 0 0 0 6.34-6.34V9.28a8.16 8.16 0 0 0 4.87 1.6V7.43a4.85 4.85 0 0 1-1-.74z" />
                </svg>
              </a>

            </div>
          </div>

          {/* Company */}
          <div className="space-y-3">
            <h3 className="text-footer-heading">Company</h3>

            <ul className="space-y-2.5">
              <li>
                <Link to="/about" className="text-footer-link">
                  About Belo fur
                </Link>
              </li>
              <li>
                <Link to="/sustainability" className="text-footer-link">
                  Sustainability
                </Link>
              </li>
              <li>
                <Link to="/blogs" className="text-footer-link">
                  Blogs
                </Link>
              </li>
            </ul>
          </div>

          {/* Product - Dynamic Categories */}
          <div className="space-y-3">
            <h3 className="text-footer-heading">Product</h3>

            <ul className="space-y-2.5">
              {loading ? (
                <li className="text-slate-400">
                  Loading categories...
                </li>
              ) : categories.length > 0 ? (
                categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      to={`/products?category=${encodeURIComponent(category.slug)}`}
                      className="text-footer-link"
                    >
                      {category.name}
                    </Link>
                  </li>
                ))
              ) : (
                <li className="text-slate-400">
                  No categories available.
                </li>
              )}
            </ul>
          </div>

          {/* Help */}
          <div className="space-y-3">
            <h3 className="text-footer-heading">Help</h3>

            <ul className="space-y-2.5">
              <li>
                <Link to="/support" className="text-footer-link">
                  Customer service
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="text-footer-link">
                  Track Order
                </Link>
              </li>
              <li>
                <Link to="/returns" className="text-footer-link">
                  Return & Refunds
                </Link>
              </li>
              <li>
                <Link to="/shipping" className="text-footer-link">
                  Shipping Information
                </Link>
              </li>
              <li>
                <Link to="/warranty" className="text-footer-link">
                  Warranty
                </Link>
              </li>
              <li>
                <Link to="/careers" className="text-footer-link">
                  Career
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h3 className="text-footer-heading">Contact</h3>

            <ul className="space-y-2.5 font-medium text-slate-600">
              <li>
                <a
                  href="mailto:hello@belofur.com"
                  className="text-footer-link"
                >
                  hello@belofur.com
                </a>
              </li>
              <li>
                <p>877-308-9873 (TOLL FREE)</p>
              </li>
              <li>
                <p>7511 Elgin St. green dst</p>
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-4">

          <div>
            <Link
              to="/privacy"
              className="hover:text-slate-800 transition-colors"
            >
              Privacy
            </Link>
            {' | '}
            <Link
              to="/terms"
              className="hover:text-slate-800 transition-colors"
            >
              Terms and Conditions.
            </Link>
          </div>

          <div>
            © Belo.fur 2026 All right reserved
          </div>

          {/* Payment Methods */}
          <div className="flex items-center space-x-2 font-semibold">
            <span className="px-2 py-0.5 border rounded text-micro text-blue-700 bg-blue-50 border-blue-200">
              VISA
            </span>

            <span className="px-2 py-0.5 border rounded text-micro text-indigo-700 bg-indigo-50 border-indigo-200">
              stripe
            </span>

            <span className="px-2 py-0.5 border rounded text-micro text-blue-800 bg-blue-50 border-blue-200">
              PayPal
            </span>

            <span className="px-2 py-0.5 border rounded text-micro text-red-600 bg-red-50 border-red-200">
              mastercard
            </span>

            <span className="px-2 py-0.5 border rounded text-micro text-emerald-700 bg-emerald-50 border-emerald-200">
              G Pay
            </span>
          </div>

        </div>
      </div>
    </footer>
  );
}

export default Footer;
