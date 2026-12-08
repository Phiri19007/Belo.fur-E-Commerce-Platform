import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';

function EmptyCart() {
  return (
    <div className="text-center py-16 border border-dashed border-slate-200 rounded-2xl">
      <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
      <h3 className="text-lg font-bold text-slate-800">Your cart is empty</h3>
      <p className="text-xs text-slate-500 mt-1 mb-6">Looks like you haven't added any furniture pieces yet.</p>
      <Link
        to="/"
        className="inline-block bg-slate-950 text-white text-xs font-semibold px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors"
      >
        Start Shopping
      </Link>
    </div>
  );
}

export default EmptyCart;