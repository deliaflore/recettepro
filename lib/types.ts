export interface Recipe {
  id: string
  title: string
  description: string
  ingredients: string[]
  steps: string[]
  cookingTime: string
  difficulty: "Facile" | "Intermédiaire" | "Difficile"
  category: "Entrée" | "Plat principal" | "Dessert" | "Soupe" | "Accompagnement"
  imageUrl: string
  createdBy: string
  createdAt: Date
  updatedAt: Date
  ratings: Rating[]
  averageRating: number
  totalRatings: number
}

export interface Rating {
  userId: string
  rating: number
  createdAt: Date
}

export interface Comment {
  id: string
  recipeId: string
  userId: string
  userName: string
  content: string
  createdAt: Date
}
