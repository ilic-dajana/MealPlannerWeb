import { get, post, put, del } from './client';

// Week Plans
export const getWeeksForUser = (userId) =>
  get(`/api/mealplan/users/${userId}/weeks`);

export const getWeekById = (id) =>
  get(`/api/mealplan/weeks/${id}`);

export const getWeekByDate = (userId, weekStartDate) =>
  get(`/api/mealplan/users/${userId}/weeks/by-date?weekStartDate=${weekStartDate}`);
// weekStartDate: "YYYY-MM-DD" (always a Monday)

export const createWeekPlan = (userId, weekStartDate) =>
  post('/api/mealplan/weeks', { userId, weekStartDate });

export const deleteWeekPlan = (id) =>
  del(`/api/mealplan/weeks/${id}`);

// Day Plans
export const getDayById = (id) =>
  get(`/api/mealplan/days/${id}`);

export const getDayByWeekAndDow = (weekPlanId, dayOfWeek) =>
  get(`/api/mealplan/weeks/${weekPlanId}/days/${dayOfWeek}`);
// dayOfWeek: string e.g. "Monday", "Sunday" (JsonStringEnumConverter)

export const createDayPlan = (weekPlanId, dayOfWeek) =>
  post(`/api/mealplan/weeks/${weekPlanId}/days`, { dayOfWeek });

export const clearDaySlots = (dayId) =>
  del(`/api/mealplan/days/${dayId}/slots`);

// Meal Slots
export const addMealSlot = (weekPlanId, data) =>
  post(`/api/mealplan/weeks/${weekPlanId}/slots`, data);
// data: { dayOfWeek, mealType, recipeId, servings? }

export const updateMealSlot = (slotId, data) =>
  put(`/api/mealplan/slots/${slotId}`, data);
// data: { recipeId, servings }

export const deleteMealSlot = (slotId) =>
  del(`/api/mealplan/slots/${slotId}`);
