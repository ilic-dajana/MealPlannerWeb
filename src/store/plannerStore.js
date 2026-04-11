import { create } from 'zustand';
import { getWeekByDate, createWeekPlan, addMealSlot, updateMealSlot, deleteMealSlot } from '../api/mealplan';
import { getMondayOf } from '../utils/week';

const usePlannerStore = create((set) => ({
  weekPlan: null,
  loading: false,
  error: null,

  loadWeek: async (userId, date) => {
    const monday = getMondayOf(date);
    set({ loading: true, error: null });
    try {
      let weekPlan;
      try {
        weekPlan = await getWeekByDate(userId, monday);
      } catch {
        weekPlan = await createWeekPlan(userId, monday);
      }
      set({ weekPlan, loading: false });
    } catch (e) {
      set({ error: e.message, loading: false });
    }
  },

  addSlot: async (weekPlanId, data) => {
    await addMealSlot(weekPlanId, data);
  },

  updateSlot: async (slotId, data) => {
    await updateMealSlot(slotId, data);
  },

  removeSlot: async (slotId) => {
    await deleteMealSlot(slotId);
  },
}));

export default usePlannerStore;
