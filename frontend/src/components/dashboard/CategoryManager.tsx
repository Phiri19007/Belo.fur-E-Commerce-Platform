import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  Tags,
  Loader2,
  Package,
  Search,
  X,
  AlertCircle,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { useCategoryStore } from "../../stores/categoryStore";

function CategoryManager() {
  const {
    categories,
    loading,
    isSubmitting,
    isDeletingId,
    error,
    fetchCategories,
    addCategory,
    deleteCategory,
    clearError,
  } = useCategoryStore();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [nameError, setNameError] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState<{
    id: number;
    name: string;
  } | null>(null);
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  // Filter categories
  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Add category
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError("Category name is required.");
      return;
    }
    if (trimmedName.length > 255) {
      setNameError("Category name must be 255 characters or fewer.");
      return;
    }

    clearError();
    setSuccess("");
    setNameError("");

    try {
      await addCategory({
        name: trimmedName,
        description: description.trim() || undefined,
      });

      setName("");
      setDescription("");
      setNameError("");
      setShowModal(false);
      setSuccess("Category added successfully!");
    } catch {
      // The store exposes the submission error.
    }
  };

  // Delete category confirmation handler
  const handleDeleteCategory = async () => {
    if (!categoryToDelete || isDeletingId !== null) return;

    clearError();
    setSuccess("");

    try {
      await deleteCategory(categoryToDelete.id);
      setCategoryToDelete(null);
      setSuccess("Category deleted successfully!");
    } catch {
      // The store exposes the deletion error.
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-950">Categories</h2>
          <p className="text-sm text-slate-500 mt-1">
            Organize and manage your product categories.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            clearError();
            setSuccess("");
            setName("");
            setDescription("");
            setNameError("");
            setShowModal(true);
          }}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-sm font-semibold hover:bg-slate-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Category
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">
                Total Categories
              </p>
              <h3 className="text-2xl font-bold text-slate-950 mt-2">
                {categories.length}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center">
              <Tags className="w-5 h-5 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase">
                Products Categorized
              </p>
              <h3 className="text-2xl font-bold text-slate-950 mt-2">
                {categories.reduce(
                  (total, category) => total + (category.products_count ?? 0),
                  0
                )}
              </h3>
            </div>
            <div className="w-11 h-11 rounded-xl bg-emerald-50 flex items-center justify-center">
              <Package className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {success && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-emerald-700 text-sm">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{success}</span>
          <button
            type="button"
            onClick={() => setSuccess("")}
            className="ml-auto"
            aria-label="Dismiss success message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && !categoryToDelete && !showModal && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
          <button
            type="button"
            onClick={clearError}
            className="ml-auto"
            aria-label="Dismiss error message"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Categories List */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        {/* Toolbar */}
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-950">All Categories</h3>
            <p className="text-xs text-slate-400 mt-1">
              {categories.length} categories available
            </p>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search categories..."
              aria-label="Search categories"
              className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-slate-950"
            />
          </div>
        </div>

        {/* Loading / Empty / List States */}
        {loading && categories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-7 h-7 text-slate-500 animate-spin" />
            <p className="text-sm text-slate-400 mt-3">Loading categories...</p>
          </div>
        ) : filteredCategories.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-5">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 flex items-center justify-center">
              <Tags className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 mt-4">
              {searchQuery ? "No categories found" : "No categories yet"}
            </h3>
            <p className="text-xs text-slate-400 mt-1 text-center">
              {searchQuery
                ? "Try searching for another category."
                : "Create your first category to organize your products."}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCategories.map((category) => (
              <div
                key={category.id}
                className="flex items-center justify-between gap-4 p-5 hover:bg-slate-50/70 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-11 h-11 shrink-0 rounded-xl bg-slate-100 flex items-center justify-center">
                    <Tags className="w-5 h-5 text-slate-600" />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-semibold text-slate-900 truncate">
                      {category.name}
                    </h4>
                    <p className="text-xs text-slate-400 mt-1 truncate">
                      {category.description || category.slug}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      {category.products_count ?? 0} products
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setCategoryToDelete({
                      id: category.id,
                      name: category.name,
                    });
                  }}
                  disabled={isDeletingId === category.id}
                  title="Delete category"
                  aria-label={`Delete category ${category.name}`}
                  className="w-9 h-9 shrink-0 flex items-center justify-center rounded-xl text-rose-500 hover:bg-rose-50 border border-transparent hover:border-rose-100 transition-colors disabled:opacity-50"
                >
                  {isDeletingId === category.id ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Category Modal */}
      {showModal && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="flex items-center justify-between p-5 border-b border-slate-100">
              <div>
                <h3 id="modal-title" className="text-base font-bold text-slate-950">
                  Add New Category
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Create a category for your products.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                disabled={isSubmitting}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center disabled:opacity-50"
                aria-label="Close modal"
              >
                <X className="w-4 h-4 text-slate-500" />
              </button>
            </div>

            <form onSubmit={handleAddCategory} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Category Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (nameError) setNameError("");
                  }}
                  placeholder="e.g. Outdoor Furniture"
                  required
                  autoFocus
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-slate-950 focus:bg-white transition-colors disabled:opacity-50"
                />
                {nameError && (
                  <p className="text-xs text-rose-600 mt-1.5">{nameError}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Description
                  <span className="font-normal text-slate-400 ml-1">(Optional)</span>
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe this category..."
                  rows={3}
                  disabled={isSubmitting}
                  className="w-full px-3.5 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-slate-950 focus:bg-white resize-none transition-colors disabled:opacity-50"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  disabled={isSubmitting}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !name.trim()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-950 text-white text-xs font-semibold hover:bg-slate-800 disabled:opacity-50 transition-colors"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Create Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Custom Deletion Confirmation Modal */}
      {categoryToDelete && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-modal-title"
        >
          <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">
            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-rose-50 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-6 h-6 text-rose-600" />
                </div>
                <div>
                  <h3 id="delete-modal-title" className="text-base font-bold text-slate-950">
                    Delete Category
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    This action cannot be undone.
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                Are you sure you want to delete <span className="font-semibold text-slate-900">"{categoryToDelete.name}"</span>? Note that categories with associated products cannot be deleted.
              </p>

              {error && (
                <div className="flex items-center gap-2 p-3 rounded-xl bg-rose-50 border border-rose-100 text-rose-700 text-sm">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    clearError();
                    setCategoryToDelete(null);
                  }}
                  disabled={isDeletingId !== null}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDeleteCategory}
                  disabled={isDeletingId !== null}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-500 disabled:opacity-50 transition-colors"
                >
                  {isDeletingId !== null ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Trash2 className="w-4 h-4" />
                  )}
                  Delete Category
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default CategoryManager;