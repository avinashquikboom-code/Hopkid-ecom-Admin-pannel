import React, { useEffect, useState } from 'react';
import { ecommerceAdminApi } from '../services/ecommerceAdminApi';

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<any[]>([]);
  const [brands, setBrands] = useState<any[]>([]);
  const [name, setName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [c, b] = await Promise.all([
        ecommerceAdminApi.getCategories(),
        ecommerceAdminApi.getBrands(),
      ]);
      setCategories(c.data || []);
      setBrands(b.data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load categories.');
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await ecommerceAdminApi.createCategory({
        name: name.trim(),
        slug: name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      });
      setName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create category.');
    }
  };

  const addBrand = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!brandName.trim()) return;
    try {
      await ecommerceAdminApi.createBrand({
        name: brandName.trim(),
        slug: brandName.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      });
      setBrandName('');
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create brand.');
    }
  };

  const removeCategory = async (id: string) => {
    try {
      await ecommerceAdminApi.deleteCategory(id);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Cannot delete category.');
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {error && (
        <div className="lg:col-span-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-bold text-[#DB1215]">
          {error}
        </div>
      )}
      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#242424]">Categories</h2>
        <form onSubmit={addCategory} className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="New category name"
            className="flex-1 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 text-xs font-semibold"
          />
          <button type="submit" className="rounded-xl bg-[#3BA38B] px-4 py-2 text-xs font-bold text-white">
            Add
          </button>
        </form>
        <div className="divide-y divide-[#EBEBEB]">
          {categories.map((c) => (
            <div key={c.id} className="flex items-center justify-between py-2.5 text-xs">
              <div>
                <p className="font-bold text-[#242424]">{c.name}</p>
                <p className="text-[11px] text-[#545454]">{c._count?.products || 0} products</p>
              </div>
              <button
                type="button"
                onClick={() => void removeCategory(c.id)}
                className="rounded-lg border border-rose-200 px-2.5 py-1 font-bold text-[#DB1215]"
              >
                Archive
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-2xl border border-[#EBEBEB] bg-white p-5 shadow-2xs space-y-4">
        <h2 className="text-lg font-extrabold text-[#242424]">Brands</h2>
        <form onSubmit={addBrand} className="flex gap-2">
          <input
            value={brandName}
            onChange={(e) => setBrandName(e.target.value)}
            placeholder="New brand name"
            className="flex-1 rounded-xl border border-[#EBEBEB] bg-[#F8F8F8] px-3 py-2 text-xs font-semibold"
          />
          <button type="submit" className="rounded-xl bg-[#3BA38B] px-4 py-2 text-xs font-bold text-white">
            Add
          </button>
        </form>
        <div className="divide-y divide-[#EBEBEB]">
          {brands.map((b) => (
            <div key={b.id} className="flex items-center justify-between py-2.5 text-xs">
              <p className="font-bold text-[#242424]">{b.name}</p>
              <span className="rounded-full bg-[#EBF7F4] px-2.5 py-0.5 text-[11px] font-bold text-[#057A70]">
                {b.isActive ? 'Active' : 'Inactive'}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
