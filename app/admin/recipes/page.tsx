"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { useToast } from "@/hooks/use-toast"
import { Search, MoreHorizontal, Edit, Trash2, Eye, Plus } from "lucide-react"
import { getRecipesForAdmin, deleteRecipe } from "@/lib/admin"
import { RatingStars } from "@/components/rating-stars"
import type { Recipe } from "@/lib/types"
import Link from "next/link"

export default function AdminRecipesPage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [filteredRecipes, setFilteredRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadRecipes()
  }, [])

  useEffect(() => {
    filterRecipes()
  }, [recipes, searchTerm])

  const loadRecipes = async () => {
    try {
      const { recipes: recipesData } = await getRecipesForAdmin(50) // Load more for admin
      setRecipes(recipesData)
    } catch (error) {
      console.error("Error loading recipes:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les recettes.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterRecipes = () => {
    if (!searchTerm) {
      setFilteredRecipes(recipes)
      return
    }

    const filtered = recipes.filter(
      (recipe) =>
        recipe.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        recipe.difficulty.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredRecipes(filtered)
  }

  const handleDeleteRecipe = async (recipeId: string, recipeTitle: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer la recette "${recipeTitle}" ?`)) {
      return
    }

    try {
      await deleteRecipe(recipeId)
      setRecipes((prev) => prev.filter((recipe) => recipe.id !== recipeId))
      toast({
        title: "Recette supprimée",
        description: "La recette a été supprimée avec succès.",
      })
    } catch (error) {
      console.error("Error deleting recipe:", error)
      toast({
        title: "Erreur",
        description: "Impossible de supprimer la recette.",
        variant: "destructive",
      })
    }
  }

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Facile":
        return "bg-green-100 text-green-800"
      case "Intermédiaire":
        return "bg-yellow-100 text-yellow-800"
      case "Difficile":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <AdminLayout title="Gestion des Recettes" description="Modérer et organiser toutes les recettes">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher des recettes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button asChild>
            <Link href="/admin/recipes/new">
              <Plus className="h-4 w-4 mr-2" />
              Nouvelle Recette
            </Link>
          </Button>
        </div>

        {/* Recipes Table */}
        <Card>
          <CardHeader>
            <CardTitle>Recettes ({filteredRecipes.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Chargement des recettes...</p>
              </div>
            ) : filteredRecipes.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Recette</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Difficulté</TableHead>
                      <TableHead>Évaluation</TableHead>
                      <TableHead>Créée le</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredRecipes.map((recipe) => (
                      <TableRow key={recipe.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img
                              src={recipe.imageUrl || "/placeholder.svg?height=40&width=40&query=recipe"}
                              alt={recipe.title}
                              className="w-10 h-10 rounded object-cover"
                            />
                            <div>
                              <p className="font-medium">{recipe.title}</p>
                              <p className="text-sm text-muted-foreground">{recipe.cookingTime}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">{recipe.category}</Badge>
                        </TableCell>
                        <TableCell>
                          <Badge className={getDifficultyColor(recipe.difficulty)}>{recipe.difficulty}</Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <RatingStars rating={recipe.averageRating} readonly size="sm" />
                            <span className="text-sm text-muted-foreground">({recipe.totalRatings})</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          {recipe.createdAt.toLocaleDateString("fr-FR", {
                            day: "2-digit",
                            month: "2-digit",
                            year: "numeric",
                          })}
                        </TableCell>
                        <TableCell className="text-right">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem asChild>
                                <Link href={`/recipes/${recipe.id}`}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Voir
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem asChild>
                                <Link href={`/admin/recipes/${recipe.id}/edit`}>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Modifier
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteRecipe(recipe.id, recipe.title)}
                                className="text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Supprimer
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Aucune recette trouvée.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
