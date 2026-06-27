import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

interface ThemeContextState {
  darkMode: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextState | undefined>(undefined)

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [darkMode, setDarkMode] = useState(true)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', darkMode)
  }, [darkMode])

  const toggleTheme = () => setDarkMode(prev => !prev)

  const value = useMemo(() => ({ darkMode, toggleTheme }), [darkMode])

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}
