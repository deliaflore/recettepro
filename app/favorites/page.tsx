"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { RecipeCard } from "@/components/recipe-card"
import { Button } from "@/components/ui/button"
import { Heart, ChefHat } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { getRecipe } from "@/lib/recipes"
import type { Recipe } from "@/lib/types"
import Link from "next/link"

export default function FavoritesPage() {
  const [favoriteRecipes, setFavoriteRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const { user, userProfile } = useAuth()

  useEffect(() => {
    if (userProfile) {
      loadFavoriteRecipes()
    } else {
      setLoading(false)
    }
  }, [userProfile])

  const loadFavoriteRecipes = async () => {
    if (!userProfile?.favorites.length) {
      setLoading(false)
      return
    }

    try {
      const recipes = await Promise.all(
        userProfile.favorites.map(async (recipeId) => {
          const recipe = await getRecipe(recipeId)
          return recipe
        }),
      )

      // Filter out null recipes (in case some were deleted)
      setFavoriteRecipes(recipes.filter((recipe): recipe is Recipe => recipe !== null))
    } catch (error) {
      console.error("Error loading favorite recipes:", error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Connectez-vous pour voir vos favoris</h1>
            <p className="text-muted-foreground mb-6">
              Créez un compte pour sauvegarder vos recettes préférées et y accéder facilement.
            </p>
            <div className="flex gap-4 justify-center">
              <Button asChild>
                <Link href="/login">Se connecter</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link href="/signup">S'inscrire</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Chargement de vos favoris...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4 flex items-center gap-3">
            <Heart className="h-8 w-8 text-red-500" />
            Mes Favoris
          </h1>
          <p className="text-muted-foreground text-lg">Retrouvez toutes vos recettes préférées en un seul endroit</p>
        </div>

        {favoriteRecipes.length > 0 ? (
          <>
            <div className="mb-6">
              <p className="text-muted-foreground">
                {favoriteRecipes.length} recette{favoriteRecipes.length !== 1 ? "s" : ""} favorite
                {favoriteRecipes.length !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {favoriteRecipes.map((recipe) => (
                <RecipeCard key={recipe.id} recipe={recipe} showFavoriteButton={true} />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <ChefHat className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-4">Aucune recette favorite</h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
              Explorez notre collection de recettes et ajoutez vos préférées à cette liste en cliquant sur le cœur.
            </p>
            <Button asChild>
              <Link href="/recipes">Explorer les Recettes</Link>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
