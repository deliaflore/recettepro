"use client"

import type React from "react"

import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { RatingStars } from "./rating-stars"
import { Clock, ChefHat, Heart } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import type { Recipe } from "@/lib/types"

interface RecipeCardProps {
  recipe: Recipe
  showFavoriteButton?: boolean
}

export function RecipeCard({ recipe, showFavoriteButton = false }: RecipeCardProps) {
  const { userProfile, toggleFavoriteRecipe } = useAuth()
  const { toast } = useToast()

  const isFavorite = userProfile?.favorites.includes(recipe.id) || false

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      await toggleFavoriteRecipe(recipe.id)
      toast({
        title: isFavorite ? "Retiré des favoris" : "Ajouté aux favoris",
        description: isFavorite ? "La recette a été retirée de vos favoris" : "La recette a été ajoutée à vos favoris",
      })
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Impossible de modifier les favoris",
        variant: "destructive",
      })
    }
  }

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="aspect-video relative overflow-hidden">
        <img
          src={recipe.imageUrl || "/placeholder.svg?height=200&width=300&query=French recipe"}
          alt={recipe.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        <Badge className="absolute top-3 left-3 bg-primary">{recipe.category}</Badge>
        {showFavoriteButton && userProfile && (
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-3 right-3 bg-white/80 hover:bg-white"
            onClick={handleToggleFavorite}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
          </Button>
        )}
      </div>
      <CardContent className="p-6">
        <h3 className="font-bold text-xl mb-2 text-balance">{recipe.title}</h3>
        <p className="text-muted-foreground mb-4 text-pretty line-clamp-2">{recipe.description}</p>

        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {recipe.cookingTime}
          </div>
          <div className="flex items-center gap-1">
            <ChefHat className="h-4 w-4" />
            {recipe.difficulty}
          </div>
          <div className="flex items-center gap-1">
            <RatingStars rating={recipe.averageRating} readonly size="sm" />
            <span className="text-xs">({recipe.totalRatings})</span>
          </div>
        </div>

        <Button className="w-full" asChild>
          <Link href={`/recipes/${recipe.id}`}>Voir la Recette</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
