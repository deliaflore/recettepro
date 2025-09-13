import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  runTransaction,
} from "firebase/firestore"
import { db } from "./firebase"
import type { Recipe, Comment, Rating } from "./types"

// Get all recipes
export async function getRecipes(): Promise<Recipe[]> {
  const recipesRef = collection(db, "recipes")
  const q = query(recipesRef, orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Recipe[]
}

// Get recipe by ID
export async function getRecipe(id: string): Promise<Recipe | null> {
  const docRef = doc(db, "recipes", id)
  const docSnap = await getDoc(docRef)

  if (docSnap.exists()) {
    const data = docSnap.data()
    return {
      id: docSnap.id,
      ...data,
      createdAt: data.createdAt?.toDate(),
      updatedAt: data.updatedAt?.toDate(),
    } as Recipe
  }

  return null
}

// Get featured recipes
export async function getFeaturedRecipes(): Promise<Recipe[]> {
  const recipesRef = collection(db, "recipes")
  const q = query(recipesRef, orderBy("averageRating", "desc"), limit(6))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Recipe[]
}

// Get recipes by category
export async function getRecipesByCategory(category: string): Promise<Recipe[]> {
  const recipesRef = collection(db, "recipes")
  const q = query(recipesRef, where("category", "==", category), orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Recipe[]
}

// Create recipe
export async function createRecipe(
  recipe: Omit<Recipe, "id" | "createdAt" | "updatedAt" | "ratings" | "averageRating" | "totalRatings">,
): Promise<string> {
  const recipesRef = collection(db, "recipes")
  const now = new Date()

  const docRef = await addDoc(recipesRef, {
    ...recipe,
    createdAt: now,
    updatedAt: now,
    ratings: [],
    averageRating: 0,
    totalRatings: 0,
  })

  return docRef.id
}

// Update recipe
export async function updateRecipe(id: string, updates: Partial<Recipe>): Promise<void> {
  const docRef = doc(db, "recipes", id)
  await updateDoc(docRef, {
    ...updates,
    updatedAt: new Date(),
  })
}

// Delete recipe
export async function deleteRecipe(id: string): Promise<void> {
  const docRef = doc(db, "recipes", id)
  await deleteDoc(docRef)
}

// Get comments for recipe
export async function getRecipeComments(recipeId: string): Promise<Comment[]> {
  const commentsRef = collection(db, "comments")
  const q = query(commentsRef, where("recipeId", "==", recipeId), orderBy("createdAt", "desc"))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
  })) as Comment[]
}

// Add comment
export async function addComment(comment: Omit<Comment, "id" | "createdAt">): Promise<string> {
  const commentsRef = collection(db, "comments")
  const docRef = await addDoc(commentsRef, {
    ...comment,
    createdAt: new Date(),
  })

  return docRef.id
}

// Add rating to recipe
export async function addRating(recipeId: string, userId: string, rating: number): Promise<void> {
  await runTransaction(db, async (transaction) => {
    const recipeRef = doc(db, "recipes", recipeId)
    const ratingsRef = collection(db, "ratings")

    // Check if user already rated this recipe
    const existingRatingQuery = query(ratingsRef, where("recipeId", "==", recipeId), where("userId", "==", userId))
    const existingRatingSnapshot = await getDocs(existingRatingQuery)

    const recipeDoc = await transaction.get(recipeRef)
    if (!recipeDoc.exists()) {
      throw new Error("Recipe not found")
    }

    const recipeData = recipeDoc.data()
    let currentRatings = recipeData.ratings || []
    let totalRatings = recipeData.totalRatings || 0
    let averageRating = recipeData.averageRating || 0

    if (!existingRatingSnapshot.empty) {
      // Update existing rating
      const existingRatingDoc = existingRatingSnapshot.docs[0]
      const oldRating = existingRatingDoc.data().rating

      // Update the rating document
      transaction.update(existingRatingDoc.ref, {
        rating,
        createdAt: new Date(),
      })

      // Update ratings array in recipe
      currentRatings = currentRatings.map((r: Rating) => (r.userId === userId ? { ...r, rating } : r))
    } else {
      // Add new rating
      const newRatingRef = doc(ratingsRef)
      transaction.set(newRatingRef, {
        recipeId,
        userId,
        rating,
        createdAt: new Date(),
      })

      // Add to ratings array in recipe
      currentRatings.push({
        userId,
        rating,
        createdAt: new Date(),
      })
      totalRatings += 1
    }

    // Recalculate average rating
    const sum = currentRatings.reduce((acc: number, r: Rating) => acc + r.rating, 0)
    averageRating = currentRatings.length > 0 ? sum / currentRatings.length : 0

    // Update recipe document
    transaction.update(recipeRef, {
      ratings: currentRatings,
      totalRatings: currentRatings.length,
      averageRating,
    })
  })
}

// Get user's rating for a recipe
export async function getUserRating(recipeId: string, userId: string): Promise<number | null> {
  const ratingsRef = collection(db, "ratings")
  const q = query(ratingsRef, where("recipeId", "==", recipeId), where("userId", "==", userId))
  const snapshot = await getDocs(q)

  if (!snapshot.empty) {
    return snapshot.docs[0].data().rating
  }

  return null
}

// Get top rated recipes
export async function getTopRatedRecipes(limitCount = 6): Promise<Recipe[]> {
  const recipesRef = collection(db, "recipes")
  const q = query(recipesRef, where("totalRatings", ">=", 1), orderBy("averageRating", "desc"), limit(limitCount))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Recipe[]
}

// Get recent recipes
export async function getRecentRecipes(limitCount = 6): Promise<Recipe[]> {
  const recipesRef = collection(db, "recipes")
  const q = query(recipesRef, orderBy("createdAt", "desc"), limit(limitCount))
  const snapshot = await getDocs(q)

  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
    createdAt: doc.data().createdAt?.toDate(),
    updatedAt: doc.data().updatedAt?.toDate(),
  })) as Recipe[]
}
