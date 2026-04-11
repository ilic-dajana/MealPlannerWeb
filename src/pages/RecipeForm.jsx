import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getRecipeById } from '../api/recipes';
import useRecipeStore from '../store/recipeStore';

const DIETARY_OPTIONS = ['Vegetarian', 'Vegan', 'GlutenFree', 'DairyFree', 'Keto', 'Paleo'];

const EMPTY = {
  name: '',
  description: '',
  instructions: '',
  prepTimeMinutes: 0,
  cookTimeMinutes: 0,
  servings: 1,
  caloriesPerServing: '',
  proteinGrams: '',
  carbsGrams: '',
  fatGrams: '',
  tags: [],
};

export default function RecipeForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const { addRecipe, editRecipe } = useRecipeStore();

  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEdit) return;
    getRecipeById(id)
      .then((r) =>
        setForm({
          name: r.name,
          description: r.description ?? '',
          instructions: r.instructions,
          prepTimeMinutes: r.prepTimeMinutes,
          cookTimeMinutes: r.cookTimeMinutes,
          servings: r.servings,
          caloriesPerServing: r.caloriesPerServing ?? '',
          proteinGrams: r.proteinGrams ?? '',
          carbsGrams: r.carbsGrams ?? '',
          fatGrams: r.fatGrams ?? '',
          tags: r.tags ?? [],
        })
      )
      .finally(() => setLoading(false));
  }, [id]);

  function set(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function toggleTag(tag) {
    setForm((prev) => ({
      ...prev,
      tags: prev.tags.includes(tag)
        ? prev.tags.filter((t) => t !== tag)
        : [...prev.tags, tag],
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setError('');
    const payload = {
      ...form,
      prepTimeMinutes: Number(form.prepTimeMinutes),
      cookTimeMinutes: Number(form.cookTimeMinutes),
      servings: Number(form.servings),
      caloriesPerServing: form.caloriesPerServing !== '' ? Number(form.caloriesPerServing) : null,
      proteinGrams: form.proteinGrams !== '' ? Number(form.proteinGrams) : null,
      carbsGrams: form.carbsGrams !== '' ? Number(form.carbsGrams) : null,
      fatGrams: form.fatGrams !== '' ? Number(form.fatGrams) : null,
    };
    try {
      if (isEdit) {
        await editRecipe(id, payload);
        navigate(`/recipes/${id}`);
      } else {
        const recipe = await addRecipe(payload);
        navigate(`/recipes/${recipe.id}`);
      }
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  if (loading) return <p className="p-6 text-sm text-stone-400">Loading…</p>;

  return (
    <div className="p-6 max-w-xl mx-auto">
      <Link to="/recipes" className="text-sm text-stone-400 hover:text-stone-600 mb-4 inline-block">
        ← Recipes
      </Link>
      <h1 className="text-2xl font-semibold text-stone-800 mb-6">
        {isEdit ? 'Edit recipe' : 'New recipe'}
      </h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Name *">
          <input required value={form.name} onChange={(e) => set('name', e.target.value)} />
        </Field>

        <Field label="Description">
          <textarea rows={2} value={form.description} onChange={(e) => set('description', e.target.value)} />
        </Field>

        <Field label="Instructions *">
          <textarea required rows={5} value={form.instructions} onChange={(e) => set('instructions', e.target.value)} />
        </Field>

        <div className="grid grid-cols-3 gap-3">
          <Field label="Prep (min)">
            <input type="number" min={0} value={form.prepTimeMinutes} onChange={(e) => set('prepTimeMinutes', e.target.value)} />
          </Field>
          <Field label="Cook (min)">
            <input type="number" min={0} value={form.cookTimeMinutes} onChange={(e) => set('cookTimeMinutes', e.target.value)} />
          </Field>
          <Field label="Servings">
            <input type="number" min={1} value={form.servings} onChange={(e) => set('servings', e.target.value)} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Calories / serving">
            <input type="number" min={0} value={form.caloriesPerServing} onChange={(e) => set('caloriesPerServing', e.target.value)} />
          </Field>
          <Field label="Protein (g)">
            <input type="number" min={0} step="0.1" value={form.proteinGrams} onChange={(e) => set('proteinGrams', e.target.value)} />
          </Field>
          <Field label="Carbs (g)">
            <input type="number" min={0} step="0.1" value={form.carbsGrams} onChange={(e) => set('carbsGrams', e.target.value)} />
          </Field>
          <Field label="Fat (g)">
            <input type="number" min={0} step="0.1" value={form.fatGrams} onChange={(e) => set('fatGrams', e.target.value)} />
          </Field>
        </div>

        <div>
          <p className="text-sm font-medium text-stone-700 mb-2">Dietary tags</p>
          <div className="flex flex-wrap gap-2">
            {DIETARY_OPTIONS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                  form.tags.includes(tag)
                    ? 'bg-green-700 text-white border-green-700'
                    : 'text-stone-500 border-stone-300 hover:border-green-400'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={saving}
          className="bg-green-700 text-white rounded-lg py-2 text-sm font-medium hover:bg-green-800 disabled:opacity-50 transition-colors"
        >
          {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create recipe'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }) {
  const child = children;
  const inputClass =
    'w-full border border-stone-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none';
  return (
    <div>
      <label className="block text-sm font-medium text-stone-700 mb-1">{label}</label>
      {child.type === 'input'
        ? <input {...child.props} className={inputClass} />
        : <textarea {...child.props} className={inputClass} />}
    </div>
  );
}
