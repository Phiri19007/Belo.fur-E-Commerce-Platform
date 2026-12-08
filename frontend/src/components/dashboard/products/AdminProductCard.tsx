
import {
  Star,
  Eye,
  EyeOff,
  Pencil,
} from 'lucide-react';

import type { StorefrontProduct } from '../ProductsTab';

interface AdminProductCardProps {
  product: StorefrontProduct;
  onToggleFeatured: (id: number) => void;
  onTogglePublished: (id: number) => void;
  onEditProduct: (product: StorefrontProduct) => void;
}

function AdminProductCard({
  product,
  onToggleFeatured,
  onTogglePublished,
  onEditProduct,
}: AdminProductCardProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col justify-between transition-colors hover:border-slate-300">

      {/* Image */}
      <div>
        <div className="relative aspect-4/3 bg-slate-50 border-b border-slate-100 overflow-hidden">

          <img
            src={product.image}
            alt={product.name}
            className={`w-full h-full object-cover transition-opacity ${
              product.published
                ? 'opacity-100'
                : 'opacity-50 grayscale'
            }`}
          />

          {/* Status badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider border ${
                product.published
                  ? 'bg-white/95 text-emerald-700 border-emerald-200/80'
                  : 'bg-white/95 text-slate-500 border-slate-200'
              }`}
            >
              {product.published ? 'Live' : 'Draft'}
            </span>

            {product.featured && (
              <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-950 text-white">
                Featured
              </span>
            )}
          </div>

          {/* Featured toggle */}
          <button
            type="button"
            onClick={() => onToggleFeatured(product.id)}
            title={
              product.featured
                ? 'Remove from featured'
                : 'Mark as featured'
            }
            className={`absolute top-3 right-3 w-8 h-8 rounded-xl border flex items-center justify-center transition-colors ${
              product.featured
                ? 'bg-slate-950 border-slate-950 text-amber-400'
                : 'bg-white/90 border-slate-200 text-slate-400 hover:text-slate-900'
            }`}
          >
            <Star className="w-3.5 h-3.5 fill-current" />
          </button>
        </div>

        {/* Product details */}
        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[11px] font-medium text-slate-400">
                {product.category} · {product.sku}
              </p>

              <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                {product.name}
              </h3>
            </div>

            <span className="text-sm font-bold text-slate-950">
              ${product.price.toFixed(2)}
            </span>
          </div>

          <div className="mt-3 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Available Stock
            </span>

            <span
              className={`font-semibold ${
                product.stock <= 5
                  ? 'text-rose-600'
                  : 'text-slate-800'
              }`}
            >
              {product.stock} units
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50 flex items-center justify-between gap-2">

        <button
          type="button"
          onClick={() => onTogglePublished(product.id)}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-950 transition-colors"
        >
          {product.published ? (
            <>
              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
              Unpublish
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5 text-emerald-600" />
              Publish
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => onEditProduct(product)}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-[11px] font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 transition-colors"
          aria-label={`Edit ${product.name}`}
        >
          <Pencil className="w-3.5 h-3.5" />
          Edit
        </button>
      </div>
    </div>
  );
}

export default AdminProductCard;
