import type React from 'react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { Navigation } from './navigation'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  useEffect(() => {
    if (!isLoading && !user && pathname !== '/authentication') {
      navigate('/authentication')
    }
  }, [user, isLoading, navigate, pathname])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background">
        <p className="text-muted-foreground text-sm">Carregando...</p>
      </div>
    )
  }

  if (!user && pathname !== '/authentication') return null

  return (
    <div className="flex min-h-screen bg-background">
      <Navigation />
      {/* offset da sidebar fixa (w-56 = 14rem) */}
      <main className="flex-1 ml-56 min-h-screen">
        <div className="mx-auto max-w-5xl px-6 py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
