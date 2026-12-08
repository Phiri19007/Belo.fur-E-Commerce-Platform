import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';

function NotFoundPage() {
  return (
    <div className="bg-white text-slate-800 min-h-screen flex flex-col justify-between">
      <Header />

      <main className="flex-1 flex items-center justify-center bg-[#F8FAFC] py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-100">
        <div className="max-w-lg w-full text-center space-y-6">
          <span className="text-eyebrow">Error 404</span>

          <h1 className="text-hero-title">Page Not Found</h1>

          <p className="text-body-lg max-w-md mx-auto">
            The space you are looking for doesn’t exist or may have been moved. Let’s get you back to our curated collection.
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/"
              className="text-btn-label bg-[#111827] text-white px-8 py-4 rounded-xl hover:bg-slate-800 transition-colors shadow-sm inline-flex items-center justify-center gap-2 w-full sm:w-auto"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Home
            </Link>

            <Link
              to="/products"
              className="text-btn-label bg-white text-slate-900 border border-slate-200 px-8 py-4 rounded-xl hover:bg-slate-100 transition-colors inline-flex items-center justify-center w-full sm:w-auto"
            >
              Browse Collection
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default NotFoundPage;