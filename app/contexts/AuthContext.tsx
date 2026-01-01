'use client'

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { User } from '@/types'

interface AuthContextType {
  user: User | null
  token: string | null
  login: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: boolean
  setChartDate: (date: { from: string; to: string }) => void
  getChartDate: () => { from: string; to: string } | null
  setSalesDate: (date: { from: string; to: string }) => void
  getSalesDate: () => { from: string; to: string } | null
  setReturnDate: (date: { from: string; to: string }) => void
  getReturnDate: () => { from: string; to: string } | null
  setReceiptDate: (date: { from: string; to: string }) => void
  getReceiptDate: () => { from: string; to: string } | null
  setDetail: (detail: { sales: boolean; return: boolean; receipt: boolean }) => void
  getDetail: () => { sales: boolean; return: boolean; receipt: boolean } | null
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('LoggedInUser')
      const storedToken = localStorage.getItem('token')
      
      if (storedUser && storedToken) {
        setUser(JSON.parse(storedUser))
        setToken(storedToken)
      }
    }
  }, [])

  const login = (userData: User, userToken: string) => {
    setUser(userData)
    setToken(userToken)
    if (typeof window !== 'undefined') {
      localStorage.setItem('LoggedInUser', JSON.stringify(userData))
      localStorage.setItem('token', userToken)
    }
  }

  const logout = () => {
    setUser(null)
    setToken(null)
    if (typeof window !== 'undefined') {
      localStorage.removeItem('LoggedInUser')
      localStorage.removeItem('token')
      localStorage.removeItem('Chart_Dashboard')
      localStorage.removeItem('Sales_Dashboard')
      localStorage.removeItem('Return_Dashboard')
      localStorage.removeItem('Receipt_Dashboard')
      localStorage.removeItem('Details')
    }
  }

  const setChartDate = (date: { from: string; to: string }) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('Chart_Dashboard', JSON.stringify(date))
    }
  }

  const getChartDate = () => {
    if (typeof window !== 'undefined') {
      const date = localStorage.getItem('Chart_Dashboard')
      return date ? JSON.parse(date) : null
    }
    return null
  }

  const setSalesDate = (date: { from: string; to: string }) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('Sales_Dashboard', JSON.stringify(date))
    }
  }

  const getSalesDate = () => {
    if (typeof window !== 'undefined') {
      const date = localStorage.getItem('Sales_Dashboard')
      return date ? JSON.parse(date) : null
    }
    return null
  }

  const setReturnDate = (date: { from: string; to: string }) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('Return_Dashboard', JSON.stringify(date))
    }
  }

  const getReturnDate = () => {
    if (typeof window !== 'undefined') {
      const date = localStorage.getItem('Return_Dashboard')
      return date ? JSON.parse(date) : null
    }
    return null
  }

  const setReceiptDate = (date: { from: string; to: string }) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('Receipt_Dashboard', JSON.stringify(date))
    }
  }

  const getReceiptDate = () => {
    if (typeof window !== 'undefined') {
      const date = localStorage.getItem('Receipt_Dashboard')
      return date ? JSON.parse(date) : null
    }
    return null
  }

  const setDetail = (detail: { sales: boolean; return: boolean; receipt: boolean }) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('Details', JSON.stringify(detail))
    }
  }

  const getDetail = () => {
    if (typeof window !== 'undefined') {
      const detail = localStorage.getItem('Details')
      return detail ? JSON.parse(detail) : null
    }
    return null
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        logout,
        isAuthenticated: !!user,
        setChartDate,
        getChartDate,
        setSalesDate,
        getSalesDate,
        setReturnDate,
        getReturnDate,
        setReceiptDate,
        getReceiptDate,
        setDetail,
        getDetail,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
