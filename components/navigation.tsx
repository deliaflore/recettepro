"use client"

import Link from "next/link"
import { useAuth } from "@/lib/auth-context"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { ChefHat, Heart, Calendar, ShoppingCart, User, LogOut, Settings } from "lucide-react"

export function Navigation() {
  const { user, userProfile, logout } = useAuth()

  return (
    <nav className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl text-primary">
            <ChefHat className="h-6 w-6" />
            RecettePro
          </Link>

          <div className="hidden md:flex items-center gap-6">
            <Link href="/recipes" className="text-foreground hover:text-primary transition-colors">
              Recettes
            </Link>
            {user && (
              <>
                <Link
                  href="/favorites"
                  className="flex items-center gap-1 text-foreground hover:text-primary transition-colors"
                >
                  <Heart className="h-4 w-4" />
                  Favoris
                </Link>
                <Link
                  href="/meal-planner"
                  className="flex items-center gap-1 text-foreground hover:text-primary transition-colors"
                >
                  <Calendar className="h-4 w-4" />
                  Planificateur
                </Link>
                <Link
                  href="/shopping-list"
                  className="flex items-center gap-1 text-foreground hover:text-primary transition-colors"
                >
                  <ShoppingCart className="h-4 w-4" />
                  Liste de courses
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{userProfile?.displayName?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuItem asChild>
                    <Link href="/profile" className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Profil
                    </Link>
                  </DropdownMenuItem>
                  {userProfile?.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="flex items-center gap-2">
                        <Settings className="h-4 w-4" />
                        Administration
                      </Link>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={logout} className="flex items-center gap-2">
                    <LogOut className="h-4 w-4" />
                    Déconnexion
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Button variant="ghost" asChild>
                  <Link href="/login">Connexion</Link>
                </Button>
                <Button asChild>
                  <Link href="/signup">S'inscrire</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
