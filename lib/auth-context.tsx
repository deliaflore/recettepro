"use client"

import type React from "react"

import { createContext, useContext, useEffect, useState } from "react"
import {
  type User,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from "firebase/auth"
import { doc, setDoc, getDoc, onSnapshot } from "firebase/firestore"
import { auth, db } from "./firebase"
import { toggleFavorite } from "./user-service"

interface UserProfile {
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

interface AuthContextType {
  user: User | null
  userProfile: UserProfile | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, displayName: string) => Promise<void>
  logout: () => Promise<void>
  toggleFavoriteRecipe: (recipeId: string) => Promise<void>
  refreshUserProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let unsubscribeProfile: (() => void) | null = null

    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        setUser(user)

        // Clean up previous profile listener
        if (unsubscribeProfile) {
          unsubscribeProfile()
          unsubscribeProfile = null
        }

        if (user) {
          // Set up real-time listener for user profile
          const userDocRef = doc(db, "users", user.uid)
          unsubscribeProfile = onSnapshot(
            userDocRef,
            (doc) => {
              if (doc.exists()) {
                const data = doc.data()
                setUserProfile({
                  ...data,
                  createdAt: data.createdAt?.toDate(),
                } as UserProfile)
              }
            },
            (error) => {
              console.error("Error listening to user profile:", error)
            },
          )
        } else {
          setUserProfile(null)
        }

        setLoading(false)
      } catch (error) {
        console.error("Error in auth state change:", error)
        setLoading(false)
      }
    })

    return () => {
      unsubscribe()
      if (unsubscribeProfile) {
        unsubscribeProfile()
      }
    }
  }, [])

  const signIn = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password)
  }

  const signUp = async (email: string, password: string, displayName: string) => {
    const { user } = await createUserWithEmailAndPassword(auth, email, password)

    // Update user profile
    await updateProfile(user, { displayName })

    // Create user document in Firestore
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      displayName,
      role: "user",
      favorites: [],
      mealPlan: {},
      createdAt: new Date(),
    }

    await setDoc(doc(db, "users", user.uid), userProfile)
  }

  const logout = async () => {
    await signOut(auth)
  }

  const toggleFavoriteRecipe = async (recipeId: string) => {
    if (!user) return

    try {
      await toggleFavorite(user.uid, recipeId)
      // The real-time listener will automatically update the userProfile
    } catch (error) {
      console.error("Error toggling favorite:", error)
      throw error
    }
  }

  const refreshUserProfile = async () => {
    if (!user) return

    const userDoc = await getDoc(doc(db, "users", user.uid))
    if (userDoc.exists()) {
      const data = userDoc.data()
      setUserProfile({
        ...data,
        createdAt: data.createdAt?.toDate(),
      } as UserProfile)
    }
  }

  const value = {
    user,
    userProfile,
    loading,
    signIn,
    signUp,
    logout,
    toggleFavoriteRecipe,
    refreshUserProfile,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
