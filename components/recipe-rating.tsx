"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { RatingStars } from "./rating-stars"
import { useAuth } from "@/lib/auth-context"
import { useToast } from "@/hooks/use-toast"
import { addRating, getUserRating } from "@/lib/recipes"
import { Star, Users } from "lucide-react"

interface RecipeRatingProps {
  recipeId: string
  averageRating: number
  totalRatings: number
  onRatingUpdate?: () => void
}

export function RecipeRating({ recipeId, averageRating, totalRatings, onRatingUpdate }: RecipeRatingProps) {
  const [userRating, setUserRating] = useState<number>(0)
  const [submitting, setSubmitting] = useState(false)
  const { user } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    if (user) {
      loadUserRating()
    }
  }, [user, recipeId])

  const loadUserRating = async () => {
    if (!user) return

    try {
      const rating = await getUserRating(recipeId, user.uid)
      setUserRating(rating || 0)
    } catch (error) {
      console.error("Error loading user rating:", error)
    }
  }

  const handleRatingSubmit = async (rating: number) => {
    if (!user) {
      toast({
        title: "Connexion requise",
        description: "Vous devez être connecté pour noter une recette.",
        variant: "destructive",
      })
      return
    }

    setSubmitting(true)
    try {
      await addRating(recipeId, user.uid, rating)
      setUserRating(rating)
      onRatingUpdate?.()

      toast({
        title: "Note enregistrée",
        description: `Vous avez donné ${rating} étoile${rating > 1 ? "s" : ""} à cette recette.`,
      })
    } catch (error) {
      console.error("Error submitting rating:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'enregistrer votre note.",
        variant: "destructive",
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-400" />
          Évaluation
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Average Rating Display */}
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <RatingStars rating={averageRating} readonly size="lg" />
            <span className="text-2xl font-bold">{averageRating.toFixed(1)}</span>
          </div>
          <div className="flex items-center justify-center gap-1 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            {totalRatings} avis
          </div>
        </div>

        {/* User Rating */}
        {user ? (
          <div className="space-y-3">
            <div className="text-center">
              <p className="text-sm font-medium mb-2">{userRating > 0 ? "Votre note :" : "Notez cette recette :"}</p>
              <RatingStars rating={userRating} onRatingChange={handleRatingSubmit} size="lg" readonly={submitting} />
              {userRating > 0 && (
                <p className="text-xs text-muted-foreground mt-2">Cliquez sur les étoiles pour modifier votre note</p>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p className="text-sm text-muted-foreground mb-3">Connectez-vous pour noter cette recette</p>
            <Button variant="outline" size="sm" asChild>
              <a href="/login">Se connecter</a>
            </Button>
          </div>
        )}

        {/* Rating Breakdown */}
        {totalRatings > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Répartition des notes</h4>
            {[5, 4, 3, 2, 1].map((stars) => {
              // This is a simplified version - in a real app, you'd fetch actual rating distribution
              const percentage = Math.random() * 100 // Placeholder
              return (
                <div key={stars} className="flex items-center gap-2 text-xs">
                  <span className="w-8">{stars}★</span>
                  <div className="flex-1 bg-muted rounded-full h-2">
                    <div className="bg-yellow-400 h-2 rounded-full" style={{ width: `${percentage}%` }} />
                  </div>
                  <span className="w-8 text-muted-foreground">{Math.round(percentage)}%</span>
                </div>
              )
            })}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
