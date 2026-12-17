import { useState } from 'react';
import type {
  GeneratorFormState,
  SavedProduct,
  StoryLanguage,
  StoryPlatform,
  StoryStyle,
  StoryTone,
} from '../types';

interface StoryGeneratorScreenProps {
  form: GeneratorFormState;
  savedProducts: SavedProduct[];
  isGenerating: boolean;
  errorMessage: string | null;
  onChangeForm: (updater: (prev: GeneratorFormState) => GeneratorFormState) => void;
  onSelectSavedProduct: (product: SavedProduct) => void;
  onSaveCurrentProduct: (form: GeneratorFormState) => void;
  onGenerate: () => void;
}

const STORY_STYLES: StoryStyle[] = [
  'Problem to Solution',
  'Emotional Storytelling',
  'Lifestyle Story',
  'Before & After',
  'Customer POV',
  'Soft Selling',
  'Hard Selling',
  'Curiosity Hook',
  'Viral Marketing Story',
  'Educational Story',
];

const STORY_COUNTS: (3 | 5 | 10)[] = [3, 5, 10];

const LANGUAGES: StoryLanguage[] = ['Bahasa Melayu', 'English', 'Manglish'];

const TONES: StoryTone[] = ['Friendly', 'Professional', 'Funny', 'Emotional', 'Urgent', 'Premium'];

const PLATFORMS: StoryPlatform[] = ['Facebook', 'TikTok', 'Instagram', 'WhatsApp'];

export function StoryGeneratorScreen({
  form,
  savedProducts,
  isGenerating,
  errorMessage,
  onChangeForm,
  onSelectSavedProduct,
  onSaveCurrentProduct,
  onGenerate,
}: StoryGeneratorScreenProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.productName.trim()) {
      setValidationError('Please enter a Product Name before generating stories.');
      document.getElementById('product-name')?.focus();
      return;
    }
    setValidationError(null);
    onGenerate();
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl lg:max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12 space-y-6"
    >
      {/* Page Intro */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold text-secondary tracking-wide mb-1">
            Panduan Hidup Digital
          </p>
          <h1 className="font-headline text-[24px] md:text-[30px] font-bold text-on-surface leading-tight">
            AI Story Generator
          </h1>
          <p className="text-[14px] text-on-surface-variant mt-1">
            Turn product specs into high-converting Malaysian &amp; global sales stories.
          </p>
        </div>

        {/* Quick-Fill Saved Products */}
        {savedProducts.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            <span className="text-[11px] font-semibold text-on-surface-variant shrink-0">
              Quick fill:
            </span>
            {savedProducts.slice(0, 4).map((product) => (
              <button
                key={product.id}
                type="button"
                onClick={() => {
                  setValidationError(null);
                  onSelectSavedProduct(product);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-[12px] font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  form.productName === product.name
                    ? 'bg-primary-container text-on-primary border-primary-container'
                    : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                }`}
              >
                {product.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {(validationError || errorMessage) && (
        <div
          role="alert"
          className="rounded-xl bg-error-container text-on-error-container px-4 py-3 text-[13px] font-medium flex items-center gap-2.5 border border-error/20"
        >
          <span className="material-symbols-outlined text-[18px] shrink-0">error</span>
          <span>{validationError || errorMessage}</span>
        </div>
      )}

      {/* Responsive 2-column workspace on desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 1) Product Details Form */}
        <section className="lg:col-span-7 bg-surface-container-lowest rounded-xl p-4 md:p-5 shadow-sm border border-outline-variant/50 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-primary-container text-[20px]">
                inventory_2
              </span>
              <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                Product Details
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {form.productName.trim() && (
                <button
                  type="button"
                  onClick={() => onSaveCurrentProduct(form)}
                  className="text-[12px] font-semibold text-secondary hover:underline cursor-pointer whitespace-nowrap"
                >
                  Save Product
                </button>
              )}
              <span className="text-[11px] font-medium text-on-surface-variant">Step 1 of 3</span>
            </div>
          </div>

          <div className="space-y-3.5">
            {/* Product Name */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="product-name"
              >
                Product Name
              </label>
              <input
                id="product-name"
                type="text"
                value={form.productName}
                onChange={(e) => {
                  setValidationError(null);
                  onChangeForm((prev) => ({ ...prev, productName: e.target.value }));
                }}
                placeholder="e.g. AeroCharge 200W Smartphone Charger"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              />
            </div>

            {/* Product Category */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="product-category"
              >
                Product Category
              </label>
              <select
                id="product-category"
                value={form.category}
                onChange={(e) => onChangeForm((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              >
                <option value="">Select a category</option>
                <option value="electronics">Electronics &amp; Gadgets</option>
                <option value="beauty">Beauty &amp; Skincare</option>
                <option value="fashion">Fashion &amp; Apparel</option>
                <option value="health">Health &amp; Wellness</option>
                <option value="digital">Digital Products &amp; Courses</option>
                <option value="food">Food &amp; Beverage</option>
              </select>
            </div>

            {/* Product Description + AI Tip */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="product-desc"
              >
                Product Description
              </label>
              <textarea
                id="product-desc"
                rows={3}
                value={form.description}
                onChange={(e) => onChangeForm((prev) => ({ ...prev, description: e.target.value }))}
                placeholder="Briefly describe what your product does..."
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              />
              <div className="mt-1.5 flex items-center gap-1.5 text-on-secondary-container bg-secondary-fixed/40 px-2.5 py-1.5 rounded-lg">
                <span className="material-symbols-outlined material-symbols-filled text-[16px] text-secondary shrink-0">
                  tips_and_updates
                </span>
                <span className="text-[11px] font-medium">
                  Short info is okay—AI turns specs into customer benefits
                </span>
              </div>
            </div>

            {/* Product Features */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="product-features"
              >
                Product Features
              </label>
              <input
                id="product-features"
                type="text"
                value={form.features}
                onChange={(e) => onChangeForm((prev) => ({ ...prev, features: e.target.value }))}
                placeholder="e.g. 200W GaN tech, 4 USB-C ports, smart heat control"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              />
            </div>

            {/* Product Benefits */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="product-benefits"
              >
                Product Benefits
              </label>
              <input
                id="product-benefits"
                type="text"
                value={form.benefits}
                onChange={(e) => onChangeForm((prev) => ({ ...prev, benefits: e.target.value }))}
                placeholder="e.g. Charges laptop & phone to 80% in 20 mins, zero clutter"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              />
            </div>

            {/* Target Audience */}
            <div>
              <label
                className="block text-[12px] font-semibold text-on-surface mb-1.5"
                htmlFor="target-audience"
              >
                Target Audience
              </label>
              <input
                id="target-audience"
                type="text"
                value={form.targetAudience}
                onChange={(e) =>
                  onChangeForm((prev) => ({ ...prev, targetAudience: e.target.value }))
                }
                placeholder="e.g. Busy professionals, travelers, remote workers"
                className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
              />
            </div>

            {/* Price & Special Offer */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  className="block text-[12px] font-semibold text-on-surface mb-1.5"
                  htmlFor="selling-price"
                >
                  Selling Price <span className="text-outline font-normal">(optional)</span>
                </label>
                <input
                  id="selling-price"
                  type="text"
                  value={form.sellingPrice}
                  onChange={(e) =>
                    onChangeForm((prev) => ({ ...prev, sellingPrice: e.target.value }))
                  }
                  placeholder="e.g. RM149"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
                />
              </div>
              <div>
                <label
                  className="block text-[12px] font-semibold text-on-surface mb-1.5"
                  htmlFor="special-offer"
                >
                  Special Offer <span className="text-outline font-normal">(optional)</span>
                </label>
                <input
                  id="special-offer"
                  type="text"
                  value={form.specialOffer}
                  onChange={(e) =>
                    onChangeForm((prev) => ({ ...prev, specialOffer: e.target.value }))
                  }
                  placeholder="e.g. Free 100W Cable"
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-lowest px-3 py-2.5 text-[14px] text-on-surface placeholder:text-outline focus:border-primary-container focus:ring-2 focus:ring-surface-container-high focus:outline-none transition-all"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Right column: Style + Output Settings + CTA */}
        <div className="lg:col-span-5 space-y-5">
          {/* 2) Story Style Selector */}
          <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 shadow-sm border border-outline-variant/50 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  style
                </span>
                <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                  Story Style Selector
                </h2>
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">Step 2 of 3</span>
            </div>

            <div className="flex flex-wrap gap-2">
              {STORY_STYLES.map((style) => {
                const isActive = form.style === style;
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => onChangeForm((prev) => ({ ...prev, style }))}
                    className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold border transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px] ${
                      isActive
                        ? 'bg-primary-container text-on-primary border-primary-container shadow-xs'
                        : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                    }`}
                  >
                    {style}
                  </button>
                );
              })}
            </div>
          </section>

          {/* 3) Output Settings */}
          <section className="bg-surface-container-lowest rounded-xl p-4 md:p-5 shadow-sm border border-outline-variant/50 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container text-[20px]">
                  tune
                </span>
                <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                  Output Settings
                </h2>
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">Step 3 of 3</span>
            </div>

            {/* Number of Stories Segmented Control */}
            <div>
              <span className="block text-[12px] font-semibold text-on-surface mb-2">
                Number of Stories
              </span>
              <div className="grid grid-cols-3 gap-1 p-1 bg-surface-container-low rounded-lg border border-outline-variant/50">
                {STORY_COUNTS.map((cnt) => {
                  const isActive = form.count === cnt;
                  return (
                    <button
                      key={cnt}
                      type="button"
                      onClick={() => onChangeForm((prev) => ({ ...prev, count: cnt }))}
                      className={`py-2 rounded-md text-[14px] font-semibold transition-all cursor-pointer tabular-nums ${
                        isActive
                          ? 'bg-surface-container-lowest text-primary-container shadow-sm'
                          : 'text-on-surface-variant hover:text-on-surface'
                      }`}
                    >
                      {cnt}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language Selector */}
            <div>
              <span className="block text-[12px] font-semibold text-on-surface mb-2">Language</span>
              <div className="grid grid-cols-3 gap-2">
                {LANGUAGES.map((lang) => {
                  const isActive = form.language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => onChangeForm((prev) => ({ ...prev, language: lang }))}
                      className={`rounded-lg py-2 px-2 text-[12px] font-semibold border transition-all active:scale-95 cursor-pointer whitespace-nowrap truncate ${
                        isActive
                          ? 'bg-primary-container text-on-primary border-primary-container'
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {lang}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tone Selector */}
            <div>
              <span className="block text-[12px] font-semibold text-on-surface mb-2">Tone</span>
              <div className="flex flex-wrap gap-2">
                {TONES.map((tone) => {
                  const isActive = form.tone === tone;
                  return (
                    <button
                      key={tone}
                      type="button"
                      onClick={() => onChangeForm((prev) => ({ ...prev, tone }))}
                      className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold border transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px] ${
                        isActive
                          ? 'bg-primary-container text-on-primary border-primary-container'
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {tone}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Platform Selector */}
            <div>
              <span className="block text-[12px] font-semibold text-on-surface mb-2">Platform</span>
              <div className="flex flex-wrap gap-2">
                {PLATFORMS.map((platform) => {
                  const isActive = form.platform === platform;
                  return (
                    <button
                      key={platform}
                      type="button"
                      onClick={() => onChangeForm((prev) => ({ ...prev, platform }))}
                      className={`rounded-lg px-3 py-1.5 text-[12px] font-semibold border transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px] ${
                        isActive
                          ? 'bg-primary-container text-on-primary border-primary-container'
                          : 'bg-surface-container-lowest text-on-surface-variant border-outline-variant hover:bg-surface-container'
                      }`}
                    >
                      {platform}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 4) Prominent Gold/Navy Generate Stories CTA */}
          <div className="pt-1">
            <button
              id="generate-btn"
              type="submit"
              disabled={isGenerating}
              className="w-full flex items-center justify-center gap-2.5 bg-secondary-container hover:bg-secondary-fixed-dim disabled:opacity-75 text-on-secondary-fixed text-[16px] font-semibold py-3.5 px-5 rounded-xl shadow-md active:scale-98 transition-all duration-200 cursor-pointer min-h-[48px]"
            >
              <span
                className={`material-symbols-outlined text-[22px] ${
                  isGenerating ? 'animate-spin' : 'material-symbols-filled'
                }`}
              >
                {isGenerating ? 'progress_activity' : 'auto_awesome'}
              </span>
              <span>{isGenerating ? 'Generating Stories...' : 'Generate Stories'}</span>
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
