import { useEffect, useMemo, useRef, useState } from 'react';
import { DashboardScreen } from './components/DashboardScreen';
import { StoryGeneratorScreen } from './components/StoryGeneratorScreen';
import { GeneratedStoriesScreen, type RefineAction } from './components/GeneratedStoriesScreen';
import { StoryCollectionScreen } from './components/StoryCollectionScreen';
import {
  DEFAULT_GENERATOR_FORM,
  INITIAL_HISTORY,
  INITIAL_PRODUCTS,
  INITIAL_RECENT_STORIES,
  INITIAL_SAVED_STORIES,
} from './data/seedData';
import type {
  GeneratedStory,
  GeneratorFormState,
  HistoryEntry,
  SavedProduct,
  ScreenId,
  StructuredStoryParts,
} from './types';

const STORAGE_KEY = 'phd_story_seller_state_v1';

interface PersistedState {
  totalGeneratedCount: number;
  products: SavedProduct[];
  activeBatch: GeneratedStory[];
  savedStories: GeneratedStory[];
  history: HistoryEntry[];
}

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (
        Array.isArray(parsed.products) &&
        Array.isArray(parsed.activeBatch) &&
        Array.isArray(parsed.savedStories) &&
        Array.isArray(parsed.history)
      ) {
        return {
          totalGeneratedCount:
            typeof parsed.totalGeneratedCount === 'number' ? parsed.totalGeneratedCount : 142,
          products: parsed.products,
          activeBatch: parsed.activeBatch,
          savedStories: parsed.savedStories,
          history: parsed.history,
        };
      }
    }
  } catch {
    // Ignore malformed localStorage state and fall back to defaults
  }
  return {
    totalGeneratedCount: 142,
    products: INITIAL_PRODUCTS,
    activeBatch: INITIAL_RECENT_STORIES,
    savedStories: INITIAL_SAVED_STORIES,
    history: INITIAL_HISTORY,
  };
}

const NAV_ITEMS: { id: ScreenId; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'generator', label: 'Generator', icon: 'auto_awesome' },
  { id: 'stories', label: 'Stories', icon: 'article' },
  { id: 'collection', label: 'Collection', icon: 'collections_bookmark' },
];

export default function App() {
  const [initialState] = useState<PersistedState>(loadInitialState);

  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [totalGeneratedCount, setTotalGeneratedCount] = useState(initialState.totalGeneratedCount);
  const [products, setProducts] = useState<SavedProduct[]>(initialState.products);
  const [activeBatch, setActiveBatch] = useState<GeneratedStory[]>(initialState.activeBatch);
  const [activeStoryIndex, setActiveStoryIndex] = useState(0);
  const [savedStories, setSavedStories] = useState<GeneratedStory[]>(initialState.savedStories);
  const [history, setHistory] = useState<HistoryEntry[]>(initialState.history);

  const [form, setForm] = useState<GeneratorFormState>(DEFAULT_GENERATOR_FORM);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [refiningAction, setRefiningAction] = useState<RefineAction | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [unreadNotifications, setUnreadNotifications] = useState(2);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        totalGeneratedCount,
        products,
        activeBatch,
        savedStories,
        history,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota issues
    }
  }, [totalGeneratedCount, products, activeBatch, savedStories, history]);

  const savedStoryIds = useMemo(
    () => new Set(savedStories.map((s) => s.id)),
    [savedStories]
  );

  function showToast(message: string) {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2400);
  }

  function navigateTo(screen: ScreenId) {
    setActiveScreen(screen);
    setNotificationsOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function handleSelectProductForGenerator(product: SavedProduct) {
    setForm((prev) => ({
      ...prev,
      productName: product.name,
      category: product.categoryValue || 'electronics',
      description: product.description,
      features: product.features,
      benefits: product.benefits,
      targetAudience: product.targetAudience,
      sellingPrice: product.sellingPrice || '',
      specialOffer: product.specialOffer || '',
    }));
    setGeneratorError(null);
    navigateTo('generator');
  }

  function handleSaveProductFromGenerator(currentForm: GeneratorFormState) {
    const cleanName = currentForm.productName.trim();
    if (!cleanName) return;

    const exists = products.some(
      (p) => p.name.toLowerCase() === cleanName.toLowerCase()
    );
    if (exists) {
      showToast(`${cleanName} is already in Saved Products`);
      return;
    }

    const categoryLabelMap: Record<string, string> = {
      electronics: 'Tech & Gadgets',
      beauty: 'Skincare & Beauty',
      fashion: 'Fashion & Apparel',
      health: 'Health & Wellness',
      digital: 'Digital Products',
      food: 'Food & Beverage',
    };

    const newProduct: SavedProduct = {
      id: `prod-${Date.now()}`,
      name: cleanName,
      category: categoryLabelMap[currentForm.category] || 'General',
      categoryValue: currentForm.category || 'electronics',
      description: currentForm.description.trim() || `${cleanName} product brief`,
      features: currentForm.features.trim(),
      benefits: currentForm.benefits.trim(),
      targetAudience: currentForm.targetAudience.trim(),
      sellingPrice: currentForm.sellingPrice.trim(),
      specialOffer: currentForm.specialOffer.trim(),
      icon: 'inventory_2',
      storyCount: 0,
    };

    setProducts((prev) => [newProduct, ...prev]);
    showToast(`${cleanName} saved to Collection`);
  }

  async function handleGenerateStories() {
    setIsGenerating(true);
    setGeneratorError(null);
    try {
      const response = await fetch('/api/stories/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Failed to generate stories.');
      }

      const now = new Date();
      const timeLabel = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const generatedList: GeneratedStory[] = (data.stories as StructuredStoryParts[]).map(
        (parts, idx) => ({
          ...parts,
          id: `gen-${Date.now()}-${idx}`,
          productName: form.productName.trim(),
          platform: form.platform,
          style: form.style,
          tone: form.tone,
          language: form.language,
          createdAt: 'Just now',
          saved: false,
        })
      );

      setActiveBatch(generatedList);
      setActiveStoryIndex(0);
      setTotalGeneratedCount((prev) => prev + generatedList.length);
      setHistory((prev) => [
        {
          id: `hist-${Date.now()}`,
          title: `${form.productName.trim()} — ${form.platform}`,
          timeLabel,
          subtitle: `Generated ${generatedList.length} variations`,
          dotColor: 'gold',
        },
        ...prev,
      ]);
      setProducts((prev) =>
        prev.map((p) =>
          p.name.toLowerCase() === form.productName.trim().toLowerCase()
            ? { ...p, storyCount: p.storyCount + generatedList.length }
            : p
        )
      );
      setUnreadNotifications((n) => n + 1);
      navigateTo('stories');
      showToast(`Generated ${generatedList.length} ${form.platform} stories`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to generate stories right now.';
      setGeneratorError(msg);
      showToast(msg);
    } finally {
      setIsGenerating(false);
    }
  }

  async function handleRefineStory(story: GeneratedStory, action: RefineAction) {
    setRefiningAction(action);
    try {
      const response = await fetch('/api/stories/refine', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          story: {
            headline: story.headline,
            hook: story.hook,
            development: story.development,
            intro: story.intro,
            benefits: story.benefits,
            emotion: story.emotion,
            cta: story.cta,
          },
          productName: story.productName,
          platform: story.platform,
          tone: story.tone,
          language: story.language,
          style: story.style,
          action,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || 'Refinement failed.');
      }

      const refinedParts = data.story as StructuredStoryParts;
      if (action === 'another_version') {
        const newStory: GeneratedStory = {
          ...story,
          ...refinedParts,
          id: `gen-${Date.now()}`,
          createdAt: 'Just now',
          saved: false,
        };
        setActiveBatch((prev) => {
          const next = [...prev, newStory];
          setActiveStoryIndex(next.length - 1);
          return next;
        });
        setTotalGeneratedCount((prev) => prev + 1);
        showToast('New variation added');
      } else {
        setActiveBatch((prev) =>
          prev.map((item) => (item.id === story.id ? { ...item, ...refinedParts } : item))
        );
        setSavedStories((prev) =>
          prev.map((item) => (item.id === story.id ? { ...item, ...refinedParts } : item))
        );
        const toastLabels: Record<RefineAction, string> = {
          another_version: 'New variation added',
          regenerate: 'Story regenerated',
          rewrite: 'Story rewritten with fresh angle',
          shorter: 'Story condensed',
          more_persuasive: 'Persuasion boosted',
        };
        showToast(toastLabels[action]);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unable to refine story.';
      showToast(msg);
    } finally {
      setRefiningAction(null);
    }
  }

  function handleToggleSaveStory(story: GeneratedStory) {
    const alreadySaved = savedStoryIds.has(story.id);
    if (alreadySaved) {
      setSavedStories((prev) => prev.filter((s) => s.id !== story.id));
      showToast('Removed from Collection');
    } else {
      setSavedStories((prev) => [{ ...story, saved: true }, ...prev]);
      showToast('Saved to Collection!');
    }
  }

  function handleOpenStory(story: GeneratedStory) {
    const existingIdx = activeBatch.findIndex((s) => s.id === story.id);
    if (existingIdx >= 0) {
      setActiveStoryIndex(existingIdx);
    } else {
      setActiveBatch((prev) => [story, ...prev]);
      setActiveStoryIndex(0);
    }
    navigateTo('stories');
  }

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* TopAppBar */}
      <header className="sticky top-0 z-40 w-full bg-surface-container-lowest shadow-sm border-b border-outline-variant/30">
        <div className="max-w-6xl mx-auto flex justify-between items-center gap-8 px-4 md:px-6 py-2.5 md:py-3">
          {/* Zone 1: Brand */}
          <a
            href="#dashboard"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('dashboard');
            }}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <div className="w-8 h-8 md:w-9 md:h-9 rounded-lg bg-primary-container flex items-center justify-center text-secondary-container shadow-sm">
              <span className="material-symbols-outlined material-symbols-filled text-[19px]">
                auto_awesome
              </span>
            </div>
            <span className="font-headline text-[17px] md:text-[18px] text-on-surface font-extrabold tracking-tight">
              PHD STORY SELLER
            </span>
          </a>

          {/* Zone 2: Desktop Navigation */}
          <nav
            aria-label="Desktop Navigation"
            className="hidden md:flex items-center gap-6 text-[14px] font-medium"
          >
            {NAV_ITEMS.map((item) => {
              const isCurrent = activeScreen === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  aria-current={isCurrent ? 'page' : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.id);
                  }}
                  className={`whitespace-nowrap shrink-0 py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-secondary-container text-on-secondary-container font-semibold'
                      : 'text-on-surface-variant hover:text-on-surface hover:bg-surface-container'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Notification Action */}
          <div className="relative shrink-0">
            <button
              type="button"
              aria-label="Notifications"
              aria-expanded={notificationsOpen}
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setUnreadNotifications(0);
              }}
              className="relative w-9 h-9 rounded-full flex items-center justify-center text-on-surface-variant hover:bg-surface-container active:scale-95 transition-all duration-200 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]">notifications</span>
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-secondary-container ring-2 ring-surface-container-lowest" />
              )}
            </button>

            {notificationsOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-surface-container-lowest rounded-xl shadow-lg border border-outline-variant/60 p-3 space-y-2.5 z-50">
                <div className="flex items-center justify-between border-b border-surface-container pb-2">
                  <span className="text-[13px] font-semibold text-on-surface">
                    Recent Activity
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-[11px] font-semibold text-secondary hover:underline cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {history.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="text-[12px] p-2 rounded-lg bg-surface-container-low/70"
                    >
                      <p className="font-semibold text-on-surface">{item.title}</p>
                      <p className="text-on-surface-variant mt-0.5">
                        {item.subtitle} · {item.timeLabel}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full">
        {activeScreen === 'dashboard' && (
          <DashboardScreen
            totalGeneratedCount={totalGeneratedCount}
            products={products}
            recentStories={activeBatch}
            history={history}
            onNavigate={navigateTo}
            onSelectProductForGenerator={handleSelectProductForGenerator}
            onOpenStory={handleOpenStory}
          />
        )}
        {activeScreen === 'generator' && (
          <StoryGeneratorScreen
            form={form}
            savedProducts={products}
            isGenerating={isGenerating}
            errorMessage={generatorError}
            onChangeForm={setForm}
            onSelectSavedProduct={handleSelectProductForGenerator}
            onSaveCurrentProduct={handleSaveProductFromGenerator}
            onGenerate={handleGenerateStories}
          />
        )}
        {activeScreen === 'stories' && (
          <GeneratedStoriesScreen
            stories={activeBatch}
            activeIndex={activeStoryIndex}
            savedStoryIds={savedStoryIds}
            refiningAction={refiningAction}
            onSelectIndex={setActiveStoryIndex}
            onToggleSaveStory={handleToggleSaveStory}
            onRefineStory={handleRefineStory}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}
        {activeScreen === 'collection' && (
          <StoryCollectionScreen
            products={products}
            savedStories={savedStories}
            onGenerateFromProduct={handleSelectProductForGenerator}
            onAddProduct={(newProd) =>
              setProducts((prev) => [
                { ...newProd, id: `prod-${Date.now()}`, storyCount: 0 },
                ...prev,
              ])
            }
            onDeleteStory={(id) =>
              setSavedStories((prev) => prev.filter((s) => s.id !== id))
            }
            onUpdateStory={(updated) => {
              setSavedStories((prev) =>
                prev.map((s) => (s.id === updated.id ? updated : s))
              );
              setActiveBatch((prev) =>
                prev.map((s) => (s.id === updated.id ? updated : s))
              );
            }}
            onOpenInReader={handleOpenStory}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Toast Feedback */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-primary-container text-on-primary text-[12px] font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px] text-secondary-container">
            check_circle
          </span>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Mobile BottomNavBar */}
      <nav
        aria-label="Primary Navigation"
        className="md:hidden fixed bottom-0 left-0 w-full z-40 flex justify-around items-center h-14 px-2 bg-surface-container-lowest border-t border-outline-variant/40 shadow-lg"
      >
        {NAV_ITEMS.map((item) => {
          const isCurrent = activeScreen === item.id;
          return (
            <a
              key={item.id}
              href={`#${item.id}`}
              aria-current={isCurrent ? 'page' : undefined}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(item.id);
              }}
              className={`flex flex-col items-center justify-center rounded-full px-4 py-1 active:scale-95 transition-all duration-200 cursor-pointer whitespace-nowrap ${
                isCurrent
                  ? 'bg-secondary-container text-on-secondary-container font-semibold'
                  : 'text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[19px] ${
                  isCurrent ? 'material-symbols-filled' : ''
                }`}
              >
                {item.icon}
              </span>
              <span className="text-[10px] leading-tight mt-0.5">{item.label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}
