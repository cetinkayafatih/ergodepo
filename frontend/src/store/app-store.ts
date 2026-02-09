import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { User } from '@/types/database'

export type ModuleType = 'dashboard' | 'ergonomics' | 'warehouse' | 'integration' | 'workers' | 'reports'

export interface Notification {
  id: string
  title: string
  message: string
  type: 'info' | 'success' | 'warning' | 'error'
  timestamp: string
  read: boolean
}

interface AppState {
  // UI State
  sidebarOpen: boolean
  activeModule: ModuleType

  // User State
  currentUser: User | null

  // Notifications
  notifications: Notification[]

  // Actions
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  setActiveModule: (module: ModuleType) => void
  setCurrentUser: (user: User | null) => void
  addNotification: (notification: Omit<Notification, 'id' | 'timestamp' | 'read'>) => void
  markNotificationAsRead: (id: string) => void
  dismissNotification: (id: string) => void
  clearAllNotifications: () => void
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      // Initial state
      sidebarOpen: true,
      activeModule: 'dashboard',
      currentUser: null,
      notifications: [],

      // Actions
      toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

      setSidebarOpen: (open) => set({ sidebarOpen: open }),

      setActiveModule: (module) => set({ activeModule: module }),

      setCurrentUser: (user) => set({ currentUser: user }),

      addNotification: (notification) =>
        set((state) => ({
          notifications: [
            {
              ...notification,
              id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              timestamp: new Date().toISOString(),
              read: false,
            },
            ...state.notifications,
          ],
        })),

      markNotificationAsRead: (id) =>
        set((state) => ({
          notifications: state.notifications.map((notif) =>
            notif.id === id ? { ...notif, read: true } : notif
          ),
        })),

      dismissNotification: (id) =>
        set((state) => ({
          notifications: state.notifications.filter((notif) => notif.id !== id),
        })),

      clearAllNotifications: () => set({ notifications: [] }),
    }),
    {
      name: 'ergodepo-app-storage',
      partialize: (state) => ({
        sidebarOpen: state.sidebarOpen,
        activeModule: state.activeModule,
        currentUser: state.currentUser,
      }),
    }
  )
)

// Selectors for convenience
export const useCurrentUser = () => useAppStore((state) => state.currentUser)
export const useSidebarOpen = () => useAppStore((state) => state.sidebarOpen)
export const useActiveModule = () => useAppStore((state) => state.activeModule)
export const useNotifications = () => useAppStore((state) => state.notifications)
export const useUnreadNotificationCount = () =>
  useAppStore((state) => state.notifications.filter((n) => !n.read).length)
