"use client"

import type React from "react"

import { Navigation } from "@/components/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAuth } from "@/lib/auth-context"
import { Shield, Users, ChefHat, MessageCircle, Settings } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useEffect } from "react"

interface AdminLayoutProps {
  children: React.ReactNode
  title: string
  description?: string
}

export function AdminLayout({ children, title, description }: AdminLayoutProps) {
  const { userProfile, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading && (!userProfile || userProfile.role !== "admin")) {
      router.push("/")
    }
  }, [userProfile, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Chargement...</div>
        </div>
      </div>
    )
  }

  if (!userProfile || userProfile.role !== "admin") {
    return null
  }

  const adminNavItems = [
    { href: "/admin", label: "Tableau de bord", icon: Settings },
    { href: "/admin/recipes", label: "Recettes", icon: ChefHat },
    { href: "/admin/users", label: "Utilisateurs", icon: Users },
    { href: "/admin/comments", label: "Commentaires", icon: MessageCircle },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center gap-3 mb-8">
          <Shield className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">{title}</h1>
            {description && <p className="text-muted-foreground text-lg">{description}</p>}
          </div>
          <Badge variant="secondary" className="ml-auto">
            Administrateur
          </Badge>
        </div>

        <div className="grid lg:grid-cols-4 gap-8">
          {/* Admin Navigation */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Navigation Admin</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {adminNavItems.map((item) => (
                  <Button key={item.href} variant="ghost" className="w-full justify-start bg-transparent" asChild>
                    <Link href={item.href}>
                      <item.icon className="h-4 w-4 mr-2" />
                      {item.label}
                    </Link>
                  </Button>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">{children}</div>
        </div>
      </div>
    </div>
  )
}
