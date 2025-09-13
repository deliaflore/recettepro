"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Plus, X, Coffee, Sun, Moon } from "lucide-react"
import { RecipeCard } from "./recipe-card"
import type { Recipe } from "@/lib/types"

interface MealPlannerCardProps {
  date: string
  dateDisplay: string
  meals: {
    breakfast?: Recipe | null
    lunch?: Recipe | null
    dinner?: Recipe | null
  }
  availableRecipes: Recipe[]
  onAddRecipe: (date: string, mealType: "breakfast" | "lunch" | "dinner", recipeId: string) => void
  onRemoveRecipe: (date: string, mealType: "breakfast" | "lunch" | "dinner") => void
}

const mealTypes = [
  { key: "breakfast" as const, label: "Petit-déjeuner", icon: Coffee },
  { key: "lunch" as const, label: "Déjeuner", icon: Sun },
  { key: "dinner" as const, label: "Dîner", icon: Moon },
]

export function MealPlannerCard({
  date,
  dateDisplay,
  meals,
  availableRecipes,
  onAddRecipe,
  onRemoveRecipe,
}: MealPlannerCardProps) {
  const [selectedMealType, setSelectedMealType] = useState<"breakfast" | "lunch" | "dinner" | null>(null)

  const handleAddRecipe = (recipeId: string) => {
    if (selectedMealType) {
      onAddRecipe(date, selectedMealType, recipeId)
      setSelectedMealType(null)
    }
  }

  return (
    <Card className="h-full">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg text-center">{dateDisplay}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {mealTypes.map(({ key, label, icon: Icon }) => (
          <div key={key} className="space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Icon className="h-4 w-4 text-muted-foreground" />
                <span className="text-sm font-medium">{label}</span>
              </div>
              {meals[key] && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onRemoveRecipe(date, key)}
                  className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                >
                  <X className="h-3 w-3" />
                </Button>
              )}
            </div>

            {meals[key] ? (
              <div className="bg-muted/50 rounded-lg p-3">
                <h4 className="font-medium text-sm mb-1">{meals[key]!.title}</h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-xs">
                    {meals[key]!.category}
                  </Badge>
                  <span>{meals[key]!.cookingTime}</span>
                </div>
              </div>
            ) : (
              <Dialog>
                <DialogTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full h-16 border-dashed bg-transparent"
                    onClick={() => setSelectedMealType(key)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Ajouter une recette
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-4xl max-h-[80vh]">
                  <DialogHeader>
                    <DialogTitle>Choisir une recette pour {label.toLowerCase()}</DialogTitle>
                    <DialogDescription>
                      Sélectionnez une recette à ajouter à votre planning du {dateDisplay}
                    </DialogDescription>
                  </DialogHeader>
                  <ScrollArea className="h-[60vh]">
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 p-1">
                      {availableRecipes.map((recipe) => (
                        <div key={recipe.id} className="cursor-pointer" onClick={() => handleAddRecipe(recipe.id)}>
                          <RecipeCard recipe={recipe} />
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </DialogContent>
              </Dialog>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  )
}
