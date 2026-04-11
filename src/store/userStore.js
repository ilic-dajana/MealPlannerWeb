import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getUserByEmail, verifyPassword } from '../api/users';

const useUserStore = create(
  persist(
    (set) => ({
      user: null,
      login: async (email, password) => {
        const user = await getUserByEmail(email);
        const { valid } = await verifyPassword(user.id, password);
        if (!valid) throw new Error('Invalid password');
        set({ user });
        return user;
      },
      logout: () => set({ user: null }),
      setUser: (user) => set({ user }),
    }),
    { name: 'meal-planner-user' }
  )
);

export default useUserStore;
