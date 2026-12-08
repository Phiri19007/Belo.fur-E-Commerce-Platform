import { useState } from 'react';
import { Search, Plus, Trash2 } from 'lucide-react';

export interface CatalogProduct {
  id: number;
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
}

interface CatalogTabProps {
  products: CatalogProduct[];
  onRestock: (id: number) => void;
  onDelete: (id: number) => void;
  onOpenAddModal: () => void;
}

function CatalogTab({ products, onRestock, onDelete, onOpenAddModal }: CatalogTabProps) {
  const [query, setQuery] = useState('');

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(query.toLowerCase()) ||
      p.category.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Product Catalog</h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Manage pricing, availability, and storefront visibility ({products.length} pieces)
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter catalog..."
              className="pl-8 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors"
            />
          </div>

          <button
            type="button"
            onClick={onOpenAddModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400 bg-slate-50/50">
              <th className="py-3.5 px-5">Piece</th>
              <th className="py-3.5 px-5">Category</th>
              <th className="py-3.5 px-5">Unit Price</th>
              <th className="py-3.5 px-5">Stock</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover border border-slate-200/70 bg-slate-50 shrink-0"
                    />
                    <span className="font-bold text-slate-900">{item.name}</span>
                  </div>
                </td>
                <td className="py-3.5 px-5 text-slate-600">{item.category}</td>
                <td className="py-3.5 px-5 font-semibold text-slate-900">
                  ${item.price.toFixed(2)}
                </td>
                <td className="py-3.5 px-5">
                  <span
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                      item.stock <= 5
                        ? 'bg-rose-50 text-rose-600'
                        : 'bg-slate-100 text-slate-800'
                    }`}
                  >
                    {item.stock} in stock
                  </span>
                </td>
                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onRestock(item.id)}
                      className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-[11px] font-semibold text-slate-700 hover:border-slate-950 hover:text-slate-950 transition-colors"
                    >
                      +5 Stock
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default CatalogTab;