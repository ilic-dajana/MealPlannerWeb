import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useRecipeStore from '../store/recipeStore';

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'GlutenFree', 'DairyFree', 'Keto', 'Paleo'];

export default function RecipeList() {
  const { recipes, loading, fetchRecipes, searchRecipes, removeRecipe } = useRecipeStore();
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState([]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  function toggleTag(tag) {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  }

  useEffect(() => {
    if (!search && selectedTags.length === 0) {
      fetchRecipes();
    } else {
      searchRecipes({ name: search || undefined, tags: selectedTags.length ? selectedTags : undefined });
    }
  }, [search, selectedTags]);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold text-stone-800">Recipes</h1>
        <Link
          to="/recipes/new"
          className="bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg hover:bg-green-800 transition-colors"
        >
          + New recipe
        </Link>
      </div>

      {/* Search + filters */}
      <div className="mb-6">
        <input
          type="text"
          placeholder="Search recipes…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm mb-3 focus:outline-none focus:ring-2 focus:ring-green-500"
        />
        <div className="flex flex-wrap gap-2">
          {DIETARY_OPTIONS.map((tag) => (
            <button
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                selectedTags.includes(tag)
                  ? 'bg-green-700 text-white border-green-700'
                  : 'text-stone-500 border-stone-300 hover:border-green-400'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-stone-400 text-center py-12">Loading…</p>
      ) : recipes.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-stone-400 mb-3">No recipes found.</p>
          <Link to="/recipes/new" className="text-sm text-green-700 hover:underline">
            Add your first recipe →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {recipes.map((recipe) => (
            <RecipeCard key={recipe.id} recipe={recipe} onDelete={removeRecipe} />
          ))}
        </div>
      )}
    </div>
  );
}

function RecipeCard({ recipe, onDelete }) {
  return (
    <div className="bg-white border border-stone-200 rounded-xl p-5 hover:border-stone-300 transition-colors">
      <div className="flex items-start justify-between mb-2">
        <Link
          to={`/recipes/${recipe.id}`}
          className="text-base font-semibold text-stone-800 hover:text-green-700 transition-colors"
        >
          {recipe.name}
        </Link>
        <button
          onClick={() => onDelete(recipe.id)}
          className="text-stone-300 hover:text-red-500 transition-colors text-lg leading-none ml-2"
          title="Delete"
        >
          ×
        </button>
      </div>

      {recipe.description && (
        <p className="text-sm text-stone-500 mb-3 line-clamp-2">{recipe.description}</p>
      )}

      <div className="flex flex-wrap gap-3 text-xs text-stone-400">
        {recipe.prepTimeMinutes > 0 && <span>Prep {recipe.prepTimeMinutes}m</span>}
        {recipe.cookTimeMinutes > 0 && <span>Cook {recipe.cookTimeMinutes}m</span>}
        {recipe.caloriesPerServing && <span>{recipe.caloriesPerServing} kcal</span>}
      </div>

      {recipe.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {recipe.tags.map((tag) => (
            <span key={tag} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
