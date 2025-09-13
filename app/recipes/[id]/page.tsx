"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useParams } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { RecipeRating } from "@/components/recipe-rating"
import { useToast } from "@/hooks/use-toast"
import { Clock, Star, ChefHat, Heart, MessageCircle, Send } from "lucide-react"
import { getRecipe, getRecipeComments, addComment } from "@/lib/recipes"
import { useAuth } from "@/lib/auth-context"
import type { Recipe, Comment } from "@/lib/types"

export default function RecipeDetailPage() {
  const params = useParams()
  const recipeId = params.id as string
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [comments, setComments] = useState<Comment[]>([])
  const [newComment, setNewComment] = useState("")
  const [loading, setLoading] = useState(true)
  const [submittingComment, setSubmittingComment] = useState(false)
  const { user, userProfile, toggleFavoriteRecipe } = useAuth()
  const { toast } = useToast()

  const isFavorite = userProfile?.favorites.includes(recipeId) || false

  useEffect(() => {
    loadRecipe()
    loadComments()
  }, [recipeId])

  const loadRecipe = async () => {
    try {
      const recipeData = await getRecipe(recipeId)
      setRecipe(recipeData)
    } catch (error) {
      console.error("Error loading recipe:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger la recette.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const loadComments = async () => {
    try {
      const commentsData = await getRecipeComments(recipeId)
      setComments(commentsData)
    } catch (error) {
      console.error("Error loading comments:", error)
    }
  }

  const handleToggleFavorite = async () => {
    try {
      await toggleFavoriteRecipe(recipeId)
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

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user || !userProfile || !newComment.trim()) return

    setSubmittingComment(true)
    try {
      await addComment({
        recipeId,
        userId: user.uid,
        userName: userProfile.displayName,
        content: newComment.trim(),
      })

      setNewComment("")
      loadComments()
      toast({
        title: "Commentaire ajouté",
        description: "Votre commentaire a été publié avec succès.",
      })
    } catch (error) {
      console.error("Error adding comment:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter le commentaire.",
        variant: "destructive",
      })
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleRatingUpdate = () => {
    // Reload recipe to get updated rating
    loadRecipe()
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">Chargement de la recette...</div>
        </div>
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Recette non trouvée</h1>
            <p className="text-muted-foreground">Cette recette n'existe pas ou a été supprimée.</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Recipe Header */}
          <div className="mb-8">
            <div className="aspect-video relative overflow-hidden rounded-lg mb-6">
              <img
                src={recipe.imageUrl || "/placeholder.svg?height=400&width=800&query=French recipe"}
                alt={recipe.title}
                className="w-full h-full object-cover"
              />
              <Badge className="absolute top-4 left-4 bg-primary text-lg px-3 py-1">{recipe.category}</Badge>
            </div>

            <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
              <div className="flex-1">
                <h1 className="text-3xl lg:text-4xl font-bold mb-4 text-balance">{recipe.title}</h1>
                <p className="text-lg text-muted-foreground text-pretty mb-6">{recipe.description}</p>

                <div className="flex flex-wrap items-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    <span className="font-medium">Temps de cuisson:</span>
                    <span>{recipe.cookingTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <ChefHat className="h-5 w-5 text-primary" />
                    <span className="font-medium">Difficulté:</span>
                    <span>{recipe.difficulty}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="font-medium">Note:</span>
                    <span>
                      {recipe.averageRating.toFixed(1)} ({recipe.totalRatings} avis)
                    </span>
                  </div>
                </div>
              </div>

              {userProfile && (
                <div className="flex gap-2">
                  <Button variant="outline" size="lg" onClick={handleToggleFavorite}>
                    <Heart className={`h-5 w-5 mr-2 ${isFavorite ? "fill-red-500 text-red-500" : ""}`} />
                    {isFavorite ? "Retirer des favoris" : "Ajouter aux favoris"}
                  </Button>
                </div>
              )}
            </div>
          </div>

          <div className="grid lg:grid-cols-4 gap-8">
            {/* Left Column - Ingredients & Rating */}
            <div className="lg:col-span-1 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Ingrédients</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ingredient, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                        <span className="text-sm">{ingredient}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              <RecipeRating
                recipeId={recipe.id}
                averageRating={recipe.averageRating}
                totalRatings={recipe.totalRatings}
                onRatingUpdate={handleRatingUpdate}
              />
            </div>

            {/* Right Column - Instructions */}
            <div className="lg:col-span-3">
              <Card>
                <CardHeader>
                  <CardTitle>Instructions</CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-4">
                    {recipe.steps.map((step, index) => (
                      <li key={index} className="flex gap-4">
                        <span className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                          {index + 1}
                        </span>
                        <p className="text-sm leading-relaxed pt-1">{step}</p>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Comments Section */}
          <div className="mt-12">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Commentaires ({comments.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                {/* Add Comment Form */}
                {user ? (
                  <form onSubmit={handleSubmitComment} className="mb-8">
                    <div className="flex gap-4">
                      <Avatar>
                        <AvatarFallback>{userProfile?.displayName?.charAt(0).toUpperCase() || "U"}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1">
                        <Textarea
                          placeholder="Partagez votre expérience avec cette recette..."
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="mb-2"
                        />
                        <Button type="submit" disabled={!newComment.trim() || submittingComment}>
                          <Send className="h-4 w-4 mr-2" />
                          {submittingComment ? "Publication..." : "Publier"}
                        </Button>
                      </div>
                    </div>
                  </form>
                ) : (
                  <div className="text-center py-6 mb-8">
                    <p className="text-muted-foreground mb-4">Connectez-vous pour laisser un commentaire</p>
                    <Button asChild>
                      <a href="/login">Se connecter</a>
                    </Button>
                  </div>
                )}

                <Separator className="mb-6" />

                {/* Comments List */}
                <div className="space-y-6">
                  {comments.length > 0 ? (
                    comments.map((comment) => (
                      <div key={comment.id} className="flex gap-4">
                        <Avatar>
                          <AvatarFallback>{comment.userName.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-sm">{comment.userName}</span>
                            <span className="text-xs text-muted-foreground">
                              {comment.createdAt.toLocaleDateString("fr-FR", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                          </div>
                          <p className="text-sm leading-relaxed">{comment.content}</p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      Aucun commentaire pour le moment. Soyez le premier à partager votre avis !
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
