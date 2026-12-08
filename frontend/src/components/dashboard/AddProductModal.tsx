
import { useEffect, useState, type FormEvent } from 'react';
import {
  X,
  Upload,
  Loader2,
  Tags,
  Package,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
} from 'lucide-react';
import { useCategoryStore } from '../../stores/categoryStore';

export interface NewProductPayload {
  name: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  description: string;
}

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (product: NewProductPayload) => Promise<void> | void;
}

function AddProductModal({
  isOpen,
  onClose,
  onAddProduct,
}: AddProductModalProps) {
  const {
    categories,
    loading,
    error,
    fetchCategories,
  } = useCategoryStore();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    if (isOpen && categories.length === 0) {
      fetchCategories();
    }
  }, [isOpen, categories.length, fetchCategories]);

  useEffect(() => {
    if (categories.length > 0 && !category) {
      setCategory(categories[0].name);
    }
  }, [categories, category]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !name.trim() ||
      !category ||
      !price ||
      stock === '' ||
      !image.trim() ||
      submitting ||
      imageError
    ) {
      return;
    }

    const selectedCategory = categories.find(
      (item) => item.name === category
    );

    if (!selectedCategory) return;

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return;
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      return;
    }

    try {
      setSubmitting(true);

      await onAddProduct({
        name: name.trim(),
        category: selectedCategory.name,
        price: numericPrice,
        stock: numericStock,
        image: image.trim(),
        description: description.trim(),
      });

      setName('');
      setCategory('');
      setPrice('');
      setStock('');
      setImage('');
      setDescription('');
      setImageError(false);

      onClose();
    } catch {
      // Keep modal open so user can retry.
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-modal-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">

        {/* Header */}
        <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-white">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-slate-100 flex items-center justify-center text-slate-800">
              <Package className="w-5 h-5" />
            </div>

            <div>
              <h3 id="add-modal-title" className="text-base font-bold text-slate-950">
                Add Product
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Publish a new furniture item to Belo.fur.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-400 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-8 overflow-y-auto space-y-6 flex-1 text-xs">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">

            {/* Left Column */}
            <div className="lg:col-span-7 space-y-6 flex flex-col justify-between">
              <div className="space-y-6">

                {/* Product Information */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                    Product Information
                  </h4>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-500">
                      Product Name
                    </label>

                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Wireless Headphones"
                      disabled={submitting}
                      className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors disabled:opacity-50"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-slate-500">
                      Category
                    </label>

                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      disabled={loading || categories.length === 0 || submitting}
                      required
                      className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors disabled:opacity-50"
                    >
                      <option value="">
                        {loading ? 'Loading categories...' : 'Select category'}
                      </option>

                      {categories.map((item) => (
                        <option key={item.id} value={item.name}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Pricing & Inventory */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                    Pricing & Inventory
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-500">
                        Price (USD)
                      </label>

                      <input
                        type="number"
                        required
                        min="0.01"
                        step="0.01"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="$49.99"
                        disabled={submitting}
                        className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors disabled:opacity-50"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-500">
                        Stock
                      </label>

                      <input
                        type="number"
                        required
                        min="0"
                        step="1"
                        value={stock}
                        onChange={(e) => setStock(e.target.value)}
                        placeholder="25"
                        disabled={submitting}
                        className="w-full border border-slate-200/80 rounded-xl px-4 py-3 text-sm text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors disabled:opacity-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5 pt-4 border-t border-slate-100">
                  <label className="block text-xs font-semibold text-slate-500">
                    Description <span className="font-normal text-slate-400">(Optional)</span>
                  </label>

                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Solid European oak frame..."
                    disabled={submitting}
                    className="w-full border border-slate-200/80 rounded-xl p-4 text-sm text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none resize-none transition-colors disabled:opacity-50"
                  />
                </div>
              </div>

              {loading && (
                <div className="flex items-center gap-2 text-slate-500 py-1">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Loading categories...</span>
                </div>
              )}

              {!loading && categories.length === 0 && (
                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-100 flex items-start gap-2.5">
                  <Tags className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-xs text-amber-700">
                    No categories available. Create a category first.
                  </p>
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 flex items-center gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Right Column: Product Image */}
            <div className="lg:col-span-5 space-y-4 flex flex-col">
              <h4 className="text-xs font-bold text-slate-950 uppercase tracking-wider">
                Product Image
              </h4>

              <div className="relative flex-1 min-h-85 bg-slate-50 border border-slate-200/90 rounded-2xl overflow-hidden flex flex-col items-center justify-center shadow-sm">
                {image && !imageError ? (
                  <img
                    src={image}
                    alt="Product preview"
                    className="w-full h-full object-cover"
                    onError={() => setImageError(true)}
                    onLoad={() => setImageError(false)}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-slate-400 text-center space-y-3 p-6">
                    <div className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-inner">
                      {image && imageError ? (
                        <AlertCircle className="w-7 h-7 text-rose-500" />
                      ) : (
                        <ImageIcon className="w-7 h-7 text-slate-300" />
                      )}
                    </div>

                    <span className="text-xs font-medium text-slate-400">
                      {image && imageError
                        ? 'Invalid image URL'
                        : 'Preview will appear here'}
                    </span>
                  </div>
                )}

                {image && !imageError && (
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md border border-emerald-200 px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Loaded</span>
                  </div>
                )}

                {image && imageError && (
                  <div className="absolute top-4 right-4 bg-white/95 backdrop-blur-md border border-rose-200 px-3 py-1.5 rounded-xl shadow-sm flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-rose-700">
                    <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                    <span>Failed</span>
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-500">
                  Image URL
                </label>

                <div className="relative flex items-center">
                  <input
                    type="url"
                    required
                    value={image}
                    onChange={(e) => {
                      setImage(e.target.value);
                      setImageError(false);
                    }}
                    placeholder="https://example.com/image.jpg"
                    disabled={submitting}
                    className="w-full border border-slate-200/80 rounded-xl pl-4 pr-10 py-3 text-xs text-slate-900 bg-slate-100/70 focus:bg-white focus:border-slate-950 focus:outline-none transition-colors disabled:opacity-50"
                  />

                  <Upload className="w-4 h-4 text-slate-400 absolute right-4 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="pt-5 -mx-8 -mb-8 px-8 py-5 bg-white border-t border-slate-100 flex items-center justify-end gap-3 shrink-0 mt-8">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-6 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={
                loading ||
                submitting ||
                categories.length === 0 ||
                !category ||
                !name.trim() ||
                !price ||
                stock === '' ||
                !image.trim() ||
                imageError
              }
              className="px-6 py-2.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-semibold shadow-sm hover:shadow disabled:opacity-50 transition-all inline-flex items-center gap-2"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Publishing...</span>
                </>
              ) : (
                <span>Save Product</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddProductModal;
