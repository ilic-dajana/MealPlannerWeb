import { get, post, put, del } from './client';

// Recipes
export const getRecipes = () =>
  get('/api/recipes');

export const getRecipeById = (id) =>
  get(`/api/recipes/${id}`);

export const searchRecipes = ({ name, tags } = {}) => {
  const params = new URLSearchParams();
  if (name) params.set('name', name);
  if (tags?.length) tags.forEach((t) => params.append('tags', t));
  return get(`/api/recipes/search?${params}`);
};

export const createRecipe = (data) =>
  post('/api/recipes', data);

export const updateRecipe = (id, data) =>
  put(`/api/recipes/${id}`, data);

export const deleteRecipe = (id) =>
  del(`/api/recipes/${id}`);

// Ingredients
export const getIngredients = () =>
  get('/api/recipes/ingredients');

export const createIngredient = (data) =>
  post('/api/recipes/ingredients', data);
// data: { name, category }

export const addIngredientToRecipe = (recipeId, data) =>
  post(`/api/recipes/${recipeId}/ingredients`, data);
// data: { ingredientId, quantity, unit }

export const removeIngredientFromRecipe = (recipeId, ingredientId) =>
  del(`/api/recipes/${recipeId}/ingredients/${ingredientId}`);
