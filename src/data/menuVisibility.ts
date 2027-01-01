import type { MenuVisibilityPrefs } from '../types';

export const CORE_ONLY_MENU_VISIBILITY: MenuVisibilityPrefs = {
  studentnotes: false,
  kids: false,
  business: false,
  cycle: false,
  travel: false,
  visionBrain: false,
  bookjournal: false,
  chat: false,
  budget: false,
  groceries: false,
  goals: false,
  mealsRecipes: false,
  focus: false,
  reading: false,
  occasions: false,
  contentplanner: false,
  growth: false,
  reminders: false,
  trash: false,
};

export const ALL_MENUS_VISIBLE: MenuVisibilityPrefs = {
  studentnotes: true,
  kids: true,
  business: true,
  cycle: true,
  travel: true,
  visionBrain: true,
  bookjournal: true,
  chat: true,
  budget: true,
  groceries: true,
  goals: true,
  mealsRecipes: true,
  focus: true,
  reading: true,
  occasions: true,
  contentplanner: true,
  growth: true,
  reminders: true,
  trash: true,
};

export interface OptionalMenuItem {
  key: keyof MenuVisibilityPrefs;
  idLabel: string;
  enLabel: string;
}

export const OPTIONAL_MENU_ITEMS: OptionalMenuItem[] = [
  { key: 'bookjournal', idLabel: 'Jurnal Buku (Book Journal)', enLabel: 'Book Journal' },
  { key: 'chat', idLabel: 'Chat Planner', enLabel: 'Chat Planner' },
  { key: 'studentnotes', idLabel: 'Catatan Belajar (Student Notes)', enLabel: 'Student Notes' },
  { key: 'visionBrain', idLabel: 'Vision Board & Brain Dump', enLabel: 'Vision Board & Brain Dump' },
  { key: 'budget', idLabel: 'Catatan Keuangan (Budget)', enLabel: 'Budget Tracker' },
  { key: 'groceries', idLabel: 'Daftar Belanja (Groceries)', enLabel: 'Grocery List' },
  { key: 'goals', idLabel: 'Target & Goals', enLabel: 'Goals' },
  { key: 'mealsRecipes', idLabel: 'Meal Planner & Resep', enLabel: 'Meal Planner & Recipes' },
  { key: 'focus', idLabel: 'Focus Timer', enLabel: 'Focus Timer' },
  { key: 'travel', idLabel: 'Travel Planner', enLabel: 'Travel Planner' },
  { key: 'reading', idLabel: 'Daftar Bacaan (Reading)', enLabel: 'Reading List' },
  { key: 'occasions', idLabel: 'Momen Spesial (Occasions)', enLabel: 'Occasions' },
  { key: 'cycle', idLabel: 'Pelacak Siklus & Kehamilan', enLabel: 'Cycle & Pregnancy Tracker' },
  { key: 'kids', idLabel: 'Anak (Kids)', enLabel: 'Kids' },
  { key: 'business', idLabel: 'Bisnis (Business)', enLabel: 'Business' },
  { key: 'contentplanner', idLabel: 'Content Planner', enLabel: 'Content Planner' },
  { key: 'growth', idLabel: 'Growth Garden', enLabel: 'Growth Garden' },
  { key: 'reminders', idLabel: 'Pengingat (Reminders)', enLabel: 'Reminders' },
  { key: 'trash', idLabel: 'Sampah (Trash)', enLabel: 'Trash' },
];
