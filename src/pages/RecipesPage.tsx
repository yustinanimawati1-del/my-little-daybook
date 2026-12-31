import React, { useMemo, useState } from 'react';
import {
  CalendarPlus,
  Check,
  CheckSquare,
  ChefHat,
  Clock,
  Plus,
  Search,
  ShoppingBasket,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type {
  GroceryItem,
  MealCategory,
  MealPlanItem,
  RecipeCategory,
  RecipeIngredient,
  RecipeItem,
} from '../types';
import { toLocalDateKey } from '../utils/dateUtils';
import { StationeryCard } from '../components/ui/StationeryCard';

const RECIPE_CATEGORIES: RecipeCategory[] = ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Drinks'];

export const RecipesPage: React.FC = () => {
  const { user, language, planner, updatePlanner } = useApp();
  const isId = language === 'id';
  const recipes = planner.recipesList ?? [];

  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<'all' | RecipeCategory>('all');
  const [toast, setToast] = useState<string | null>(null);

  // Add Recipe Form
  const [name, setName] = useState('');
  const [category, setCategory] = useState<RecipeCategory>('Breakfast');
  const [cookTime, setCookTime] = useState('15 mins');
  const [ingredientsText, setIngredientsText] = useState('');
  const [steps, setSteps] = useState('');

  // Meal Planner Modal
  const [mealModalRecipe, setMealModalRecipe] = useState<RecipeItem | null>(null);
  const [targetDate, setTargetDate] = useState(() => toLocalDateKey(new Date()));
  const [targetSlot, setTargetSlot] = useState<MealCategory>('Lunch');

  if (!user) return null;

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 3000);
  };

  const categoryLabel = (c: RecipeCategory) => {
    if (!isId) return c;
    if (c === 'Breakfast') return 'Sarapan';
    if (c === 'Lunch') return 'Makan Siang';
    if (c === 'Dinner') return 'Makan Malam';
    if (c === 'Snacks') return 'Camilan';
    return 'Minuman';
  };

  const parseIngredients = (raw: string): RecipeIngredient[] =>
    raw
      .split(/\n|,/)
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line, idx) => ({
        id: `ri-${Date.now()}-${idx}`,
        name: line,
        quantity: '1',
        unit: '',
        checked: false,
      }));

  const handleAddRecipe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const item: RecipeItem = {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      name: name.trim(),
      category,
      cookTime: cookTime.trim() || '15 mins',
      ingredients: parseIngredients(ingredientsText),
      steps: steps.trim(),
      createdAt: new Date().toISOString(),
    };
    updatePlanner((prev) => ({
      ...prev,
      recipesList: [item, ...(prev.recipesList ?? [])],
    }));
    setName('');
    setIngredientsText('');
    setSteps('');
    notify(isId ? 'Resep tersimpan!' : 'Recipe saved!');
  };

  const toggleIngredient = (recipeId: string, ingId: string) => {
    updatePlanner((prev) => ({
      ...prev,
      recipesList: (prev.recipesList ?? []).map((r) =>
        r.id === recipeId
          ? {
              ...r,
              ingredients: r.ingredients.map((i) =>
                i.id === ingId ? { ...i, checked: !i.checked } : i,
              ),
            }
          : r,
      ),
    }));
  };

  const deleteRecipe = (id: string) => {
    updatePlanner((prev) => ({
      ...prev,
      recipesList: (prev.recipesList ?? []).filter((r) => r.id !== id),
    }));
  };

  const sendIngredientsToGrocery = (recipe: RecipeItem) => {
    if (recipe.ingredients.length === 0) {
      notify(isId ? 'Resep ini belum memiliki bahan.' : 'No ingredients in this recipe.');
      return;
    }
    let added = 0;
    updatePlanner((prev) => {
      const existing = prev.groceryItems ?? [];
      const existingNames = new Set(existing.map((g) => g.name.toLowerCase()));
      const nextItems: GroceryItem[] = [...existing];
      recipe.ingredients.forEach((ing) => {
        if (!existingNames.has(ing.name.toLowerCase())) {
          existingNames.add(ing.name.toLowerCase());
          nextItems.unshift({
            id: `groc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            name: ing.name,
            quantity: ing.quantity || '1',
            unit: ing.unit || '',
            estimatedPrice: 0,
            category: 'need',
            purchased: false,
            notes: recipe.name,
          });
          added++;
        }
      });
      return {
        ...prev,
        groceryItems: nextItems,
        groceries: nextItems.slice(0, 4).map((g) => ({
          id: g.id,
          name: g.name,
          quantity: g.quantity,
          estimatedPrice: g.estimatedPrice,
          category: g.category,
          purchased: g.purchased,
        })),
      };
    });
    notify(
      added > 0
        ? isId
          ? `${added} bahan dikirim ke Daftar Belanja!`
          : `Sent ${added} ingredient(s) to Grocery List!`
        : isId
          ? 'Semua bahan sudah ada di Daftar Belanja.'
          : 'All ingredients are already on Grocery List.',
    );
  };

  const confirmAddToMealPlanner = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealModalRecipe) return;
    const todayKey = toLocalDateKey(new Date());
    const newMeal: MealPlanItem = {
      id: `meal-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      date: targetDate,
      category: targetSlot,
      name: mealModalRecipe.name,
      portions: 1,
      estimatedCost: 0,
      prepNotes: mealModalRecipe.steps,
      ingredients: mealModalRecipe.ingredients.map((i) => ({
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
        meals: nextMeals
          .filter((m) => m.date === todayKey)
          .slice(0, 4)
          .map((m) => ({
            id: m.id,
            category: m.category,
            name: m.name,
            portions: m.portions,
          })),
      };
    });
    setMealModalRecipe(null);
    notify(isId ? 'Dimasukkan ke Meal Planner!' : 'Added to Meal Planner!');
  };

  const filteredRecipes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recipes.filter((r) => {
      if (catFilter !== 'all' && r.category !== catFilter) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q);
    });
  }, [recipes, search, catFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[var(--border-paper)] bg-[var(--bg-soft)] text-[var(--accent-primary)]">
            <ChefHat className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <h1 className="font-hand text-3xl font-bold leading-none text-[var(--ink-primary)]">
              {isId ? 'Resep' : 'Recipes'}
            </h1>
            <p className="mt-1 text-xs text-[var(--ink-secondary)]">
              {isId
                ? 'Simpan resep favorit, masukkan ke Meal Planner, dan kirim bahan ke Daftar Belanja.'
                : 'Save favorite recipes, schedule into Meal Planner, and send ingredients to Grocery List.'}
            </p>
          </div>
        </div>

        {toast && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold text-emerald-800">
            <Check className="h-3.5 w-3.5" />
            {toast}
          </span>
        )}
      </div>

      {/* Add Recipe */}
      <StationeryCard>
        <form onSubmit={handleAddRecipe} className="space-y-3">
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isId ? 'Nama masakan / minuman...' : 'Dish or drink name...'}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-sm text-[var(--ink-primary)] outline-none focus:border-[var(--accent-primary)]"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as RecipeCategory)}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
            >
              {RECIPE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {categoryLabel(c)}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={cookTime}
              onChange={(e) => setCookTime(e.target.value)}
              placeholder={isId ? 'Waktu masak (mis. 15 menit)' : 'Cook time (e.g. 15 mins)'}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <textarea
              rows={2}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder={
                isId
                  ? 'Bahan (pisahkan koma atau baris baru, mis. Telur, Roti tawar, Mentega)'
                  : 'Ingredients (comma or new line separated)...'
              }
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
            />
            <textarea
              rows={2}
              value={steps}
              onChange={(e) => setSteps(e.target.value)}
              placeholder={isId ? 'Langkah singkat memasak...' : 'Short cooking steps...'}
              className="rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3.5 py-2 text-xs text-[var(--ink-primary)]"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={!name.trim()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              <span>{isId ? 'Simpan Resep' : 'Save Recipe'}</span>
            </button>
          </div>
        </form>
      </StationeryCard>

      {/* Search & Category Filter */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[var(--ink-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isId ? 'Cari nama resep...' : 'Search recipe name...'}
            className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-card)] py-2 pr-3 pl-8 text-xs text-[var(--ink-primary)]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCatFilter('all')}
            className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
              catFilter === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
            }`}
          >
            {isId ? 'Semua' : 'All'}
          </button>
          {RECIPE_CATEGORIES.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                catFilter === c
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                  : 'border-[var(--border-paper)] bg-[var(--bg-card)] text-[var(--ink-secondary)]'
              }`}
            >
              {categoryLabel(c)}
            </button>
          ))}
        </div>
      </div>

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <StationeryCard>
          <div className="py-10 text-center">
            <ChefHat className="mx-auto h-9 w-9 text-[var(--ink-muted)]" strokeWidth={1.5} />
            <p className="mt-2 text-sm font-semibold text-[var(--ink-primary)]">
              {isId ? 'Belum ada resep' : 'No recipes found'}
            </p>
          </div>
        </StationeryCard>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredRecipes.map((rec) => (
            <StationeryCard key={rec.id} className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded-full border border-[var(--border-paper)] bg-[var(--bg-soft)] px-2.5 py-0.5 text-[10px] font-bold text-[var(--ink-primary)]">
                        {categoryLabel(rec.category)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-secondary)]">
                        <Clock className="h-3 w-3" />
                        {rec.cookTime}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-base font-bold text-[var(--ink-primary)]">
                      {rec.name}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteRecipe(rec.id)}
                    aria-label="Delete recipe"
                    className="text-[var(--ink-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {rec.ingredients.length > 0 && (
                  <div className="mt-3 space-y-1">
                    <div className="text-[11px] font-bold text-[var(--ink-secondary)]">
                      {isId ? 'Bahan:' : 'Ingredients:'}
                    </div>
                    <ul className="space-y-1">
                      {rec.ingredients.map((ing) => (
                        <li key={ing.id}>
                          <button
                            type="button"
                            onClick={() => toggleIngredient(rec.id, ing.id)}
                            className="flex items-center gap-2 text-left text-xs"
                          >
                            {ing.checked ? (
                              <CheckSquare className="h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                            ) : (
                              <Square className="h-3.5 w-3.5 shrink-0 text-[var(--ink-muted)]" />
                            )}
                            <span
                              className={
                                ing.checked
                                  ? 'line-through text-[var(--ink-muted)]'
                                  : 'text-[var(--ink-primary)]'
                              }
                            >
                              {ing.name}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {rec.steps && (
                  <p className="mt-3 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] p-2.5 text-xs leading-relaxed text-[var(--ink-secondary)]">
                    {rec.steps}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap gap-2 border-t border-dashed border-[var(--border-dashed)] pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMealModalRecipe(rec);
                    setTargetSlot(
                      rec.category === 'Drinks' ? 'Snacks' : (rec.category as MealCategory),
                    );
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-[11px] font-bold text-white"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>{isId ? 'Masukkan ke Meal Planner' : 'Add to Meal Planner'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => sendIngredientsToGrocery(rec)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-1.5 text-[11px] font-bold text-[var(--ink-primary)] hover:bg-[var(--bg-soft)]"
                >
                  <ShoppingBasket className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>
                    {isId ? 'Kirim Bahan ke Daftar Belanja' : 'Send Ingredients to Grocery List'}
                  </span>
                </button>
              </div>
            </StationeryCard>
          ))}
        </div>
      )}

      {/* Add to Meal Planner Modal */}
      {mealModalRecipe && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <form
            onSubmit={confirmAddToMealPlanner}
            className="paper-card w-full max-w-sm space-y-4 p-5"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-hand text-2xl font-bold text-[var(--ink-primary)]">
                {isId ? 'Jadwalkan ke Meal Planner' : 'Schedule to Meal Planner'}
              </h3>
              <button
                type="button"
                onClick={() => setMealModalRecipe(null)}
                className="text-[var(--ink-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[var(--ink-secondary)]">
              {mealModalRecipe.name}
            </p>
            <div className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Tanggal' : 'Date'}
                </label>
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs text-[var(--ink-primary)]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--ink-secondary)]">
                  {isId ? 'Waktu Makan' : 'Meal Slot'}
                </label>
                <select
                  value={targetSlot}
                  onChange={(e) => setTargetSlot(e.target.value as MealCategory)}
                  className="w-full rounded-xl border border-[var(--border-paper)] bg-[var(--bg-paper)] px-3 py-2 text-xs font-semibold text-[var(--ink-primary)]"
                >
                  <option value="Breakfast">{isId ? 'Sarapan' : 'Breakfast'}</option>
                  <option value="Lunch">{isId ? 'Makan Siang' : 'Lunch'}</option>
                  <option value="Dinner">{isId ? 'Makan Malam' : 'Dinner'}</option>
                  <option value="Snacks">{isId ? 'Camilan' : 'Snacks'}</option>
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setMealModalRecipe(null)}
                className="rounded-xl border border-[var(--border-paper)] px-3.5 py-2 text-xs font-bold text-[var(--ink-secondary)]"
              >
                {isId ? 'Batal' : 'Cancel'}
              </button>
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-bold text-white"
              >
                {isId ? 'Simpan ke Jadwal' : 'Add to Schedule'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
