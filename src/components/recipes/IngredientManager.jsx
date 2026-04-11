import { useEffect, useState } from 'react';
import { getRecipeById, getIngredients, createIngredient, addIngredientToRecipe, removeIngredientFromRecipe } from '../../api/recipes';

const CATEGORIES = ['Produce', 'Meat', 'Dairy', 'Grains', 'Legumes', 'Spices', 'Condiments', 'Frozen', 'Other'];
const UNITS = ['g', 'kg', 'ml', 'l', 'tsp', 'tbsp', 'cup', 'pcs', 'oz', 'lb'];

export default function IngredientManager({ recipeId }) {
  const [recipeIngredients, setRecipeIngredients] = useState([]);
  const [allIngredients, setAllIngredients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Add row state
  const [selectedIngredientId, setSelectedIngredientId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [unit, setUnit] = useState('g');
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState('');

  // New ingredient creation
  const [showNewIngredient, setShowNewIngredient] = useState(false);
  const [newIngredientName, setNewIngredientName] = useState('');
  const [newIngredientCategory, setNewIngredientCategory] = useState('Other');
  const [creatingIngredient, setCreatingIngredient] = useState(false);

  useEffect(() => {
    loadData();
  }, [recipeId]);

  async function loadData() {
    setLoading(true);
    try {
      const [recipe, ingredients] = await Promise.all([
        getRecipeById(recipeId),
        getIngredients(),
      ]);
      setRecipeIngredients(recipe.recipeIngredients ?? []);
      setAllIngredients(ingredients);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  const availableIngredients = allIngredients.filter(
    (i) => !recipeIngredients.some((ri) => ri.ingredientId === i.id)
  );

  async function handleAdd() {
    if (!selectedIngredientId || !quantity) {
      setAddError('Select an ingredient and enter a quantity.');
      return;
    }
    setAdding(true);
    setAddError('');
    try {
      await addIngredientToRecipe(recipeId, {
        ingredientId: Number(selectedIngredientId),
        quantity: Number(quantity),
        unit,
      });
      setSelectedIngredientId('');
      setQuantity('');
      setUnit('g');
      await loadData();
    } catch (e) {
      setAddError(e.message);
    } finally {
      setAdding(false);
    }
  }

  async function handleRemove(ingredientId) {
    try {
      await removeIngredientFromRecipe(recipeId, ingredientId);
      await loadData();
    } catch (e) {
      setError(e.message);
    }
  }

  async function handleCreateIngredient() {
    if (!newIngredientName.trim()) return;
    setCreatingIngredient(true);
    try {
      const created = await createIngredient({
        name: newIngredientName.trim(),
        category: newIngredientCategory,
      });
      setAllIngredients((prev) => [...prev, created]);
      setSelectedIngredientId(String(created.id));
      setNewIngredientName('');
      setShowNewIngredient(false);
    } catch (e) {
      setAddError(e.message);
    } finally {
      setCreatingIngredient(false);
    }
  }

  if (loading) return <p className="text-sm text-stone-400">Loading ingredients…</p>;

  return (
    <div>
      <p className="text-sm font-medium text-stone-700 mb-3">Ingredients</p>

      {error && <p className="text-sm text-red-500 mb-3">{error}</p>}

      {/* Ingredient list */}
      {recipeIngredients.length > 0 ? (
        <div className="border border-stone-200 rounded-xl overflow-hidden mb-4">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-stone-50 border-b border-stone-200">
                <th className="text-left px-4 py-2 text-xs font-semibold text-stone-500 uppercase tracking-wide">Ingredient</th>
                <th className="text-left px-4 py-2 text-xs font-semibold text-stone-500 uppercase tracking-wide">Category</th>
                <th className="text-right px-4 py-2 text-xs font-semibold text-stone-500 uppercase tracking-wide">Amount</th>
                <th className="w-8" />
              </tr>
            </thead>
            <tbody>
              {recipeIngredients.map((ri) => (
                <tr key={ri.ingredientId} className="border-b border-stone-100 last:border-0">
                  <td className="px-4 py-2.5 font-medium text-stone-800">{ri.ingredient?.name}</td>
                  <td className="px-4 py-2.5 text-stone-400 text-xs">{ri.ingredient?.category}</td>
                  <td className="px-4 py-2.5 text-right text-stone-600">
                    {ri.quantity} {ri.unit}
                  </td>
                  <td className="pr-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleRemove(ri.ingredientId)}
                      className="text-stone-300 hover:text-red-500 transition-colors text-base leading-none"
                      title="Remove"
                    >
                      ×
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="text-sm text-stone-400 mb-4">No ingredients added yet.</p>
      )}

      {/* Add row */}
      <div className="bg-stone-50 border border-stone-200 rounded-xl p-4">
        <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-3">Add ingredient</p>

        <div className="flex gap-2 flex-wrap">
          {/* Ingredient selector */}
          <div className="flex-1 min-w-36">
            <select
              value={selectedIngredientId}
              onChange={(e) => setSelectedIngredientId(e.target.value)}
              className="w-full border border-stone-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <option value="">Select ingredient…</option>
              {availableIngredients.map((i) => (
                <option key={i.id} value={i.id}>{i.name}</option>
              ))}
            </select>
          </div>

          {/* Quantity */}
          <input
            type="number"
            min={0}
            step="0.1"
            placeholder="Qty"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            className="w-20 border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />

          {/* Unit */}
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="w-24 border border-stone-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
          >
            {UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>

          <button
            type="button"
            disabled={adding}
            onClick={handleAdd}
            className="bg-green-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-800 disabled:opacity-50 transition-colors"
          >
            {adding ? '…' : 'Add'}
          </button>
        </div>

        {addError && <p className="text-xs text-red-500 mt-2">{addError}</p>}

        {/* Create new ingredient toggle */}
        {!showNewIngredient ? (
          <button
            type="button"
            onClick={() => setShowNewIngredient(true)}
            className="text-xs text-green-700 hover:underline mt-2 block"
          >
            + Create new ingredient
          </button>
        ) : (
          <div className="mt-3 pt-3 border-t border-stone-200">
            <p className="text-xs font-semibold text-stone-500 uppercase tracking-wide mb-2">New ingredient</p>
            <div className="flex gap-2 flex-wrap">
              <input
                type="text"
                placeholder="Name"
                value={newIngredientName}
                onChange={(e) => setNewIngredientName(e.target.value)}
                className="flex-1 min-w-32 border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <select
                value={newIngredientCategory}
                onChange={(e) => setNewIngredientCategory(e.target.value)}
                className="w-36 border border-stone-300 rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={creatingIngredient || !newIngredientName.trim()}
                onClick={handleCreateIngredient}
                className="bg-stone-700 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-stone-800 disabled:opacity-50 transition-colors"
              >
                {creatingIngredient ? '…' : 'Create'}
              </button>
              <button
                type="button"
                onClick={() => { setShowNewIngredient(false); setNewIngredientName(''); }}
                className="text-stone-400 hover:text-stone-600 px-2 text-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
