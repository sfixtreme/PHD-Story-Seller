import { useState } from 'react';
import type { GeneratedStory, ScreenId } from '../types';

export type RefineAction =
  | 'another_version'
  | 'regenerate'
  | 'rewrite'
  | 'shorter'
  | 'more_persuasive';

interface GeneratedStoriesScreenProps {
  stories: GeneratedStory[];
  activeIndex: number;
  savedStoryIds: Set<string>;
  refiningAction: RefineAction | null;
  onSelectIndex: (index: number) => void;
  onToggleSaveStory: (story: GeneratedStory) => void;
  onRefineStory: (story: GeneratedStory, action: RefineAction) => void;
  onNavigate: (screen: ScreenId) => void;
  onShowToast: (msg: string) => void;
}

export function GeneratedStoriesScreen({
  stories,
  activeIndex,
  savedStoryIds,
  refiningAction,
  onSelectIndex,
  onToggleSaveStory,
  onRefineStory,
  onNavigate,
  onShowToast,
}: GeneratedStoriesScreenProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (stories.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 pt-10 pb-24 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-xl bg-primary-container text-secondary-container flex items-center justify-center">
          <span className="material-symbols-outlined text-[28px]">article</span>
        </div>
        <h1 className="font-headline text-[22px] font-bold text-on-surface">No Stories Ready Yet</h1>
        <p className="text-[14px] text-on-surface-variant max-w-md mx-auto">
          Head to the Story Generator to craft high-converting narratives tailored to your product and audience.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('generator')}
          className="inline-flex items-center gap-2 bg-secondary-container text-on-secondary-fixed font-semibold text-[14px] px-5 py-3 rounded-lg shadow-sm hover:bg-secondary-fixed cursor-pointer"
        >
          <span className="material-symbols-outlined material-symbols-filled text-[18px]">
            auto_awesome
          </span>
          <span>Open Story Generator</span>
        </button>
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, stories.length - 1);
  const current = stories[safeIndex];
  const isSaved = savedStoryIds.has(current.id) || Boolean(current.saved);

  function handleCopy() {
    const fullText = [
      current.headline,
      current.hook,
      current.development,
      current.intro,
      current.benefits,
      current.emotion,
      current.cta,
    ].join('\n\n');

    navigator.clipboard?.writeText(fullText).catch(() => {});
    setCopiedId(current.id);
    onShowToast('Story copied to clipboard!');
    setTimeout(() => setCopiedId(null), 1800);
  }

  return (
    <div className="max-w-2xl lg:max-w-6xl mx-auto px-4 md:px-6 pt-5 pb-24 md:pb-12 space-y-5">
      {/* Product & Generation Context Bento Header */}
      <section className="bg-primary-container text-on-primary rounded-xl p-4 md:p-5 shadow-sm">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-secondary-container">
              <span className="material-symbols-outlined material-symbols-filled text-[14px]">
                check_circle
              </span>
              <span>AI Story Ready</span>
            </div>
            <h1 className="font-headline text-[22px] md:text-[26px] font-bold text-on-primary pt-0.5 leading-snug">
              {current.productName}
            </h1>
            <p className="text-[13px] md:text-[14px] text-on-primary-container">
              {current.platform} • {current.tone} • {current.language} • {current.style}
            </p>
          </div>
          <div className="shrink-0 bg-surface-container-lowest/10 backdrop-blur-sm rounded-lg px-3.5 py-2 text-center border border-on-primary/10">
            <span className="block text-[11px] text-secondary-fixed">Story</span>
            <span className="text-[16px] font-semibold text-on-primary tabular-nums">
              {safeIndex + 1} of {stories.length}
            </span>
          </div>
        </div>

        {/* Story Switcher Tabs */}
        <div className="flex items-center gap-2 mt-4 pt-3 border-t border-on-primary/10 overflow-x-auto no-scrollbar">
          {stories.map((s, idx) => {
            const isTabActive = idx === safeIndex;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectIndex(idx)}
                className={`shrink-0 py-1.5 px-4 rounded-lg text-[12px] font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap min-h-[36px] ${
                  isTabActive
                    ? 'bg-secondary-container text-on-secondary-container shadow-xs'
                    : 'bg-on-primary/10 text-on-primary hover:bg-on-primary/20'
                }`}
              >
                Story {idx + 1}
              </button>
            );
          })}
        </div>
      </section>

      {/* Main Content Split on Desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Generated Story Card */}
        <article className="lg:col-span-8 bg-surface-container-lowest rounded-xl border border-outline-variant/60 shadow-sm overflow-hidden">
          {/* Card Top Bar */}
          <div className="flex items-center justify-between px-4 md:px-5 py-3.5 bg-surface-container-low border-b border-outline-variant/40">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-secondary">article</span>
              <span className="text-[14px] font-semibold text-on-surface">
                Structured Sales Story
              </span>
            </div>
            <button
              type="button"
              onClick={() => onToggleSaveStory(current)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border text-[12px] font-semibold transition-all active:scale-95 cursor-pointer whitespace-nowrap ${
                isSaved
                  ? 'bg-secondary-container text-on-secondary-container border-secondary-fixed-dim'
                  : 'bg-surface-container-lowest border-outline-variant text-on-surface hover:bg-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[16px] ${
                  isSaved ? 'material-symbols-filled' : ''
                }`}
              >
                bookmark
              </span>
              <span>{isSaved ? 'Saved' : 'Save Story'}</span>
            </button>
          </div>

          {/* 7-Part Story Sections */}
          <div className="p-4 md:p-5 space-y-4">
            {/* 1. Attention-Grabbing Headline */}
            <div className="p-3.5 rounded-lg bg-secondary-container/25 border border-secondary-fixed-dim/50">
              <span className="inline-block text-[11px] font-semibold text-secondary mb-1">
                Attention-Grabbing Headline
              </span>
              <h2 className="font-headline text-[18px] md:text-[20px] font-semibold text-on-surface leading-snug">
                {current.headline}
              </h2>
            </div>

            {/* 2. Opening Hook */}
            <div className="space-y-1">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Opening Hook
              </span>
              <p className="text-[14px] md:text-[15px] text-on-surface leading-relaxed">
                {current.hook}
              </p>
            </div>

            {/* 3. Story Development */}
            <div className="space-y-1 pt-2.5 border-t border-surface-container">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Story Development
              </span>
              <p className="text-[14px] md:text-[15px] text-on-surface leading-relaxed">
                {current.development}
              </p>
            </div>

            {/* 4. Product Introduction */}
            <div className="space-y-1 pt-2.5 border-t border-surface-container">
              <span className="text-[12px] font-semibold text-secondary">
                Product Introduction
              </span>
              <p className="text-[14px] md:text-[15px] text-on-surface leading-relaxed">
                {current.intro}
              </p>
            </div>

            {/* 5. Product Benefits */}
            <div className="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/40 space-y-1.5">
              <div className="flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[16px] text-secondary">bolt</span>
                <span className="text-[12px] font-semibold text-on-surface">Product Benefits</span>
              </div>
              <p className="text-[14px] md:text-[15px] text-on-surface leading-relaxed">
                {current.benefits}
              </p>
            </div>

            {/* 6. Emotional Connection */}
            <div className="space-y-1 pt-2.5 border-t border-surface-container">
              <span className="text-[12px] font-semibold text-on-surface-variant">
                Emotional Connection
              </span>
              <p className="text-[14px] md:text-[15px] text-on-surface leading-relaxed">
                {current.emotion}
              </p>
            </div>

            {/* 7. Closing CTA */}
            <div className="p-3.5 md:p-4 rounded-lg bg-primary-container text-on-primary space-y-1">
              <span className="text-[11px] font-semibold text-secondary-container">
                Closing CTA
              </span>
              <p className="text-[14px] md:text-[15px] font-semibold text-on-primary leading-relaxed">
                {current.cta}
              </p>
            </div>
          </div>
        </article>

        {/* Primary & Quick Action Controls */}
        <section className="lg:col-span-4 space-y-3 lg:sticky lg:top-20">
          {/* Primary Row: Copy Story & Generate Another Version */}
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-3">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-primary-container text-on-primary text-[14px] font-semibold shadow-sm hover:opacity-95 transition-all active:scale-95 cursor-pointer min-h-[44px]"
            >
              <span className="material-symbols-outlined text-[18px]">
                {copiedId === current.id ? 'check' : 'content_copy'}
              </span>
              <span>{copiedId === current.id ? 'Copied!' : 'Copy Story'}</span>
            </button>
            <button
              type="button"
              disabled={refiningAction !== null}
              onClick={() => onRefineStory(current, 'another_version')}
              className="flex items-center justify-center gap-2 py-3 px-4 rounded-lg bg-secondary-container text-on-secondary-container text-[14px] font-semibold shadow-sm hover:bg-secondary-fixed disabled:opacity-70 transition-all active:scale-95 cursor-pointer min-h-[44px]"
            >
              <span
                className={`material-symbols-outlined text-[18px] ${
                  refiningAction === 'another_version' ? 'animate-spin' : ''
                }`}
              >
                {refiningAction === 'another_version' ? 'progress_activity' : 'auto_awesome'}
              </span>
              <span className="truncate">
                {refiningAction === 'another_version'
                  ? 'Creating Version...'
                  : 'Generate Another Version'}
              </span>
            </button>
          </div>

          {/* AI Refinement Controls */}
          <div className="bg-surface-container-lowest rounded-xl p-4 border border-outline-variant/60 shadow-sm">
            <span className="block text-[11px] font-semibold text-on-surface-variant mb-3">
              Refine This Story
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={refiningAction !== null}
                onClick={() => onRefineStory(current, 'regenerate')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-[12px] font-semibold hover:bg-surface-container disabled:opacity-60 transition-all active:scale-95 cursor-pointer"
              >
                <span
                  className={`material-symbols-outlined text-[16px] ${
                    refiningAction === 'regenerate' ? 'animate-spin' : ''
                  }`}
                >
                  refresh
                </span>
                <span>Regenerate</span>
              </button>
              <button
                type="button"
                disabled={refiningAction !== null}
                onClick={() => onRefineStory(current, 'rewrite')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-[12px] font-semibold hover:bg-surface-container disabled:opacity-60 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">edit_note</span>
                <span>Rewrite</span>
              </button>
              <button
                type="button"
                disabled={refiningAction !== null}
                onClick={() => onRefineStory(current, 'shorter')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant text-on-surface text-[12px] font-semibold hover:bg-surface-container disabled:opacity-60 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">compress</span>
                <span>Make Shorter</span>
              </button>
              <button
                type="button"
                disabled={refiningAction !== null}
                onClick={() => onRefineStory(current, 'more_persuasive')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-secondary-container/40 border border-secondary-fixed-dim text-on-secondary-container text-[12px] font-semibold hover:bg-secondary-container/60 disabled:opacity-60 transition-all active:scale-95 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">trending_up</span>
                <span>Make More Persuasive</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="w-full py-2.5 px-4 rounded-lg border border-outline-variant bg-surface-container-lowest text-on-surface-variant text-[13px] font-semibold hover:bg-surface-container transition-colors cursor-pointer"
          >
            New Story Brief
          </button>
        </section>
      </div>
    </div>
  );
}
