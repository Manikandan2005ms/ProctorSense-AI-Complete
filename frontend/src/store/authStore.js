import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import api from '../utils/api'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:  null,
      token: null,
      loading: false,

      login: async (email, password) => {
        set({ loading: true })
        const { data } = await api.post('/auth/login', { email, password })
        set({ user: data.user, token: data.token, loading: false })
        return data
      },

      register: async (name, email, password) => {
        set({ loading: true })
        const { data } = await api.post('/auth/register', { name, email, password })
        set({ user: data.user, token: data.token, loading: false })
        return data
      },

      logout: () => set({ user: null, token: null }),

      isAdmin:   () => get().user?.role === 'admin',
      isLoggedIn: () => !!get().token,
    }),
    { name: 'proctorsense-auth', partialize: s => ({ user: s.user, token: s.token }) }
  )
)
