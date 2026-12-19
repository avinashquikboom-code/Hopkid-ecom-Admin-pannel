import React, { useEffect, useState } from 'react';
import { HopkidIcon } from '../components/common/HopkidIcon';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<any | null>(null);

  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    categoryId: '',
    brandId: '',
    basePrice: '499',
    mrp: '699',
    taxRate: '5',
    status: 'ACTIVE',
    imageUrl: '',
    sku: '',
    variantTitle: 'Default',
    size: '4-5Y',
    color: 'Mint',
  });

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pRes, cRes, bRes] = await Promise.all([
        ecommerceAdminApi.getProducts(search ? `search=${encodeURIComponent(search)}` : ''),
        ecommerceAdminApi.getCategories(),
        ecommerceAdminApi.getBrands(),
      ]);
      setProducts(pRes.data || []);
      setCategories(cRes.data || []);
      setBrands(bRes.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm({
      name: '',
      slug: '',
      description: '',
      categoryId: categories[0]?.id || '',
      brandId: brands[0]?.id || '',
      basePrice: '499',
      mrp: '699',
      taxRate: '5',
      status: 'ACTIVE',
      imageUrl: '',
      sku: `HK-${Date.now().toString().slice(-6)}`,
      variantTitle: 'Default',
      size: '4-5Y',
      color: 'Mint',
    });
    setDrawerOpen(true);
  };

  const openEdit = (p: any) => {
    setEditing(p);
    setForm({
      name: p.name || '',
      slug: p.slug || '',
      description: p.description || '',
      categoryId: p.categoryId || '',
      brandId: p.brandId || '',
      basePrice: String(p.basePrice || 0),
      mrp: String(p.mrp || 0),
      taxRate: String(p.taxRate || 0),
      status: p.status || 'ACTIVE',
      imageUrl: Array.isArray(p.images) ? p.images[0] || '' : '',
      sku: p.variants?.[0]?.sku || '',
      variantTitle: p.variants?.[0]?.title || 'Default',
      size: p.variants?.[0]?.size || '',
      color: p.variants?.[0]?.color || '',
    });
    setDrawerOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editing) {
        await ecommerceAdminApi.updateProduct(editing.id, {
          name: form.name,
          description: form.description,
          categoryId: form.categoryId || null,
          brandId: form.brandId || null,
          basePrice: Number(form.basePrice),
          mrp: Number(form.mrp),
          taxRate: Number(form.taxRate),
          status: form.status,
          images: form.imageUrl ? [form.imageUrl] : [],
        });
      } else {
        const slug = form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        await ecommerceAdminApi.createProduct({
          name: form.name,
          slug,
          description: form.description,
          categoryId: form.categoryId || null,
          brandId: form.brandId || null,
          basePrice: Number(form.basePrice),
          mrp: Number(form.mrp),
          taxRate: Number(form.taxRate),
          status: form.status,
          images: form.imageUrl ? [form.imageUrl] : [],
          variants: [
            {
              sku: form.sku || `HK-${Date.now()}`,
              title: form.variantTitle || 'Default',
              size: form.size || undefined,
              color: form.color || undefined,
              mrp: Number(form.mrp),
              sellingPrice: Number(form.basePrice),
            },
          ],
        });
      }
      setDrawerOpen(false);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  const handleArchive = async (id: string) => {
    if (!window.confirm('Archive this product?')) return;
    try {
      await ecommerceAdminApi.deleteProduct(id);
      await loadAll();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to archive product.');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs">
        <div>
          <h1 className="text-2xl font-extrabold text-[#242424]">Products Catalog</h1>
          <p className="text-xs font-medium text-[#545454]">
            Manage kids fashion products, variants, pricing, and visibility across Web & Flutter App.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products or SKU..."
            className="h-10 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 text-xs font-semibold"
          />
          <button
            type="button"
            onClick={() => void loadAll()}
            className="h-10 rounded-xl border border-[#EBEBEB] bg-white px-3 text-xs font-bold text-[#242424] hover:bg-[#EBF7F4]"
          >
            Search
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-[#3BA38B] px-4 text-xs font-bold text-white hover:bg-[#057A70]"
          >
            <HopkidIcon name="tshirt" className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}

      <div className="overflow-x-auto rounded-2xl border border-[#EBEBEB] bg-white shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#EBEBEB] bg-[#F8F8F8] text-[#545454] uppercase">
            <tr>
              <th className="px-4 py-3 font-bold">Product</th>
              <th className="px-4 py-3 font-bold">Category</th>
              <th className="px-4 py-3 font-bold">Price / MRP</th>
              <th className="px-4 py-3 font-bold">Variants</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EBEBEB]">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#545454]">
                  Loading products...
                </td>
              </tr>
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-[#545454]">
                  No products found. Click "Add Product" to create one.
                </td>
              </tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="hover:bg-[#EBF7F4]/40">
                  <td className="px-4 py-3 font-bold text-[#242424]">
                    <div>{p.name}</div>
                    <div className="text-[11px] font-medium text-[#545454]">{p.slug}</div>
                  </td>
                  <td className="px-4 py-3 text-[#545454]">{p.category?.name || 'Uncategorized'}</td>
                  <td className="px-4 py-3 font-bold text-[#242424]">
                    ₹{p.basePrice} <span className="text-[11px] font-normal text-[#545454] line-through">₹{p.mrp}</span>
                  </td>
                  <td className="px-4 py-3 text-[#545454]">{p.variants?.length || 0} variant(s)</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full bg-[#EBF7F4] px-2.5 py-1 text-[11px] font-bold text-[#057A70]">
                      {p.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      className="rounded-lg border border-[#EBEBEB] px-2.5 py-1 font-bold text-[#242424] hover:bg-[#EBF7F4]"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleArchive(p.id)}
                      className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-[#DB1215] hover:bg-rose-50"
                    >
                      Archive
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40">
          <div className="h-full w-full max-w-md overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#EBEBEB] pb-3">
              <h2 className="text-lg font-extrabold text-[#242424]">
                {editing ? 'Edit Product' : 'Create Product'}
              </h2>
              <button type="button" onClick={() => setDrawerOpen(false)} className="text-xs font-bold text-[#545454]">
                Close
              </button>
            </div>
            <form onSubmit={handleSave} className="mt-4 space-y-3 text-xs">
              <input
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
              />
              {!editing && (
                <input
                  placeholder="Slug (auto if blank)"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                />
              )}
              <textarea
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={form.categoryId}
                  onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
                  className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                >
                  <option value="">No Category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                >
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DRAFT">DRAFT</option>
                  <option value="INACTIVE">INACTIVE</option>
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Selling Price"
                  value={form.basePrice}
                  onChange={(e) => setForm({ ...form, basePrice: e.target.value })}
                  className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                />
                <input
                  required
                  type="number"
                  placeholder="MRP"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                />
                <input
                  type="number"
                  placeholder="Tax %"
                  value={form.taxRate}
                  onChange={(e) => setForm({ ...form, taxRate: e.target.value })}
                  className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                />
              </div>
              <input
                placeholder="Primary Image URL"
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
              />
              {!editing && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    required
                    placeholder="Initial Variant SKU"
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                  />
                  <input
                    required
                    placeholder="Variant Title (e.g. 4-5Y / Mint)"
                    value={form.variantTitle}
                    onChange={(e) => setForm({ ...form, variantTitle: e.target.value })}
                    className="rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2.5 font-semibold"
                  />
                </div>
              )}
              <button
                type="submit"
                className="w-full rounded-xl bg-[#3BA38B] py-3 text-xs font-extrabold text-white hover:bg-[#057A70]"
              >
                {editing ? 'Update Product' : 'Save Product'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
