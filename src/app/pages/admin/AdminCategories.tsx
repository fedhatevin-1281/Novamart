import { useEffect, useMemo, useState } from "react";
import { Plus, Edit, Trash2 } from 'lucide-react';
import {
  createCategory,
  editCategory,
  getCategories,
  removeCategory,
  type CategoryRecord,
} from "../../lib/analytics";
import { getProducts } from "../../lib/products";

export function AdminCategories() {
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [categoryProductCounts, setCategoryProductCounts] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError("");
      try {
        const [categoryRows, productRows] = await Promise.all([getCategories(), getProducts()]);
        setCategories(categoryRows);
        const counts = productRows.reduce<Record<string, number>>((acc, product) => {
          acc[product.category] = (acc[product.category] ?? 0) + 1;
          return acc;
        }, {});
        setCategoryProductCounts(counts);
      } catch (loadError) {
        console.error(loadError);
        setError("Could not load categories.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({ name: "", description: "" });
  };

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.name.localeCompare(b.name)),
    [categories],
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      if (editingId) {
        const updated = await editCategory(editingId, {
          name: formData.name.trim(),
          description: formData.description.trim(),
        });
        setCategories((prev) => prev.map((item) => (item.id === editingId ? updated : item)));
      } else {
        const created = await createCategory({
          id: crypto.randomUUID(),
          name: formData.name.trim(),
          description: formData.description.trim(),
        });
        setCategories((prev) => [created, ...prev]);
      }
      resetForm();
    } catch (submitError) {
      console.error(submitError);
      setError("Could not save category.");
    }
  };

  const handleEdit = (category: CategoryRecord) => {
    setFormData({
      name: category.name,
      description: category.description,
    });
    setEditingId(category.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this category?')) {
      setError("");
      try {
        await removeCategory(id);
        setCategories((prev) => prev.filter((item) => item.id !== id));
      } catch (deleteError) {
        console.error(deleteError);
        setError("Could not delete category.");
      }
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-4xl font-bold mb-2">Categories</h1>
          <p className="text-foreground/60">Organize your product categories</p>
        </div>
        <button
          onClick={() => {
            setShowForm(true);
            setEditingId(null);
            setFormData({ name: '', description: '' });
          }}
          className="px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center gap-2 hover:shadow-lg hover:shadow-primary/30 transition-all"
        >
          <Plus className="w-5 h-5" />
          Add Category
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
          {error}
        </div>
      )}

      {showForm && (
        <div className="bg-card rounded-xl p-6 border border-border mb-8">
          <h2 className="text-2xl font-semibold mb-6">
            {editingId ? 'Edit Category' : 'Add New Category'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block mb-2">Category Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label className="block mb-2">Description</label>
              <textarea
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-3 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 min-h-24"
              />
            </div>
            <div className="flex gap-3">
              <button
                type="submit"
                className="px-6 py-3 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all"
              >
                {editingId ? 'Update Category' : 'Add Category'}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetForm();
                }}
                className="px-6 py-3 rounded-lg bg-muted text-foreground hover:bg-muted/80 transition-all"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedCategories.map((category) => {
          const productCount = categoryProductCounts[category.name] ?? 0;
          return (
          <div key={category.id} className="bg-card rounded-xl p-6 border border-border hover:border-primary transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center">
                <span className="text-2xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  {productCount}
                </span>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => handleEdit(category)}
                  className="p-2 hover:bg-primary/10 rounded-lg transition-colors text-primary"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(category.id)}
                  className="p-2 hover:bg-destructive/10 rounded-lg transition-colors text-destructive"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <h3 className="text-xl font-bold mb-2">{category.name}</h3>
            <p className="text-foreground/60 text-sm mb-3">{category.description}</p>
            <p className="text-xs text-muted-foreground">
              {productCount} {productCount === 1 ? 'product' : 'products'}
            </p>
          </div>
        )})}
        {isLoading && <p className="text-foreground/60">Loading categories...</p>}
      </div>
    </div>
  );
}
