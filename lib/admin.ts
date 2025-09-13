import {
  collection,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  startAfter,
  getCountFromServer,
} from "firebase/firestore"
import { db } from "./firebase"
import type { Recipe, Comment } from "./types"

export interface AdminStats {
  totalRecipes: number
  totalUsers: number
  totalComments: number
  totalRatings: number
}

export interface UserProfile {
  uid: string
  email: string
  displayName: string
  role: "user" | "admin"
  favorites: string[]
  mealPlan: Record<string, string[]>
  bio?: string
  location?: string
  createdAt: Date
}

// Get admin dashboard stats
export async function getAdminStats(): Promise<AdminStats> {
  try {
    const [recipesCount, usersCount, commentsCount] = await Promise.all([
      getCountFromServer(collection(db, "recipes")),
      getCountFromServer(collection(db, "users")),
      getCountFromServer(collection(db, "comments")),
    ])

    // Calculate total ratings from all recipes
    const recipesSnapshot = await getDocs(collection(db, "recipes"))
    const totalRatings = recipesSnapshot.docs.reduce((sum, doc) => {
      const data = doc.data()
      return sum + (data.totalRatings || 0)
    }, 0)

    return {
      totalRecipes: recipesCount.data().count,
      totalUsers: usersCount.data().count,
      totalComments: commentsCount.data().count,
      totalRatings,
    }
  } catch (error) {
    console.error("Error getting admin stats:", error)
    throw error
  }
}

// Get all users with pagination
export async function getUsers(pageSize = 20, lastDoc?: any): Promise<{ users: UserProfile[]; hasMore: boolean }> {
  try {
    let q = query(collection(db, "users"), orderBy("createdAt", "desc"), limit(pageSize + 1))

    if (lastDoc) {
      q = query(collection(db, "users"), orderBy("createdAt", "desc"), startAfter(lastDoc), limit(pageSize + 1))
    }

    const snapshot = await getDocs(q)
    const users = snapshot.docs.slice(0, pageSize).map((doc) => ({
      uid: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as UserProfile[]

    const hasMore = snapshot.docs.length > pageSize

    return { users, hasMore }
  } catch (error) {
    console.error("Error getting users:", error)
    throw error
  }
}

// Update user role
export async function updateUserRole(userId: string, role: "user" | "admin"): Promise<void> {
  try {
    const userRef = doc(db, "users", userId)
    await updateDoc(userRef, { role })
  } catch (error) {
    console.error("Error updating user role:", error)
    throw error
  }
}

// Get all comments with pagination
export async function getAllComments(pageSize = 20, lastDoc?: any): Promise<{ comments: Comment[]; hasMore: boolean }> {
  try {
    let q = query(collection(db, "comments"), orderBy("createdAt", "desc"), limit(pageSize + 1))

    if (lastDoc) {
      q = query(collection(db, "comments"), orderBy("createdAt", "desc"), startAfter(lastDoc), limit(pageSize + 1))
    }

    const snapshot = await getDocs(q)
    const comments = snapshot.docs.slice(0, pageSize).map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
    })) as Comment[]

    const hasMore = snapshot.docs.length > pageSize

    return { comments, hasMore }
  } catch (error) {
    console.error("Error getting comments:", error)
    throw error
  }
}

// Delete comment
export async function deleteComment(commentId: string): Promise<void> {
  try {
    const commentRef = doc(db, "comments", commentId)
    await deleteDoc(commentRef)
  } catch (error) {
    console.error("Error deleting comment:", error)
    throw error
  }
}

// Delete recipe
export async function deleteRecipe(recipeId: string): Promise<void> {
  try {
    const recipeRef = doc(db, "recipes", recipeId)
    await deleteDoc(recipeRef)
  } catch (error) {
    console.error("Error deleting recipe:", error)
    throw error
  }
}

// Get recipes with pagination for admin
export async function getRecipesForAdmin(
  pageSize = 20,
  lastDoc?: any,
): Promise<{ recipes: Recipe[]; hasMore: boolean }> {
  try {
    let q = query(collection(db, "recipes"), orderBy("createdAt", "desc"), limit(pageSize + 1))

    if (lastDoc) {
      q = query(collection(db, "recipes"), orderBy("createdAt", "desc"), startAfter(lastDoc), limit(pageSize + 1))
    }

    const snapshot = await getDocs(q)
    const recipes = snapshot.docs.slice(0, pageSize).map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Recipe[]

    const hasMore = snapshot.docs.length > pageSize

    return { recipes, hasMore }
  } catch (error) {
    console.error("Error getting recipes for admin:", error)
    throw error
  }
}
