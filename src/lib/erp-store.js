import { create } from 'zustand'

export const useAppStore = create((set) => ({
  currentPage: 'login',
  setCurrentPage: (page) => set({ currentPage: page }),
  sidebarOpen: true,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  isLoggedIn: false,
  setIsLoggedIn: (val) => set({ isLoggedIn: val }),
  currentUser: null,
  setCurrentUser: (user) => set({ currentUser: user }),
  darkMode: false,
  setDarkMode: (val) => set({ darkMode: val }),
  searchQuery: '',
  setSearchQuery: (q) => set({ searchQuery: q }),
  notificationCount: 5,
  setNotificationCount: (n) => set({ notificationCount: n }),
  selectedConsignment: null,
  setSelectedConsignment: (id) => set({ selectedConsignment: id }),
  selectedChallan: null,
  setSelectedChallan: (id) => set({ selectedChallan: id }),
  language: 'en',
  setLanguage: (lang) => set({ language: lang }),
}))
