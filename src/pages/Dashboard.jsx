import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import useUserStore from '../store/userStore';
import usePlannerStore from '../store/plannerStore';
import { MEAL_TYPES, DOW_LABELS, DOW_NET, formatDisplayDate, addDays, dowToString } from '../utils/week';

function totalMacros(weekPlan) {
  let calories = 0, protein = 0, carbs = 0, fat = 0;
  if (!weekPlan?.dayPlans) return { calories, protein, carbs, fat };
  for (const day of weekPlan.dayPlans) {
    for (const slot of day.mealSlots ?? []) {
      const r = slot.recipe;
      if (!r) continue;
      calories += (r.caloriesPerServing ?? 0) * slot.servings;
      protein += (r.proteinGrams ?? 0) * slot.servings;
      carbs += (r.carbsGrams ?? 0) * slot.servings;
      fat += (r.fatGrams ?? 0) * slot.servings;
    }
  }
  return { calories: Math.round(calories), protein: Math.round(protein), carbs: Math.round(carbs), fat: Math.round(fat) };
}

function todaySlots(weekPlan) {
  if (!weekPlan?.dayPlans) return [];
  const todayDow = dowToString(new Date().getDay());
  const day = weekPlan.dayPlans.find((d) => d.dayOfWeek === todayDow);
  return day?.mealSlots ?? [];
}

export default function Dashboard() {
  const user = useUserStore((s) => s.user);
  const { weekPlan, loading, loadWeek } = usePlannerStore();

  useEffect(() => {
    if (user) loadWeek(user.id, new Date());
  }, [user]);

  const macros = totalMacros(weekPlan);
  const today = todaySlots(weekPlan);

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-semibold text-stone-800 mb-1">
        Good {greeting()}, {user?.name?.split(' ')[0]}
      </h1>
      <p className="text-sm text-stone-500 mb-8">
        {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
      </p>

      {/* Today's meals */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">Today</h2>
        {loading ? (
          <p className="text-sm text-stone-400">Loading…</p>
        ) : today.length === 0 ? (
          <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 text-center">
            <p className="text-sm text-stone-500 mb-3">No meals planned for today.</p>
            <Link
              to="/planner"
              className="text-sm font-medium text-green-700 hover:underline"
            >
              Go to planner →
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {MEAL_TYPES.map((type) => {
              const slot = today.find((s) => s.mealType === type);
              return (
                <div key={type} className="bg-white border border-stone-200 rounded-xl p-4">
                  <p className="text-xs text-stone-400 mb-1">{type}</p>
                  <p className="text-sm font-medium text-stone-800">
                    {slot?.recipe?.name ?? <span className="text-stone-300">—</span>}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Weekly macros */}
      <section className="mb-8">
        <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide mb-3">This Week</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: 'Calories', value: macros.calories, unit: 'kcal' },
            { label: 'Protein', value: macros.protein, unit: 'g' },
            { label: 'Carbs', value: macros.carbs, unit: 'g' },
            { label: 'Fat', value: macros.fat, unit: 'g' },
          ].map(({ label, value, unit }) => (
            <div key={label} className="bg-white border border-stone-200 rounded-xl p-4">
              <p className="text-xs text-stone-400 mb-1">{label}</p>
              <p className="text-xl font-semibold text-stone-800">
                {value} <span className="text-sm font-normal text-stone-400">{unit}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Week at a glance */}
      {weekPlan && (
        <section>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wide">Week at a glance</h2>
            <Link to="/planner" className="text-sm text-green-700 hover:underline">Edit plan →</Link>
          </div>
          <div className="grid grid-cols-7 gap-1">
            {DOW_LABELS.map((label, i) => {
              const dow = dowToString(DOW_NET[i]);
              const day = weekPlan.dayPlans?.find((d) => d.dayOfWeek === dow);
              const count = day?.mealSlots?.length ?? 0;
              const dateStr = addDays(weekPlan.weekStartDate, i);
              return (
                <div key={label} className="bg-white border border-stone-200 rounded-xl p-3 text-center">
                  <p className="text-xs text-stone-400">{label}</p>
                  <p className="text-xs text-stone-300">{formatDisplayDate(dateStr)}</p>
                  <p className="text-lg font-semibold text-stone-800 mt-1">{count}</p>
                  <p className="text-xs text-stone-400">meals</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
