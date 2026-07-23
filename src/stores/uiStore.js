import { create } from 'zustand';

const useUIStore = create((set, get) => ({
  // Toast notifications
  toasts: [],
  addToast: (toast) => {
    const id = Date.now() + Math.random();
    const newToast = { id, duration: 3000, ...toast };
    set({ toasts: [...get().toasts, newToast] });
    setTimeout(() => {
      set({ toasts: get().toasts.filter((t) => t.id !== id) });
    }, newToast.duration);
    return id;
  },
  removeToast: (id) => {
    set({ toasts: get().toasts.filter((t) => t.id !== id) });
  },

  // Search
  isSearchOpen: false,
  searchQuery: '',
  searchHistory: JSON.parse(localStorage.getItem('antigravity-search-history') || '[]'),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false, searchQuery: '' }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  addToSearchHistory: (query) => {
    if (!query.trim()) return;
    const history = get().searchHistory.filter((h) => h !== query);
    const newHistory = [query, ...history].slice(0, 10);
    set({ searchHistory: newHistory });
    localStorage.setItem('antigravity-search-history', JSON.stringify(newHistory));
  },
  clearSearchHistory: () => {
    set({ searchHistory: [] });
    localStorage.removeItem('antigravity-search-history');
  },

  // Modal
  modalContent: null,
  isModalOpen: false,
  openModal: (content) => set({ modalContent: content, isModalOpen: true }),
  closeModal: () => set({ modalContent: null, isModalOpen: false }),

  // Mobile menu
  isMobileMenuOpen: false,
  toggleMobileMenu: () => set({ isMobileMenuOpen: !get().isMobileMenuOpen }),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),

  // Continue watching mini bar
  miniBarMovie: null,
  showMiniBar: (movie) => set({ miniBarMovie: movie }),
  hideMiniBar: () => set({ miniBarMovie: null }),
}));

export default useUIStore;
