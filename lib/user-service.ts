import { doc, updateDoc, arrayUnion, arrayRemove, getDoc } from "firebase/firestore"
import { db } from "./firebase"

// Toggle favorite recipe
export async function toggleFavorite(userId: string, recipeId: string): Promise<boolean> {
  const userRef = doc(db, "users", userId)
  const userDoc = await getDoc(userRef)

  if (!userDoc.exists()) {
    throw new Error("User not found")
  }

  const userData = userDoc.data()
  const favorites = userData.favorites || []
  const isFavorite = favorites.includes(recipeId)

  if (isFavorite) {
    // Remove from favorites
    await updateDoc(userRef, {
      favorites: arrayRemove(recipeId),
    })
    return false
  } else {
    // Add to favorites
    await updateDoc(userRef, {
      favorites: arrayUnion(recipeId),
    })
    return true
  }
}

// Update user profile
export async function updateUserProfile(
  userId: string,
  updates: {
    displayName?: string
    bio?: string
    location?: string
  },
): Promise<void> {
  const userRef = doc(db, "users", userId)
  await updateDoc(userRef, updates)
}

// Get user's favorite recipes
export async function getUserFavoriteRecipes(userId: string): Promise<string[]> {
  const userRef = doc(db, "users", userId)
  const userDoc = await getDoc(userRef)

  if (!userDoc.exists()) {
    return []
  }

  return userDoc.data().favorites || []
}
