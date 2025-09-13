"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { MealPlannerCard } from "@/components/meal-planner-card"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { Calendar, ChevronLeft, ChevronRight, ShoppingCart, User } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { getRecipes, getRecipe } from "@/lib/recipes"
import { addRecipeToMealPlan, removeRecipeFromMealPlan, getWeekDates, formatDateForDisplay } from "@/lib/meal-planner"
import type { Recipe } from "@/lib/types"
import Link from "next/link"

export default function MealPlannerPage() {
  const [currentWeekStart, setCurrentWeekStart] = useState(() => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek // Get Monday
    const monday = new Date(today)
    monday.setDate(today.getDate() + mondayOffset)
    return monday
  })

  const [weekDates, setWeekDates] = useState<string[]>([])
  const [availableRecipes, setAvailableRecipes] = useState<Recipe[]>([])
  const [weekMeals, setWeekMeals] = useState<{
    [date: string]: {
      breakfast?: Recipe | null
      lunch?: Recipe | null
      dinner?: Recipe | null
    }
  }>({})
  const [loading, setLoading] = useState(true)

  const { user, userProfile } = useAuth()
  const { toast } = useToast()

  useEffect(() => {
    const dates = getWeekDates(currentWeekStart)
    setWeekDates(dates)
  }, [currentWeekStart])

  useEffect(() => {
    loadRecipes()
  }, [])

  useEffect(() => {
    if (userProfile && weekDates.length > 0) {
      loadWeekMeals()
    }
  }, [userProfile, weekDates])

  const loadRecipes = async () => {
    try {
      const recipes = await getRecipes()
      setAvailableRecipes(recipes)
    } catch (error) {
      console.error("Error loading recipes:", error)
    }
  }

  const loadWeekMeals = async () => {
    if (!userProfile) return

    setLoading(true)
    try {
      const mealPlan = userProfile.mealPlan || {}
      const weekMealsData: typeof weekMeals = {}

      for (const date of weekDates) {
        const dayMeals = mealPlan[date] || {}
        weekMealsData[date] = {}

        // Load recipe details for each meal
        for (const [mealType, recipeId] of Object.entries(dayMeals)) {
          if (recipeId) {
            const recipe = await getRecipe(recipeId)
            weekMealsData[date][mealType as keyof typeof dayMeals] = recipe
          }
        }
      }

      setWeekMeals(weekMealsData)
    } catch (error) {
      console.error("Error loading week meals:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddRecipe = async (date: string, mealType: "breakfast" | "lunch" | "dinner", recipeId: string) => {
    if (!user) return

    try {
      await addRecipeToMealPlan(user.uid, date, mealType, recipeId)
      const recipe = await getRecipe(recipeId)

      setWeekMeals((prev) => ({
        ...prev,
        [date]: {
          ...prev[date],
          [mealType]: recipe,
        },
      }))

      toast({
        title: "Recette ajoutée",
        description: "La recette a été ajoutée à votre planning.",
      })
    } catch (error) {
      console.error("Error adding recipe to meal plan:", error)
      toast({
        title: "Erreur",
        description: "Impossible d'ajouter la recette au planning.",
        variant: "destructive",
      })
    }
  }

  const handleRemoveRecipe = async (date: string, mealType: "breakfast" | "lunch" | "dinner") => {
    if (!user) return

    try {
      await removeRecipeFromMealPlan(user.uid, date, mealType)

      setWeekMeals((prev) => ({
        ...prev,
        [date]: {
          ...prev[date],
          [mealType]: null,
        },
      }))

      toast({
        title: "Recette supprimée",
        description: "La recette a été supprimée de votre planning.",
      })
    } catch (error) {
      console.error("Error removing recipe from meal plan:", error)
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la recette du planning.",
        variant: "destructive",
      })
    }
  }

  const navigateWeek = (direction: "prev" | "next") => {
    const newDate = new Date(currentWeekStart)
    newDate.setDate(currentWeekStart.getDate() + (direction === "next" ? 7 : -7))
    setCurrentWeekStart(newDate)
  }

  const goToCurrentWeek = () => {
    const today = new Date()
    const dayOfWeek = today.getDay()
    const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
    const monday = new Date(today)
    monday.setDate(today.getDate() + mondayOffset)
    setCurrentWeekStart(monday)
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <Calendar className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Connectez-vous pour planifier vos repas</h1>
            <p className="text-muted-foreground mb-6">
              Créez un compte pour organiser vos repas de la semaine et générer automatiquement votre liste de courses.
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4 flex items-center gap-3">
            <Calendar className="h-8 w-8 text-primary" />
            Planificateur de Repas
          </h1>
          <p className="text-muted-foreground text-lg">
            Organisez vos repas de la semaine et générez automatiquement votre liste de courses
          </p>
        </div>

        {/* Week Navigation */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={() => navigateWeek("prev")}>
                <ChevronLeft className="h-4 w-4 mr-2" />
                Semaine précédente
              </Button>

              <div className="text-center">
                <CardTitle className="text-xl">Semaine du {formatDateForDisplay(weekDates[0] || "")}</CardTitle>
                <Button variant="ghost" onClick={goToCurrentWeek} className="text-sm text-muted-foreground">
                  Aller à cette semaine
                </Button>
              </div>

              <Button variant="outline" onClick={() => navigateWeek("next")}>
                Semaine suivante
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Quick Actions */}
        <div className="flex gap-4 mb-8">
          <Button asChild>
            <Link href="/shopping-list">
              <ShoppingCart className="h-4 w-4 mr-2" />
              Voir la liste de courses
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/recipes">Parcourir les recettes</Link>
          </Button>
        </div>

        {/* Meal Planner Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Chargement de votre planning...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-7 gap-6">
            {weekDates.map((date) => (
              <MealPlannerCard
                key={date}
                date={date}
                dateDisplay={formatDateForDisplay(date)}
                meals={weekMeals[date] || {}}
                availableRecipes={availableRecipes}
                onAddRecipe={handleAddRecipe}
                onRemoveRecipe={handleRemoveRecipe}
              />
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && weekDates.every((date) => !weekMeals[date] || Object.keys(weekMeals[date]).length === 0) && (
          <Card className="mt-8">
            <CardContent className="text-center py-12">
              <User className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
              <h2 className="text-2xl font-bold mb-4">Commencez à planifier vos repas</h2>
              <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                Cliquez sur "Ajouter une recette" dans les cartes ci-dessus pour commencer à organiser vos repas de la
                semaine.
              </p>
              <Button asChild>
                <Link href="/recipes">Explorer les Recettes</Link>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
