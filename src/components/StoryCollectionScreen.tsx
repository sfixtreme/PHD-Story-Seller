import { useState } from 'react';
import type { GeneratedStory, SavedProduct, StoryPlatform } from '../types';

interface StoryCollectionScreenProps {
  products: SavedProduct[];
  savedStories: GeneratedStory[];
  onGenerateFromProduct: (product: SavedProduct) => void;
  onAddProduct: (product: Omit<SavedProduct, 'id' | 'storyCount'>) => void;
  onDeleteStory: (id: string) => void;
  onUpdateStory: (story: GeneratedStory) => void;
  onOpenInReader: (story: GeneratedStory) => void;
  onShowToast: (msg: string) => void;
}

type FilterType = 'all' | 'stories' | 'products' | StoryPlatform;

const FILTER_OPTIONS: { value: FilterType; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'stories', label: 'Saved Stories' },
  { value: 'products', label: 'Saved Products' },
  { value: 'Facebook', label: 'Facebook' },
  { value: 'TikTok', label: 'TikTok' },
  { value: 'Instagram', label: 'Instagram' },
  { value: 'WhatsApp', label: 'WhatsApp' },
];

export function StoryCollectionScreen({
  products,
  savedStories,
  onGenerateFromProduct,
  onAddProduct,
  onDeleteStory,
  onUpdateStory,
  onOpenInReader,
  onShowToast,
}: StoryCollectionScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  const [editingStory, setEditingStory] = useState<GeneratedStory | null>(null);
  const [showAddProductModal, setShowAddProductModal] = useState(false);

  const [newProdName, setNewProdName] = useState('');
  const [newProdCategory, setNewProdCategory] = useState('Tech & Gadgets');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdFeatures, setNewProdFeatures] = useState('');
  const [newProdBenefits, setNewProdBenefits] = useState('');
  const [newProdAudience, setNewProdAudience] = useState('');

  const query = searchQuery.trim().toLowerCase();

  const showProductsSection = activeFilter === 'all' || activeFilter === 'products';
  const showStoriesSection = activeFilter !== 'products';

  const filteredProducts = products.filter((p) => {
    if (!query) return true;
    return `${p.name} ${p.category} ${p.description}`.toLowerCase().includes(query);
  });

  const filteredStories = savedStories.filter((s) => {
    const matchesPlatform =
      activeFilter === 'all' || activeFilter === 'stories' || s.platform === activeFilter;
    const matchesQuery =
      !query ||
      `${s.headline} ${s.productName} ${s.style} ${s.platform} ${s.hook} ${s.development}`
        .toLowerCase()
        .includes(query);
    return matchesPlatform && matchesQuery;
  });

  const totalSavedCount = products.length + savedStories.length;

  function handleSaveNewProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newProdName.trim()) {
      onShowToast('Please enter a product name');
      return;
    }
    const categoryValueMap: Record<string, string> = {
      'Tech & Gadgets': 'electronics',
      'Skincare & Beauty': 'beauty',
      Workspace: 'electronics',
      'Fashion & Apparel': 'fashion',
      'Health & Wellness': 'health',
      'Digital Products': 'digital',
      'Food & Beverage': 'food',
    };
    onAddProduct({
      name: newProdName.trim(),
      category: newProdCategory,
      categoryValue: categoryValueMap[newProdCategory] || 'electronics',
      description: newProdDesc.trim() || `${newProdName.trim()} crafted for everyday value.`,
      features: newProdFeatures.trim(),
      benefits: newProdBenefits.trim(),
      targetAudience: newProdAudience.trim() || 'Everyday buyers',
      icon: 'inventory_2',
    });
    setNewProdName('');
    setNewProdDesc('');
    setNewProdFeatures('');
    setNewProdBenefits('');
    setNewProdAudience('');
    setShowAddProductModal(false);
    onShowToast('Product saved to collection');
  }

  function handleSaveEditedStory(e: React.FormEvent) {
    e.preventDefault();
    if (!editingStory) return;
    onUpdateStory(editingStory);
    setEditingStory(null);
    onShowToast('Story updated');
  }

  return (
    <div className="max-w-md md:max-w-3xl lg:max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12 space-y-6">
      {/* Page Header */}
      <section className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold text-secondary tracking-wider">
            PANDUAN HIDUP DIGITAL
          </p>
          <h1 className="font-headline text-[24px] md:text-[30px] font-bold text-primary-container mt-0.5 leading-tight">
            Story Collection
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[12px] font-semibold text-on-secondary-fixed-variant bg-secondary-fixed/70 px-3 py-1 rounded-lg tabular-nums">
            {totalSavedCount} Saved
          </span>
        </div>
      </section>

      {/* Search Bar & Filter Chips */}
      <section className="space-y-3">
        <div className="relative">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved stories or products..."
            aria-label="Search saved stories or products"
            className="w-full bg-surface-container-lowest border border-outline-variant rounded-lg pl-11 pr-10 py-3 text-[14px] text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none focus:border-primary-container focus:ring-2 focus:ring-surface-variant transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-on-surface p-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        {/* Interactive Filter Tabs */}
        <div
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
          role="tablist"
          aria-label="Collection filters"
        >
          {FILTER_OPTIONS.map((opt) => {
            const isActive = activeFilter === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveFilter(opt.value)}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-[12px] font-semibold transition-all active:scale-95 whitespace-nowrap cursor-pointer min-h-[36px] ${
                  isActive
                    ? 'bg-primary-container text-on-primary shadow-sm'
                    : 'bg-surface-container-lowest border border-outline-variant text-on-surface-variant hover:bg-surface-container'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Saved Products Section */}
      {showProductsSection && (
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <h2 className="font-headline text-[16px] md:text-[18px] font-semibold text-primary-container">
                Saved Products
              </h2>
              <span className="text-[12px] text-on-surface-variant tabular-nums">
                {filteredProducts.length} Active
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowAddProductModal(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold hover:opacity-95 transition-all cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add Product</span>
            </button>
          </div>

          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  onClick={() => onGenerateFromProduct(product)}
                  className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-4 shadow-sm flex flex-col justify-between gap-3 hover:border-primary-container transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center ${
                        product.icon === 'spa'
                          ? 'bg-secondary-fixed/40 border-secondary-fixed-dim/40 text-on-secondary-fixed-variant'
                          : 'bg-primary-container/5 border-outline-variant/50 text-primary-container'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{product.icon}</span>
                    </div>
                    <span className="text-[11px] font-medium text-on-secondary-fixed-variant tabular-nums">
                      {product.storyCount} stories
                    </span>
                  </div>
                  <div>
                    <h3 className="text-[14px] md:text-[15px] font-semibold text-primary-container leading-snug">
                      {product.name}
                    </h3>
                    <p className="text-[12px] text-on-surface-variant mt-0.5">{product.category}</p>
                  </div>
                  <div className="pt-1 border-t border-surface-container flex items-center justify-between text-[11px] font-semibold text-secondary">
                    <span>{product.sellingPrice || 'Ready to pitch'}</span>
                    <span>Generate →</span>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-6 text-center space-y-2">
              <p className="text-[14px] font-semibold text-primary-container">No products match "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-[12px] font-semibold text-secondary hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )}
        </section>
      )}

      {/* Saved Stories Section */}
      {showStoriesSection && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[16px] md:text-[18px] font-semibold text-primary-container">
              Saved Stories
            </h2>
            <span className="text-[12px] text-on-surface-variant tabular-nums">
              {filteredStories.length} {filteredStories.length === 1 ? 'Story' : 'Stories'}
            </span>
          </div>

          {filteredStories.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4">
              {filteredStories.map((story) => (
                <article
                  key={story.id}
                  className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-4 shadow-sm space-y-3 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <div className="flex items-center gap-1.5 text-on-surface-variant">
                        <span className="font-semibold text-secondary">{story.style}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-primary-container">{story.platform}</span>
                      </div>
                      <span className="text-on-surface-variant tabular-nums">{story.createdAt}</span>
                    </div>

                    <div
                      onClick={() => onOpenInReader(story)}
                      className="cursor-pointer group"
                    >
                      <h3 className="text-[16px] font-semibold text-primary-container leading-snug group-hover:text-secondary transition-colors">
                        {story.headline}
                      </h3>
                      <p className="text-[14px] text-on-surface-variant mt-1.5 line-clamp-2">
                        {story.hook} {story.development}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2.5 border-t border-surface-container flex items-center justify-between gap-2">
                    <span className="text-[12px] font-medium text-on-surface-variant truncate">
                      {story.productName}
                    </span>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          const text = [
                            story.headline,
                            story.hook,
                            story.development,
                            story.intro,
                            story.benefits,
                            story.emotion,
                            story.cta,
                          ].join('\n\n');
                          navigator.clipboard?.writeText(text).catch(() => {});
                          onShowToast('Story copied to clipboard');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">content_copy</span>
                        <span>Copy</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingStory({ ...story })}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-primary-container hover:bg-surface-container active:scale-95 transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">edit</span>
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onDeleteStory(story.id);
                          onShowToast('Story removed from collection');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[12px] font-semibold text-error hover:bg-error-container/50 active:scale-95 transition-all cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-[15px]">delete</span>
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="bg-surface-container-lowest border border-outline-variant/70 rounded-xl p-8 text-center space-y-2">
              <span className="material-symbols-outlined text-[32px] text-on-surface-variant">
                collections_bookmark
              </span>
              <p className="text-[15px] font-semibold text-primary-container">No matching items found</p>
              <p className="text-[13px] text-on-surface-variant">
                Try another keyword or clear your active filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveFilter('all');
                }}
                className="mt-2 inline-flex items-center px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[12px] font-semibold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>
      )}

      {/* Edit Story Modal */}
      {editingStory && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Edit saved story"
        >
          <div className="bg-surface-container-lowest w-full md:max-w-xl rounded-t-2xl md:rounded-2xl shadow-xl border border-outline-variant/60 max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/40">
              <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                Edit Saved Story
              </h3>
              <button
                type="button"
                onClick={() => setEditingStory(null)}
                aria-label="Close editor"
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveEditedStory} className="p-5 space-y-3.5 overflow-y-auto">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Headline
                </label>
                <input
                  type="text"
                  value={editingStory.headline}
                  onChange={(e) => setEditingStory({ ...editingStory, headline: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Opening Hook
                </label>
                <textarea
                  rows={2}
                  value={editingStory.hook}
                  onChange={(e) => setEditingStory({ ...editingStory, hook: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Story Development
                </label>
                <textarea
                  rows={3}
                  value={editingStory.development}
                  onChange={(e) =>
                    setEditingStory({ ...editingStory, development: e.target.value })
                  }
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Product Introduction
                </label>
                <textarea
                  rows={2}
                  value={editingStory.intro}
                  onChange={(e) => setEditingStory({ ...editingStory, intro: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Product Benefits
                </label>
                <textarea
                  rows={2}
                  value={editingStory.benefits}
                  onChange={(e) => setEditingStory({ ...editingStory, benefits: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Emotional Connection
                </label>
                <textarea
                  rows={2}
                  value={editingStory.emotion}
                  onChange={(e) => setEditingStory({ ...editingStory, emotion: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Closing CTA
                </label>
                <textarea
                  rows={2}
                  value={editingStory.cta}
                  onChange={(e) => setEditingStory({ ...editingStory, cta: e.target.value })}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingStory(null)}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-primary-container text-on-primary text-[13px] font-semibold hover:opacity-95 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProductModal && (
        <div
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end md:items-center justify-center p-0 md:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Add product to collection"
        >
          <div className="bg-surface-container-lowest w-full md:max-w-lg rounded-t-2xl md:rounded-2xl shadow-xl border border-outline-variant/60">
            <div className="flex items-center justify-between px-5 py-4 border-b border-outline-variant/40">
              <h3 className="font-headline text-[18px] font-semibold text-on-surface">
                Save New Product
              </h3>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                aria-label="Close modal"
                className="p-1.5 rounded-lg text-on-surface-variant hover:bg-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveNewProduct} className="p-5 space-y-3.5">
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Kopi Tarik Premium Pack"
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Category
                </label>
                <select
                  value={newProdCategory}
                  onChange={(e) => setNewProdCategory(e.target.value)}
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                >
                  <option value="Tech & Gadgets">Tech & Gadgets</option>
                  <option value="Skincare & Beauty">Skincare & Beauty</option>
                  <option value="Workspace">Workspace</option>
                  <option value="Fashion & Apparel">Fashion & Apparel</option>
                  <option value="Health & Wellness">Health & Wellness</option>
                  <option value="Digital Products">Digital Products</option>
                  <option value="Food & Beverage">Food & Beverage</option>
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Short overview of what this product does..."
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Key Features
                </label>
                <input
                  type="text"
                  value={newProdFeatures}
                  onChange={(e) => setNewProdFeatures(e.target.value)}
                  placeholder="e.g. Zero added sugar, ready in 10 seconds"
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Key Benefits
                </label>
                <input
                  type="text"
                  value={newProdBenefits}
                  onChange={(e) => setNewProdBenefits(e.target.value)}
                  placeholder="e.g. Smooth cafe-grade taste at home"
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-on-surface mb-1">
                  Target Audience
                </label>
                <input
                  type="text"
                  value={newProdAudience}
                  onChange={(e) => setNewProdAudience(e.target.value)}
                  placeholder="e.g. Busy parents, office coffee lovers"
                  className="w-full rounded-lg border border-outline-variant px-3 py-2 text-[14px] text-on-surface focus:border-primary-container focus:outline-none"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-[13px] font-semibold text-on-surface-variant hover:bg-surface-container cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-fixed text-[13px] font-semibold hover:bg-secondary-fixed cursor-pointer"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
