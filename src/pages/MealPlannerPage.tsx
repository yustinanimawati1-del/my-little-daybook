import React, { useMemo, useState } from 'react';
import {
  Check,
  ChefHat,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Plus,
  ShoppingBasket,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency } from '../data/countries';
import { pickText } from '../i18n/translations';
import type { GroceryItem, MealCategory, MealIngredient, MealPlanItem, RecipeItem } from '../types';
import {
  addDays,
  formatDateByPreference,
  parseLocalDateKey,
  toLocalDateKey,
} from '../utils/dateUtils';
import { BreadDoodle, TeacupDoodle } from '../components/doodles/DoodleIcons';
import { StationeryCard } from '../components/ui/StationeryCard';

const MEAL_CATEGORIES: MealCategory[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'];

export const MealPlannerPage: React.FC = () => {
  const { user, language, locale, t, planner, updatePlanner } = useApp();
  const tx = (en: string, id: string) => pickText(language, en, id);
  const [cursorDate, setCursorDate] = useState<string>(() => toLocalDateKey(new Date()));
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [transferNotice, setTransferNotice] = useState<string | null>(null);
  const [recipePickerOpen, setRecipePickerOpen] = useState(false);
  const [recipePickDate, setRecipePickDate] = useState<string>(() => toLocalDateKey(new Date()));
  const [recipePickSlot, setRecipePickSlot] = useState<MealCategory>('Lunch');

  // Form state
  const [mealDate, setMealDate] = useState(cursorDate);
  const [category, setCategory] = useState<MealCategory>('Breakfast');
  const [name, setName] = useState('');
  const [portions, setPortions] = useState(1);
  const [estimatedCost, setEstimatedCost] = useState('0');
  const [prepNotes, setPrepNotes] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [ingredients, setIngredients] = useState<MealIngredient[]>([
    { id: 'ing-new-1', name: '', quantity: '1', unit: '' },
  ]);

  if (!user) return null;

  const showDoodles = user.showDoodles && user.theme !== 'minimal-mono' && user.theme !== 'burgundy-rose' && user.theme !== 'cloud-blue';
  const todayKey = toLocalDateKey(new Date());
  const meals = planner.mealPlanItems ?? [];

  const weekDays = useMemo(() => {
    const dt = parseLocalDateKey(cursorDate);
    const day = dt.getDay();
    const diff = user.firstDayOfWeek === 'monday' ? (day + 6) % 7 : day;
    const start = addDays(cursorDate, -diff);
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [cursorDate, user.firstDayOfWeek]);

  const weekMeals = useMemo(
    () => meals.filter((m) => weekDays.includes(m.date)),
    [meals, weekDays],
  );

  const weeklyEstimatedCost = weekMeals.reduce((sum, m) => sum + (m.estimatedCost || 0), 0);

  const syncDashboardMeals = (allMeals: MealPlanItem[]) => {
    const todays = allMeals.filter((m) => m.date === todayKey);
    return todays.slice(0, 4).map((m) => ({
      id: m.id,
      category: m.category,
      name: m.name,
      portions: m.portions,
    }));
  };

  const openNewMeal = (targetDate: string, targetCategory: MealCategory = 'Breakfast') => {
    setEditingId(null);
    setMealDate(targetDate);
    setCategory(targetCategory);
    setName('');
    setPortions(1);
    setEstimatedCost('0');
    setPrepNotes('');
    setImageUrl('');
    setIngredients([{ id: `ing-${Date.now()}`, name: '', quantity: '1', unit: '' }]);
    setModalOpen(true);
  };

  const openEditMeal = (meal: MealPlanItem) => {
    setEditingId(meal.id);
    setMealDate(meal.date);
    setCategory(meal.category);
    setName(meal.name);
    setPortions(meal.portions);
    setEstimatedCost(String(meal.estimatedCost));
    setPrepNotes(meal.prepNotes);
    setImageUrl(meal.imageUrl ?? '');
    setIngredients(
      meal.ingredients.length
        ? meal.ingredients
        : [{ id: `ing-${Date.now()}`, name: '', quantity: '1', unit: '' }],
    );
    setModalOpen(true);
  };

  const saveMeal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const cleanIngredients = ingredients
      .filter((i) => i.name.trim())
      .map((i) => ({
        ...i,
        name: i.name.trim(),
        quantity: i.quantity.trim() || '1',
        unit: i.unit.trim(),
      }));

    const item: MealPlanItem = {
      id: editingId ?? `mp-${Date.now()}`,
      date: mealDate,
      category,
      name: name.trim(),
      ingredients: cleanIngredients,
      portions: Math.max(1, Number(portions) || 1),
      prepNotes: prepNotes.trim(),
      estimatedCost: Math.max(0, Number(estimatedCost) || 0),
      imageUrl: imageUrl.trim() || undefined,
    };

    updatePlanner((prev) => {
      const current = prev.mealPlanItems ?? [];
      const nextMeals = editingId
        ? current.map((m) => (m.id === editingId ? item : m))
        : [...current, item];
      return {
        ...prev,
        mealPlanItems: nextMeals,
        meals: syncDashboardMeals(nextMeals),
      };
    });
    setModalOpen(false);
  };

  const deleteMeal = (id: string) => {
    if (!window.confirm('Remove this meal from your plan?')) return;
    updatePlanner((prev) => {
      const nextMeals = (prev.mealPlanItems ?? []).filter((m) => m.id !== id);
      return {
        ...prev,
        mealPlanItems: nextMeals,
        meals: syncDashboardMeals(nextMeals),
      };
    });
  };

  const sendIngredientsToGrocery = (sourceMeals: MealPlanItem[]) => {
    const allIngs = sourceMeals.flatMap((m) => m.ingredients);
    if (allIngs.length === 0) {
      setTransferNotice('No ingredients listed on the selected meal(s).');
      setTimeout(() => setTransferNotice(null), 2500);
      return;
    }

    let addedCount = 0;
    updatePlanner((prev) => {
      const existing = prev.groceryItems ?? [];
      const existingNames = new Set(existing.map((g) => g.name.toLowerCase()));
      const additions: GroceryItem[] = [];

      for (const ing of allIngs) {
        const key = ing.name.trim().toLowerCase();
        if (!key || existingNames.has(key)) continue;
        existingNames.add(key);
        addedCount += 1;
        additions.push({
          id: `gro-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          name: ing.name.trim(),
          category: 'need',
          quantity: ing.quantity || '1',
          unit: ing.unit || '',
          estimatedPrice: 0,
          purchased: false,
          notes: 'From Meal Planner',
        });
      }

      const nextGroceries = [...additions, ...existing];
      return {
        ...prev,
        groceryItems: nextGroceries,
        groceries: nextGroceries.slice(0, 5).map((g) => ({
          id: g.id,
          name: g.name,
          category: g.category,
          quantity: `${g.quantity}${g.unit ? ` ${g.unit}` : ''}`,
          estimatedPrice: g.estimatedPrice,
          purchased: g.purchased,
        })),
      };
    });

    setTransferNotice(
      addedCount > 0
        ? `Added ${addedCount} ingredient${addedCount > 1 ? 's' : ''} to Grocery List!`
        : 'All listed ingredients are already on your Grocery List.',
    );
    setTimeout(() => setTransferNotice(null), 3000);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="paper-card flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex items-center gap-3">
          {showDoodles && <BreadDoodle size={38} className="shrink-0" />}
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {t('meals.title')}
            </h1>
            <p className="mt-1 text-xs font-semibold text-[var(--ink-secondary)]">
              {formatDateByPreference(weekDays[0], user.dateFormat)} –{' '}
              {formatDateByPreference(weekDays[6], user.dateFormat)} ·{' '}
              {formatCurrency(weeklyEstimatedCost, user.currency)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCursorDate(addDays(cursorDate, -7))}
            aria-label="Previous week"
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setCursorDate(todayKey)}
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            {t('meals.thisWeek')}
          </button>
          <button
            type="button"
            onClick={() => setCursorDate(addDays(cursorDate, 7))}
            aria-label="Next week"
            className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => sendIngredientsToGrocery(weekMeals)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-soft-alt)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:opacity-90"
          >
            <ShoppingBasket className="h-3.5 w-3.5 text-emerald-700" />
            {t('meals.sendWeek')}
          </button>
          <button
            type="button"
            onClick={() => {
              setRecipePickDate(todayKey);
              setRecipePickerOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
          >
            <ChefHat className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{tx('Pick from Recipes', 'Pilih dari Resep')}</span>
          </button>
          <button
            type="button"
            onClick={() => openNewMeal(todayKey)}
            className="inline-flex items-center gap-1 rounded-xl bg-[var(--accent-primary)] px-3.5 py-2 text-xs font-bold text-white hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" /> {t('meals.addMeal')}
          </button>
        </div>
      </div>

      {transferNotice && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800">
          <Check className="h-4 w-4" />
          <span>{transferNotice}</span>
        </div>
      )}

      {/* 7-Day Weekly Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-7">
        {weekDays.map((dKey) => {
          const dt = parseLocalDateKey(dKey);
          const isToday = dKey === todayKey;
          const dayMeals = meals.filter((m) => m.date === dKey);

          return (
            <StationeryCard
              key={dKey}
              className={`flex flex-col justify-between p-3.5 ${
                isToday ? 'ring-2 ring-[var(--accent-primary)]/40' : ''
              }`}
            >
              <div>
                <div className="mb-3 flex items-center justify-between border-b border-dashed border-[var(--border-dashed)] pb-2">
                  <div>
                    <div className="text-[11px] font-bold uppercase text-[var(--ink-muted)]">
                      {dt.toLocaleDateString(locale, { weekday: 'short' })}
                    </div>
                    <div className="text-sm font-extrabold text-[var(--ink-primary)]">
                      {dt.getDate()} {dt.toLocaleDateString(locale, { month: 'short' })}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => openNewMeal(dKey)}
                    aria-label={`Add meal on ${dKey}`}
                    className="rounded-lg border border-[var(--border-paper)] p-1 text-[var(--ink-secondary)] hover:bg-[var(--bg-soft)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="space-y-2.5">
                  {MEAL_CATEGORIES.map((cat) => {
                    const catMeals = dayMeals.filter((m) => m.category === cat);
                    const catLabel =
                      cat === 'Breakfast'
                        ? tx('Breakfast', 'Sarapan')
                        : cat === 'Lunch'
                          ? tx('Lunch', 'Makan Siang')
                          : cat === 'Dinner'
                            ? tx('Dinner', 'Makan Malam')
                            : tx('Snacks', 'Camilan');
                    return (
                      <div key={cat}>
                        <div className="mb-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wide text-[var(--accent-primary)]">
                            {catLabel}
                          </span>
                          <button
                            type="button"
                            onClick={() => openNewMeal(dKey, cat)}
                            className="text-[10px] font-bold text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
                          >
                            +
                          </button>
                        </div>
                        {catMeals.length === 0 ? (
                          <div className="rounded-lg border border-dashed border-[var(--border-paper)] px-2 py-1 text-[10px] text-[var(--ink-muted)]">
                            —
                          </div>
                        ) : (
                          catMeals.map((meal) => (
                            <div
                              key={meal.id}
                              className="mb-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2"
                            >
                              {meal.imageUrl && (
                                <img
                                  src={meal.imageUrl}
                                  alt={meal.name}
                                  className="mb-1.5 h-16 w-full rounded-lg object-cover"
                                />
                              )}
                              <div className="text-xs font-bold leading-snug text-[var(--ink-primary)]">
                                {meal.name}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center justify-between gap-1 text-[10px] text-[var(--ink-secondary)]">
                                <span>{meal.portions}p</span>
                                {meal.estimatedCost > 0 && (
                                  <span>{formatCurrency(meal.estimatedCost, user.currency)}</span>
                                )}
                              </div>
                              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-1 border-t border-dashed border-[var(--border-paper)] pt-1">
                                <button
                                  type="button"
                                  onClick={() => sendIngredientsToGrocery([meal])}
                                  title={tx('Send ingredients to Grocery List', 'Kirim bahan ke Daftar Belanja')}
                                  className="inline-flex items-center gap-0.5 text-[10px] font-bold text-emerald-700 hover:underline"
                                >
                                  <ShoppingBasket className="h-3 w-3 shrink-0" />
                                  <span>{tx('List', 'Daftar')}</span>
                                </button>
                                <div className="flex items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => openEditMeal(meal)}
                                    aria-label={`Edit ${meal.name}`}
                                    className="rounded p-0.5 text-[var(--ink-muted)] hover:bg-[var(--bg-soft)]"
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => deleteMeal(meal.id)}
                                    aria-label={`Delete ${meal.name}`}
                                    className="rounded p-0.5 text-[var(--ink-muted)] hover:text-rose-600"
                                  >
                                    <Trash2 className="h-3 w-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </StationeryCard>
          );
        })}
      </div>

      {/* Meal Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-xs">
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingId ? 'Edit Meal' : 'Add Meal'}
            className="paper-card flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between border-b border-dashed border-[var(--border-dashed)] px-5 py-4">
              <div className="flex items-center gap-2">
                {showDoodles && <TeacupDoodle size={24} />}
                <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                  {editingId ? tx('Edit Meal', 'Edit Menu') : tx('Plan a Meal', 'Rencanakan Menu')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close"
                className="rounded-full border border-[var(--border-paper)] p-1.5 text-[var(--ink-secondary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={saveMeal} className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={tx('Meal name (e.g., Strawberry Milk Toast)...', 'Nama menu (mis. Roti Panggang Susu)...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-sm"
              />

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="col-span-2 sm:col-span-2">
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Date', 'Tanggal')}
                  </label>
                  <input
                    type="date"
                    required
                    value={mealDate}
                    onChange={(e) => setMealDate(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Category', 'Kategori')}
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MealCategory)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1.5 text-xs"
                  >
                    {MEAL_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c === 'Breakfast'
                          ? tx('Breakfast', 'Sarapan')
                          : c === 'Lunch'
                            ? tx('Lunch', 'Makan Siang')
                            : c === 'Dinner'
                              ? tx('Dinner', 'Makan Malam')
                              : tx('Snacks', 'Camilan')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Portions', 'Porsi')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={portions}
                    onChange={(e) => setPortions(Number(e.target.value))}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Estimated Cost', 'Perkiraan Biaya')} ({user.currency})
                  </label>
                  <input
                    type="number"
                    min={0}
                    step="any"
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Optional Image URL', 'URL Gambar (Opsional)')}
                  </label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                  />
                </div>
              </div>

              {/* Ingredients */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-[11px] font-bold text-[var(--ink-secondary)]">
                    {tx('Ingredients (can be sent to Grocery List)', 'Bahan-bahan (bisa dikirim ke Daftar Belanja)')}
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setIngredients((prev) => [
                        ...prev,
                        { id: `ing-${Date.now()}`, name: '', quantity: '1', unit: '' },
                      ])
                    }
                    className="text-[11px] font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    + {tx('Add Ingredient', 'Tambah Bahan')}
                  </button>
                </div>
                <div className="space-y-1.5">
                  {ingredients.map((ing, idx) => (
                    <div key={ing.id} className="flex gap-1.5">
                      <input
                        type="text"
                        value={ing.name}
                        onChange={(e) =>
                          setIngredients((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, name: e.target.value } : x)),
                          )
                        }
                        placeholder={tx('Ingredient name', 'Nama bahan')}
                        className="min-w-0 flex-1 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2.5 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={ing.quantity}
                        onChange={(e) =>
                          setIngredients((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, quantity: e.target.value } : x)),
                          )
                        }
                        placeholder={tx('Qty', 'Jml')}
                        className="w-16 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={ing.unit}
                        onChange={(e) =>
                          setIngredients((prev) =>
                            prev.map((x, i) => (i === idx ? { ...x, unit: e.target.value } : x)),
                          )
                        }
                        placeholder={tx('Unit', 'Satuan')}
                        className="w-20 rounded-lg border border-[var(--border-paper)] bg-[var(--bg-paper)] px-2 py-1.5 text-xs"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <textarea
                rows={2}
                value={prepNotes}
                onChange={(e) => setPrepNotes(e.target.value)}
                placeholder={tx('Preparation notes...', 'Catatan persiapan...')}
                className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs"
              />

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-[var(--border-paper)] px-4 py-2 text-xs font-bold text-[var(--ink-secondary)]"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
                >
                  {editingId ? tx('Save Meal', 'Simpan Menu') : t('meals.addMeal')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {recipePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="paper-card max-h-[85vh] w-full max-w-md overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {tx('Pick from Recipes', 'Pilih dari Resep')}
              </h2>
              <button
                type="button"
                onClick={() => setRecipePickerOpen(false)}
                className="text-[var(--ink-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {tx('Date', 'Tanggal')}
                </label>
                <input
                  type="date"
                  value={recipePickDate}
                  onChange={(e) => setRecipePickDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs text-[var(--ink-primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-[var(--ink-secondary)]">
                  {tx('Meal Slot', 'Waktu Makan')}
                </label>
                <select
                  value={recipePickSlot}
                  onChange={(e) => setRecipePickSlot(e.target.value as MealCategory)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  {MEAL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {(planner.recipesList ?? []).length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--ink-muted)]">
                {tx(
                  'No recipes saved yet. Add recipes in the Recipes menu first!',
                  'Belum ada resep tersimpan. Tambahkan resep di menu Resep terlebih dahulu!',
                )}
              </p>
            ) : (
              <div className="space-y-2">
                {(planner.recipesList ?? []).map((rec: RecipeItem) => (
                  <button
                    key={rec.id}
                    type="button"
                    onClick={() => {
                      const newMeal: MealPlanItem = {
                        id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
                        date: recipePickDate,
                        category: recipePickSlot,
                        name: rec.name,
                        portions: 1,
                        estimatedCost: 0,
                        prepNotes: rec.steps,
                        ingredients: rec.ingredients.map((i) => ({
                          id: i.id,
                          name: i.name,
                          quantity: i.quantity || '1',
                          unit: i.unit || '',
                        })),
                      };
                      updatePlanner((prev) => {
                        const nextMeals = [newMeal, ...(prev.mealPlanItems ?? [])];
                        return {
                          ...prev,
                          mealPlanItems: nextMeals,
                          meals: syncDashboardMeals(nextMeals),
                        };
                      });
                      setRecipePickerOpen(false);
                      setTransferNotice(
                        tx(
                          `Added "${rec.name}" to ${recipePickSlot}!`,
                          `"${rec.name}" dimasukkan ke ${recipePickSlot}!`,
                        ),
                      );
                      setTimeout(() => setTransferNotice(null), 3000);
                    }}
                    className="flex w-full items-center justify-between gap-2 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-3 text-left transition hover:bg-[var(--bg-soft)]"
                  >
                    <div>
                      <div className="text-sm font-bold text-[var(--ink-primary)]">{rec.name}</div>
                      <div className="text-[11px] text-[var(--ink-secondary)]">
                        {rec.category} · {rec.cookTime}
                      </div>
                    </div>
                    <Plus className="h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
