
import { useEffect, useState } from "react";
import {
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  archiveProduct,
  restoreProduct,
} from "../../services/api";

const initialForm = {
  name: "",
  description: "",
  price: "",
  currency: "NGN",
  stock_quantity: "",
};

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState(null);

  // Load products from the backend
  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");

        const data = await getAdminProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Handle text and select inputs
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Handle image selection
  const handleImageChange = (e) => {
    setImage(e.target.files[0] || null);
  };

  const handleEdit = (product) => {
  setEditingProduct(product);

  setForm({
    name: product.name,
    description: product.description || "",
    price: (Number(product.price_cents) / 100).toString(),
    currency: product.currency,
    stock_quantity: product.stock_quantity.toString(),
  });

  setImage(null);
  setError("");
  setSuccess("");
  setShowForm(true);
};


const handleArchive = async (product) => {
  const confirmed = window.confirm(
    `Are you sure you want to archive "${product.name}"? It will no longer appear in your shop.`
  );

  if (!confirmed) return;

  try {
    setError("");
    setSuccess("");

    await archiveProduct(product.id);

    setProducts((previous) =>
      previous.filter((item) => item.id !== product.id)
    );

    setSuccess("Product archived successfully!");
  } catch (err) {
    setError(err.message || "Unable to archive product.");
  }
};

const handlePermanentDelete = async (product) => {
  const confirmed = window.confirm(
    `Are you sure you want to permanently delete "${product.name}"? This action cannot be undone.`
  );

  if (!confirmed) return;

  try {
    setError("");
    setSuccess("");

    await deleteProduct(product.id);

    setProducts((previous) =>
      previous.filter((item) => item.id !== product.id)
    );

    setSuccess("Product permanently deleted successfully!");
  } catch (err) {
    setError(err.message || "Unable to delete product.");
  }
};

const handleRestore = async (product) => {
  const confirmed = window.confirm(
    `Are you sure you want to restore "${product.name}"? It will become visible in your shop again.`
  );

  if (!confirmed) return;

  try {
    setError("");
    setSuccess("");

    const restoredProduct = await restoreProduct(product.id);

    setProducts((previous) =>
      previous.map((item) =>
        item.id === restoredProduct.id
          ? { ...item, ...restoredProduct }
          : item
      )
    );

    setSuccess("Product restored successfully!");
  } catch (err) {
    setError(err.message || "Unable to restore product.");
  }
};

  // Submit a new product

const handleSubmit = async (e) => {
  e.preventDefault();

  setError("");
  setSuccess("");

  if (!editingProduct && !image) {
    setError("Please select a product image.");
    return;
  }

  try {
    setSaving(true);

    const productDetails = {
      ...form,
      image,
    };

    if (editingProduct) {
      // Update an existing product
      const updatedProduct = await updateProduct(
        editingProduct.id,
        productDetails
      );

      setProducts((previous) =>
        previous.map((product) =>
          product.id === updatedProduct.id
            ? updatedProduct
            : product
        )
      );

      setSuccess("Product updated successfully!");
    } else {
      // Create a new product
      const newProduct = await createProduct(productDetails);

      setProducts((previous) => [newProduct, ...previous]);

      setSuccess("Product created successfully!");
    }

    setForm(initialForm);
    setImage(null);
    setEditingProduct(null);
    // e.currentTarget.reset();
    setShowForm(false);

 } catch (err) {
  console.log("PRODUCT UPDATE ERROR:", err);
  console.log("ERROR MESSAGE:", err.message);

  setError(err.message || "Unable to save product.");
} finally {
    setSaving(false);
  }
};

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">
            Products
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            View and manage all products in your store.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            setError("");
            setSuccess("");
          }}
          className="rounded-lg bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          {showForm ? "Close Form" : "+ Add New Product"}
        </button>
      </section>

      {/* Feedback messages */}
      {error && (
        <div className="rounded-lg bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-50 p-4 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* Add product form */}
      {showForm && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-6 text-lg font-bold text-slate-800">
            {editingProduct ? "Edit Product" : "Add New Product"}
          </h3>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Product Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter product name"
                required
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Description
              </label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe your product"
                rows="4"
                className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Currency
                </label>

                <select
                  name="currency"
                  value={form.currency}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                >
                  <option value="NGN">NGN (₦)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Stock Quantity
                </label>

                <input
                  type="number"
                  name="stock_quantity"
                  value={form.stock_quantity}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  step="1"
                  required
                  className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:border-indigo-500"
                />
              </div>

            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Product Image
              </label>

                <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    required={!editingProduct}
                    className="block w-full rounded-lg border border-slate-300 p-3 text-sm"
                />

              <p className="mt-2 text-xs text-slate-400">
                Maximum image size: 5MB.
              </p>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
                {saving
                ? "Saving Product..."
                : editingProduct
                ? "Update Product"
                : "Save Product"}
            </button>

          </form>
        </section>
      )}

      {/* Product summary */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <p className="text-sm font-medium text-slate-500">
          Total Products
        </p>

        <h3 className="mt-3 text-3xl font-bold text-slate-800">
          {products.length}
        </h3>
      </section>

      {/* Products table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-200 px-6 py-5">
          <h3 className="font-bold text-slate-800">
            All Products
          </h3>
        </div>

        {loading ? (
          <div className="p-10 text-center text-slate-500">
            Loading products...
          </div>
        ) : error && products.length === 0 ? (
          <div className="p-10 text-center text-red-600">
            {error}
          </div>
        ) : products.length === 0 ? (
          <div className="p-10 text-center text-slate-500">
            No products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left">

              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4">Product</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Stock</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Product ID</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50">

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <img
                          src={product.image_url}
                          alt={product.name}
                          className="h-14 w-14 rounded-lg border border-slate-200 object-cover"
                        />

                        <div>
                          <p className="font-semibold text-slate-800">
                            {product.name}
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            {product.description || "No description"}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm font-medium text-slate-700">
                      {new Intl.NumberFormat("en-NG", {
                        style: "currency",
                        currency: product.currency,
                      }).format(Number(product.price_cents) / 100)}
                    </td>

                    <td className="px-6 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        Number(product.stock_quantity) > 0
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}>
                        {product.stock_quantity} in stock
                      </span>
                    </td>

                    <td className="px-6 py-4">
                        <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            product.is_active
                                ? "bg-green-100 text-green-700"
                                : "bg-slate-100 text-slate-600"
                            }`}
                        >
                            {product.is_active ? "Active" : "Archived"}
                        </span>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-500">
                      #{product.id}
                    </td>

                    <td className="px-6 py-4">
                        
                        <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => handleEdit(product)}
                            className="rounded-lg bg-indigo-50 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:bg-indigo-100"
                        >
                            Edit
                        </button>

                        {product.is_active ? (
                            <button
                            type="button"
                            onClick={() => handleArchive(product)}
                            className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100"
                            >
                            Archive
                            </button>
                        ) : (
                            <button
                            type="button"
                            onClick={() => handleRestore(product)}
                            className="rounded-lg bg-green-50 px-4 py-2 text-sm font-semibold text-green-600 transition hover:bg-green-100"
                            >
                            Restore
                            </button>
                        )}

                        <button
                            type="button"
                            onClick={() => handlePermanentDelete(product)}
                            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-700"
                        >
                            Delete
                        </button>
                        </div>

                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          </div>
        )}
      </section>

    </div>
  );
}

export default AdminProducts;
