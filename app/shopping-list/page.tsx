"use client"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { ShoppingCart, Calendar, Trash2, Check } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { getRecipe } from "@/lib/recipes"
import { generateShoppingList, getWeekDates } from "@/lib/meal-planner"
import type { ShoppingListItem } from "@/lib/meal-planner"
import Link from "next/link"

export default function ShoppingListPage() {
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [checkedItems, setCheckedItems] = useState<Set<string>>(new Set())

  const { user, userProfile } = useAuth()

  useEffect(() => {
    if (userProfile) {
      generateList()
    } else {
      setLoading(false)
    }
  }, [userProfile])

  const generateList = async () => {
    if (!userProfile?.mealPlan) {
      setLoading(false)
      return
    }

    try {
      // Get current week dates
      const today = new Date()
      const dayOfWeek = today.getDay()
      const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek
      const monday = new Date(today)
      monday.setDate(today.getDate() + mondayOffset)
      const weekDates = getWeekDates(monday)

      // Filter meal plan for current week
      const currentWeekMealPlan: { [date: string]: { [meal: string]: string } } = {}
      weekDates.forEach((date) => {
        if (userProfile.mealPlan[date]) {
          currentWeekMealPlan[date] = userProfile.mealPlan[date]
        }
      })

      // Get all unique recipe IDs
      const recipeIds = new Set<string>()
      Object.values(currentWeekMealPlan).forEach((dayMeals) => {
        Object.values(dayMeals).forEach((recipeId) => {
          if (recipeId) recipeIds.add(recipeId)
        })
      })

      // Fetch recipe details
      const recipes: { [id: string]: { title: string; ingredients: string[] } } = {}
      await Promise.all(
        Array.from(recipeIds).map(async (recipeId) => {
          const recipe = await getRecipe(recipeId)
          if (recipe) {
            recipes[recipeId] = {
              title: recipe.title,
              ingredients: recipe.ingredients,
            }
          }
        }),
      )

      // Generate shopping list
      const list = generateShoppingList(currentWeekMealPlan, recipes)
      setShoppingList(list)
    } catch (error) {
      console.error("Error generating shopping list:", error)
    } finally {
      setLoading(false)
    }
  }

  const toggleItem = (itemId: string) => {
    setCheckedItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const clearCheckedItems = () => {
    setCheckedItems(new Set())
  }

  const clearAllItems = () => {
    setShoppingList([])
    setCheckedItems(new Set())
  }

  // Group items by recipe
  const groupedItems = shoppingList.reduce(
    (acc, item) => {
      if (!acc[item.recipeId]) {
        acc[item.recipeId] = {
          recipeName: item.recipeName,
          items: [],
        }
      }
      acc[item.recipeId].items.push(item)
      return acc
    },
    {} as { [recipeId: string]: { recipeName: string; items: ShoppingListItem[] } },
  )

  const checkedCount = checkedItems.size
  const totalCount = shoppingList.length

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Connectez-vous pour voir votre liste de courses</h1>
            <p className="text-muted-foreground mb-6">
              Créez un compte et planifiez vos repas pour générer automatiquement votre liste de courses.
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
          <div className="text-center">Génération de votre liste de courses...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4 flex items-center gap-3">
              <ShoppingCart className="h-8 w-8 text-primary" />
              Liste de Courses
            </h1>
            <p className="text-muted-foreground text-lg">
              Générée automatiquement à partir de votre planificateur de repas de cette semaine
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <Button asChild>
              <Link href="/meal-planner">
                <Calendar className="h-4 w-4 mr-2" />
                Modifier le planning
              </Link>
            </Button>
            {totalCount > 0 && (
              <>
                <Button variant="outline" onClick={clearCheckedItems} disabled={checkedCount === 0}>
                  <Check className="h-4 w-4 mr-2" />
                  Décocher tout ({checkedCount})
                </Button>
                <Button variant="outline" onClick={clearAllItems}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Vider la liste
                </Button>
              </>
            )}
          </div>

          {/* Progress */}
          {totalCount > 0 && (
            <Card className="mb-8">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Progression</span>
                  <span className="text-sm text-muted-foreground">
                    {checkedCount} / {totalCount} articles
                  </span>
                </div>
                <div className="w-full bg-muted rounded-full h-2">
                  <div
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${totalCount > 0 ? (checkedCount / totalCount) * 100 : 0}%` }}
                  />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Shopping List */}
          {Object.keys(groupedItems).length > 0 ? (
            <div className="space-y-6">
              {Object.entries(groupedItems).map(([recipeId, { recipeName, items }]) => (
                <Card key={recipeId}>
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Badge variant="outline">{recipeName}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {items.map((item) => (
                        <div key={item.id} className="flex items-center space-x-3">
                          <Checkbox
                            id={item.id}
                            checked={checkedItems.has(item.id)}
                            onCheckedChange={() => toggleItem(item.id)}
                          />
                          <label
                            htmlFor={item.id}
                            className={`flex-1 text-sm cursor-pointer ${
                              checkedItems.has(item.id) ? "line-through text-muted-foreground" : ""
                            }`}
                          >
                            {item.ingredient}
                          </label>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="text-center py-12">
                <ShoppingCart className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                <h2 className="text-2xl font-bold mb-4">Aucun article dans votre liste</h2>
                <p className="text-muted-foreground text-lg mb-8 max-w-md mx-auto">
                  Ajoutez des recettes à votre planificateur de repas pour générer automatiquement votre liste de
                  courses.
                </p>
                <Button asChild>
                  <Link href="/meal-planner">Planifier mes repas</Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
