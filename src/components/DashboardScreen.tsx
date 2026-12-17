import { useState } from 'react';
import type { GeneratedStory, HistoryEntry, SavedProduct, ScreenId } from '../types';

interface DashboardScreenProps {
  totalGeneratedCount: number;
  products: SavedProduct[];
  recentStories: GeneratedStory[];
  history: HistoryEntry[];
  onNavigate: (screen: ScreenId) => void;
  onSelectProductForGenerator: (product: SavedProduct) => void;
  onOpenStory: (story: GeneratedStory) => void;
}

function ProductImageCard({
  product,
  onGenerate,
}: {
  product: SavedProduct;
  onGenerate: (product: SavedProduct) => void;
}) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="min-w-[220px] md:min-w-0 bg-surface-container-lowest rounded-xl border border-outline-variant/60 shadow-sm overflow-hidden shrink-0 flex flex-col justify-between">
      <div>
        <div className="h-32 w-full bg-surface-container-low overflow-hidden relative">
          {product.image && !imgError ? (
            <img
              src={product.image}
              alt={`${product.name} — ${product.category}`}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-surface-container to-surface-container-high flex flex-col items-center justify-center gap-1.5 text-primary-container/70">
              <span className="material-symbols-outlined text-[28px]">{product.icon}</span>
              <span className="text-[11px] font-medium text-on-surface-variant px-2 truncate max-w-full">
                {product.name}
              </span>
            </div>
          )}
        </div>
        <div className="p-3.5 pb-2">
          <h4 className="text-[14px] font-semibold text-on-surface truncate">{product.name}</h4>
          <p className="text-[12px] text-on-surface-variant mt-0.5 truncate">{product.category}</p>
        </div>
      </div>
      <div className="px-3.5 pb-3.5 pt-1">
        <button
          type="button"
          onClick={() => onGenerate(product)}
          className="w-full py-2 px-3 rounded-lg bg-surface-container-low text-on-surface text-[12px] font-semibold hover:bg-secondary-container hover:text-on-secondary-fixed transition-colors whitespace-nowrap cursor-pointer min-h-[38px]"
        >
          Generate Story
        </button>
      </div>
    </article>
  );
}

export function DashboardScreen({
  totalGeneratedCount,
  products,
  recentStories,
  history,
  onNavigate,
  onSelectProductForGenerator,
  onOpenStory,
}: DashboardScreenProps) {
  return (
    <div className="max-w-md md:max-w-3xl lg:max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12 space-y-6">
      {/* 1) Welcome Header */}
      <section className="flex items-center justify-between gap-4">
        <div>
          <p className="text-[12px] font-semibold text-secondary tracking-wide mb-0.5">
            Panduan Hidup Digital
          </p>
          <h1 className="font-headline text-[24px] md:text-[30px] font-bold tracking-tight text-on-surface leading-tight">
            Welcome back, Sarah
          </h1>
        </div>
        <div
          className="w-11 h-11 rounded-full bg-primary-container text-on-primary flex items-center justify-center text-[14px] font-semibold shadow-sm ring-2 ring-secondary-container shrink-0"
          aria-label="Sarah account avatar"
        >
          SA
        </div>
      </section>

      {/* Top Desktop Grid: Hero Card + Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5 items-stretch">
        {/* 2) Prominent 'Product Story Generator' Main Hero Card */}
        <section className="lg:col-span-7 relative overflow-hidden rounded-xl bg-primary-container text-on-primary p-5 md:p-6 shadow-md flex flex-col justify-between">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-secondary-container/15 blur-xl pointer-events-none" />
          <div className="absolute -left-6 -bottom-6 w-24 h-24 rounded-full bg-primary-fixed/10 blur-lg pointer-events-none" />
          <div className="relative z-10 space-y-4">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-medium text-secondary-container tracking-wide">
              <span className="material-symbols-outlined material-symbols-filled text-[15px]">
                auto_awesome
              </span>
              <span>AI Story Engine</span>
            </div>
            <div className="space-y-1.5">
              <h2 className="font-headline text-[20px] md:text-[24px] font-semibold text-on-primary leading-snug">
                Product Story Generator
              </h2>
              <p className="text-[14px] md:text-[15px] text-primary-fixed-dim max-w-lg leading-relaxed">
                Turn any product detail into high-converting social narratives in seconds.
              </p>
            </div>
            <div className="pt-1">
              <button
                type="button"
                onClick={() => onNavigate('generator')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-secondary-container text-on-secondary-fixed text-[14px] font-semibold px-5 py-3 rounded-lg shadow-sm hover:bg-secondary-fixed active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap min-h-[44px]"
              >
                <span className="material-symbols-outlined material-symbols-filled text-[20px]">
                  auto_awesome
                </span>
                <span>Create New Story</span>
              </button>
            </div>
          </div>
        </section>

        {/* 3) Stats Row (Bento 2-Column) */}
        <section className="lg:col-span-5 grid grid-cols-2 gap-3 md:gap-4">
          <div className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/60 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[20px]">article</span>
              </div>
              <span className="text-[11px] font-semibold text-secondary tabular-nums">
                +18% this month
              </span>
            </div>
            <div>
              <p className="font-headline text-[30px] md:text-[36px] font-bold text-on-surface leading-tight tabular-nums">
                {totalGeneratedCount}
              </p>
              <p className="text-[13px] md:text-[14px] text-on-surface-variant mt-0.5">
                Total Stories Generated
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/60 shadow-sm flex flex-col justify-between">
            <div className="flex items-center justify-between mb-3">
              <div className="w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center text-primary-container">
                <span className="material-symbols-outlined text-[20px]">collections_bookmark</span>
              </div>
              <span className="text-[11px] font-medium text-on-surface-variant">Active</span>
            </div>
            <div>
              <p className="font-headline text-[30px] md:text-[36px] font-bold text-on-surface leading-tight tabular-nums">
                {products.length}
              </p>
              <p className="text-[13px] md:text-[14px] text-on-surface-variant mt-0.5">
                Saved Products
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* 4) Quick Access: Saved Products */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-headline text-[16px] md:text-[18px] font-semibold text-on-surface">
            Quick Access: Saved Products
          </h3>
          <button
            type="button"
            onClick={() => onNavigate('collection')}
            className="text-[12px] font-semibold text-secondary hover:underline cursor-pointer whitespace-nowrap px-2 py-1"
          >
            View all
          </button>
        </div>

        <div className="flex md:grid md:grid-cols-3 gap-3 md:gap-4 overflow-x-auto md:overflow-visible no-scrollbar pb-1 -mx-4 px-4 md:mx-0 md:px-0">
          {products.slice(0, 3).map((product) => (
            <ProductImageCard
              key={product.id}
              product={product}
              onGenerate={onSelectProductForGenerator}
            />
          ))}
        </div>
      </section>

      {/* Bottom Desktop Grid: Recent Generated Stories + History Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 5) Recent Generated Stories */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-headline text-[16px] md:text-[18px] font-semibold text-on-surface">
              Recent Generated Stories
            </h3>
            <button
              type="button"
              onClick={() => onNavigate('stories')}
              className="text-[12px] font-semibold text-secondary hover:underline cursor-pointer whitespace-nowrap px-2 py-1"
            >
              See all
            </button>
          </div>
          <div className="space-y-3">
            {recentStories.slice(0, 3).map((story) => (
              <article
                key={story.id}
                onClick={() => onOpenStory(story)}
                className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/60 shadow-sm space-y-2 hover:border-primary-container/50 transition-colors cursor-pointer"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-on-surface-variant">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-primary-container">{story.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span className="text-secondary">{story.style}</span>
                  </div>
                  <span className="tabular-nums">{story.createdAt}</span>
                </div>
                <div>
                  <h4 className="text-[14px] md:text-[15px] font-semibold text-on-surface leading-snug">
                    {story.headline}
                  </h4>
                  <p className="text-[13px] md:text-[14px] text-on-surface-variant line-clamp-2 mt-1">
                    {story.hook} {story.development}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-1 text-[11px] text-on-surface-variant">
                  <span className="font-medium">{story.productName}</span>
                  <span className="text-secondary font-medium">Open story</span>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 6) Story Generation History (Compact Timeline) */}
        <section className="lg:col-span-5 space-y-3">
          <h3 className="font-headline text-[16px] md:text-[18px] font-semibold text-on-surface">
            Story Generation History
          </h3>
          <div className="bg-surface-container-lowest rounded-xl p-4 md:p-5 border border-outline-variant/60 shadow-sm">
            <div className="relative pl-5 space-y-4 before:content-[''] before:absolute before:left-[7px] before:top-1.5 before:bottom-1.5 before:w-[1.5px] before:bg-outline-variant">
              {history.slice(0, 5).map((entry) => (
                <div key={entry.id} className="relative">
                  <span
                    className={`absolute -left-5 top-1 w-3.5 h-3.5 rounded-full border-2 border-surface-container-lowest ${
                      entry.dotColor === 'gold'
                        ? 'bg-secondary-container'
                        : entry.dotColor === 'navy'
                          ? 'bg-primary-container'
                          : 'bg-outline-variant'
                    }`}
                  />
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[14px] font-semibold text-on-surface truncate">
                      {entry.title}
                    </p>
                    <span className="text-[11px] text-on-surface-variant shrink-0 tabular-nums">
                      {entry.timeLabel}
                    </span>
                  </div>
                  <p className="text-[13px] text-on-surface-variant mt-0.5">{entry.subtitle}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
