import { useEffect, useState } from 'react';
import useUserStore from '../store/userStore';
import usePlannerStore from '../store/plannerStore';
import { DOW_LABELS, DOW_NET, MEAL_TYPES, getMondayOf, addDays, formatDisplayDate, dowToString } from '../utils/week';
import useRecipeStore from '../store/recipeStore';

export default function Planner() {
  const user = useUserStore((s) => s.user);
  const { weekPlan, loading, loadWeek, addSlot, removeSlot } = usePlannerStore();
  const { recipes, fetchRecipes } = useRecipeStore();
  const [currentMonday, setCurrentMonday] = useState(() => getMondayOf(new Date()));
  const [picking, setPicking] = useState(null); // { dowNet, mealType }
  const [pickError, setPickError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) loadWeek(user.id, currentMonday);
  }, [user, currentMonday]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  function prevWeek() {
    setCurrentMonday((m) => addDays(m, -7));
  }
  function nextWeek() {
    setCurrentMonday((m) => addDays(m, 7));
  }

  function openPicker(dowNet, mealType) {
    setPickError('');
    setPicking({ dowNet, mealType });
  }

  function getSlot(dowNet, mealType) {
    if (!weekPlan?.dayPlans) return null;
    const day = weekPlan.dayPlans.find((d) => d.dayOfWeek === dowToString(dowNet));
    return day?.mealSlots?.find((s) => s.mealType === mealType) ?? null;
  }

  async function handlePickRecipe(recipe) {
    if (!picking || !weekPlan) return;
    setSaving(true);
    setPickError('');
    try {
      await addSlot(weekPlan.id, {
        dayOfWeek: dowToString(picking.dowNet),
        mealType: picking.mealType,
        recipeId: recipe.id,
        servings: 1,
      });
      setPicking(null);
      await loadWeek(user.id, currentMonday);
    } catch (err) {
      setPickError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemoveSlot(slot) {
    await removeSlot(slot.id);
    await loadWeek(user.id, currentMonday);
  }

  return (
    <div className="p-6">
      {/* Week nav */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={prevWeek}
          className="text-sm text-stone-500 hover:text-stone-800 transition-colors px-3 py-1 rounded-lg border border-stone-200 hover:border-stone-300"
        >
          ← Previous
        </button>
        <h1 className="text-base font-semibold text-stone-800">
          {formatDisplayDate(currentMonday)} – {formatDisplayDate(addDays(currentMonday, 6))}
        </h1>
        <button
          onClick={nextWeek}
          className="text-sm text-stone-500 hover:text-stone-800 transition-colors px-3 py-1 rounded-lg border border-stone-200 hover:border-stone-300"
        >
          Next →
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-stone-400 text-center py-12">Loading…</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] border-collapse">
            <thead>
              <tr>
                <th className="w-24" />
                {DOW_LABELS.map((label, i) => (
                  <th key={label} className="text-center pb-3">
                    <p className="text-sm font-semibold text-stone-700">{label}</p>
                    <p className="text-xs text-stone-400 font-normal">{formatDisplayDate(addDays(currentMonday, i))}</p>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MEAL_TYPES.map((mealType) => (
                <tr key={mealType} className="border-t border-stone-100">
                  <td className="py-2 pr-3 text-xs font-semibold text-stone-400 uppercase tracking-wide align-top pt-3">
                    {mealType}
                  </td>
                  {DOW_NET.map((dowNet) => {
                    const slot = getSlot(dowNet, mealType);
                    return (
                      <td key={dowNet} className="p-1 align-top">
                        {slot ? (
                          <div className="bg-green-50 border border-green-200 rounded-lg p-2 group relative">
                            <p className="text-xs font-medium text-green-800 leading-tight">
                              {slot.recipe?.name}
                            </p>
                            <p className="text-xs text-green-600 mt-0.5">
                              {slot.servings} serving{slot.servings !== 1 ? 's' : ''}
                            </p>
                            <button
                              onClick={() => handleRemoveSlot(slot)}
                              className="absolute top-1 right-1 text-green-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity text-xs leading-none"
                              title="Remove"
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => openPicker(dowNet, mealType)}
                            className="w-full h-12 rounded-lg border border-dashed border-stone-200 text-stone-300 hover:border-green-400 hover:text-green-500 transition-colors text-xl"
                          >
                            +
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Recipe picker modal */}
      {picking && (
        <div
          className="fixed inset-0 bg-black/30 flex items-center justify-center z-50"
          onClick={() => setPicking(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-base font-semibold text-stone-800 mb-1">Pick a recipe</h2>
            <p className="text-xs text-stone-400 mb-4">{picking.mealType}</p>

            {pickError && (
              <p className="text-xs text-red-500 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mb-3">
                {pickError}
              </p>
            )}

            <div className="flex flex-col gap-2 max-h-80 overflow-y-auto">
              {recipes.length === 0 && (
                <p className="text-sm text-stone-400 text-center py-4">No recipes yet.</p>
              )}
              {recipes.map((r) => (
                <button
                  key={r.id}
                  disabled={saving}
                  onClick={() => handlePickRecipe(r)}
                  className="text-left px-4 py-3 rounded-xl border border-stone-200 hover:border-green-400 hover:bg-green-50 transition-colors disabled:opacity-50"
                >
                  <p className="text-sm font-medium text-stone-800">{r.name}</p>
                  {r.caloriesPerServing && (
                    <p className="text-xs text-stone-400 mt-0.5">{r.caloriesPerServing} kcal / serving</p>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
