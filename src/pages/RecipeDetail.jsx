import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getRecipeById } from '../api/recipes';

export default function RecipeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [recipe, setRecipe] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getRecipeById(id)
      .then(setRecipe)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <p className="p-6 text-sm text-stone-400">Loading…</p>;
  if (error) return <p className="p-6 text-sm text-red-500">{error}</p>;
  if (!recipe) return null;

  const totalTime = recipe.prepTimeMinutes + recipe.cookTimeMinutes;

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <Link to="/recipes" className="text-sm text-stone-400 hover:text-stone-600 mb-4 inline-block">
        ← Recipes
      </Link>

      <div className="flex items-start justify-between mb-2">
        <h1 className="text-2xl font-semibold text-stone-800">{recipe.name}</h1>
        <Link
          to={`/recipes/${id}/edit`}
          className="text-sm text-green-700 hover:underline ml-4 mt-1"
        >
          Edit
        </Link>
      </div>

      {recipe.description && (
        <p className="text-stone-500 mb-4">{recipe.description}</p>
      )}

      {/* Meta */}
      <div className="flex flex-wrap gap-4 text-sm text-stone-500 mb-6 pb-6 border-b border-stone-100">
        {recipe.prepTimeMinutes > 0 && <span>Prep {recipe.prepTimeMinutes}m</span>}
        {recipe.cookTimeMinutes > 0 && <span>Cook {recipe.cookTimeMinutes}m</span>}
        {totalTime > 0 && <span className="font-medium text-stone-700">Total {totalTime}m</span>}
        <span>{recipe.servings} serving{recipe.servings !== 1 ? 's' : ''}</span>
      </div>

      {/* Macros */}
      {(recipe.caloriesPerServing || recipe.proteinGrams || recipe.carbsGrams || recipe.fatGrams) && (
        <div className="grid grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Calories', value: recipe.caloriesPerServing, unit: 'kcal' },
            { label: 'Protein', value: recipe.proteinGrams, unit: 'g' },
            { label: 'Carbs', value: recipe.carbsGrams, unit: 'g' },
            { label: 'Fat', value: recipe.fatGrams, unit: 'g' },
          ].map(({ label, value, unit }) => (
            value != null && (
              <div key={label} className="bg-stone-50 rounded-xl p-3 text-center">
                <p className="text-xs text-stone-400 mb-0.5">{label}</p>
                <p className="text-base font-semibold text-stone-800">{value}<span className="text-xs font-normal text-stone-400 ml-0.5">{unit}</span></p>
              </div>
            )
          ))}
        </div>
      )}

      {/* Ingredients */}
      {recipe.recipeIngredients?.length > 0 && (
        <section className="mb-6">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">Ingredients</h2>
          <ul className="flex flex-col gap-2">
            {recipe.recipeIngredients.map((ri) => (
              <li key={ri.ingredientId} className="flex justify-between text-sm">
                <span className="text-stone-700">{ri.ingredient?.name}</span>
                <span className="text-stone-400">{ri.quantity} {ri.unit}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Instructions */}
      {recipe.instructions && (
        <section>
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">Instructions</h2>
          <p className="text-sm text-stone-700 whitespace-pre-line leading-relaxed">{recipe.instructions}</p>
        </section>
      )}

      {/* Tags */}
      {recipe.tags?.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-stone-100">
          {recipe.tags.map((tag) => (
            <span key={tag} className="text-xs bg-green-50 text-green-700 px-3 py-1 rounded-full">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
