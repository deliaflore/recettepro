import { doc, updateDoc, getDoc } from "firebase/firestore"
import { db } from "./firebase"

export interface MealPlan {
  [date: string]: {
    breakfast?: string
    lunch?: string
    dinner?: string
  }
}

export interface ShoppingListItem {
  id: string
  ingredient: string
  quantity: string
  recipeId: string
  recipeName: string
  checked: boolean
}

// Update meal plan
export async function updateMealPlan(userId: string, mealPlan: MealPlan): Promise<void> {
  const userRef = doc(db, "users", userId)
  await updateDoc(userRef, {
    mealPlan,
  })
}

// Add recipe to meal plan
export async function addRecipeToMealPlan(
  userId: string,
  date: string,
  mealType: "breakfast" | "lunch" | "dinner",
  recipeId: string,
): Promise<void> {
  const userRef = doc(db, "users", userId)
  const userDoc = await getDoc(userRef)

  if (!userDoc.exists()) {
    throw new Error("User not found")
  }

  const userData = userDoc.data()
  const currentMealPlan = userData.mealPlan || {}

  const updatedMealPlan = {
    ...currentMealPlan,
    [date]: {
      ...currentMealPlan[date],
      [mealType]: recipeId,
    },
  }

  await updateDoc(userRef, {
    mealPlan: updatedMealPlan,
  })
}

// Remove recipe from meal plan
export async function removeRecipeFromMealPlan(
  userId: string,
  date: string,
  mealType: "breakfast" | "lunch" | "dinner",
): Promise<void> {
  const userRef = doc(db, "users", userId)
  const userDoc = await getDoc(userRef)

  if (!userDoc.exists()) {
    throw new Error("User not found")
  }

  const userData = userDoc.data()
  const currentMealPlan = userData.mealPlan || {}

  if (currentMealPlan[date]) {
    const updatedDatePlan = { ...currentMealPlan[date] }
    delete updatedDatePlan[mealType]

    const updatedMealPlan = {
      ...currentMealPlan,
      [date]: updatedDatePlan,
    }

    await updateDoc(userRef, {
      mealPlan: updatedMealPlan,
    })
  }
}

// Generate shopping list from meal plan
export function generateShoppingList(
  mealPlan: MealPlan,
  recipes: { [id: string]: { title: string; ingredients: string[] } },
): ShoppingListItem[] {
  const ingredientMap = new Map<string, ShoppingListItem>()

  Object.entries(mealPlan).forEach(([date, meals]) => {
    Object.entries(meals).forEach(([mealType, recipeId]) => {
      if (recipeId && recipes[recipeId]) {
        const recipe = recipes[recipeId]
        recipe.ingredients.forEach((ingredient, index) => {
          const key = `${recipeId}-${index}`
          if (!ingredientMap.has(key)) {
            ingredientMap.set(key, {
              id: key,
              ingredient,
              quantity: "1", // You could parse quantities from ingredient strings
              recipeId,
              recipeName: recipe.title,
              checked: false,
            })
          }
        })
      }
    })
  })

  return Array.from(ingredientMap.values())
}

// Get week dates
export function getWeekDates(startDate: Date): string[] {
  const dates = []
  for (let i = 0; i < 7; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)
    dates.push(date.toISOString().split("T")[0])
  }
  return dates
}

// Format date for display
export function formatDateForDisplay(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  })
}
