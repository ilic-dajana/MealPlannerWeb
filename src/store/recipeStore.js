import { create } from 'zustand';
import { getRecipes, searchRecipes, createRecipe, updateRecipe, deleteRecipe, getIngredients } from '../api/recipes';

const useRecipeStore = create((set, get) => ({
  recipes: [],
  ingredients: [],
  loading: false,
  error: null,

  fetchRecipes: async () => {
    set({ loading: true, error: null });
    try {
      const recipes = await getRecipes();
      set({ recipes, loading: false });
    } catch (e) {
      set({ error: e.message, loading: false });
    }
  },

  searchRecipes: async (params) => {
    set({ loading: true, error: null });
    try {
      const recipes = await searchRecipes(params);
      set({ recipes, loading: false });
    } catch (e) {
      set({ error: e.message, loading: false });
    }
  },

  fetchIngredients: async () => {
    const ingredients = await getIngredients();
    set({ ingredients });
  },

  addRecipe: async (data) => {
    const recipe = await createRecipe(data);
    set((state) => ({ recipes: [...state.recipes, recipe] }));
    return recipe;
  },

  editRecipe: async (id, data) => {
    const recipe = await updateRecipe(id, data);
    set((state) => ({
      recipes: state.recipes.map((r) => (r.id === id ? recipe : r)),
    }));
    return recipe;
  },

  removeRecipe: async (id) => {
    await deleteRecipe(id);
    set((state) => ({ recipes: state.recipes.filter((r) => r.id !== id) }));
  },
}));

export default useRecipeStore;
