import { get, post, put, del } from './client';

export const getUsers = () =>
  get('/api/users');

export const getUserById = (id) =>
  get(`/api/users/${id}`);

export const getUserByEmail = (email) =>
  get(`/api/users/by-email?email=${encodeURIComponent(email)}`);

export const createUser = (data) =>
  post('/api/users', data);
// data: { name, email, password, householdSize, dietaryPreferences }

export const updateUser = (id, data) =>
  put(`/api/users/${id}`, data);
// data: { name, email, householdSize, dietaryPreferences }

export const deleteUser = (id) =>
  del(`/api/users/${id}`);

export const verifyPassword = (id, password) =>
  post(`/api/users/${id}/verify-password`, { password });
// returns: { valid: bool }
