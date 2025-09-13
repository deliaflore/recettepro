"use client"

import { useState, useEffect } from "react"
import { AdminLayout } from "@/components/admin-layout"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useToast } from "@/hooks/use-toast"
import { Search, MoreHorizontal, Trash2, Eye } from "lucide-react"
import { getAllComments, deleteComment } from "@/lib/admin"
import type { Comment } from "@/lib/types"
import Link from "next/link"

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<Comment[]>([])
  const [filteredComments, setFilteredComments] = useState<Comment[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState("")
  const { toast } = useToast()

  useEffect(() => {
    loadComments()
  }, [])

  useEffect(() => {
    filterComments()
  }, [comments, searchTerm])

  const loadComments = async () => {
    try {
      const { comments: commentsData } = await getAllComments(50) // Load more for admin
      setComments(commentsData)
    } catch (error) {
      console.error("Error loading comments:", error)
      toast({
        title: "Erreur",
        description: "Impossible de charger les commentaires.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const filterComments = () => {
    if (!searchTerm) {
      setFilteredComments(comments)
      return
    }

    const filtered = comments.filter(
      (comment) =>
        comment.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        comment.userName.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    setFilteredComments(filtered)
  }

  const handleDeleteComment = async (commentId: string, userName: string) => {
    if (!confirm(`Êtes-vous sûr de vouloir supprimer le commentaire de ${userName} ?`)) {
      return
    }

    try {
      await deleteComment(commentId)
      setComments((prev) => prev.filter((comment) => comment.id !== commentId))
      toast({
        title: "Commentaire supprimé",
        description: "Le commentaire a été supprimé avec succès.",
      })
    } catch (error) {
      console.error("Error deleting comment:", error)
      toast({
        title: "Erreur",
        description: "Impossible de supprimer le commentaire.",
        variant: "destructive",
      })
    }
  }

  return (
    <AdminLayout title="Modération des Commentaires" description="Surveiller et modérer les discussions">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Rechercher des commentaires..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </div>

        {/* Comments Table */}
        <Card>
          <CardHeader>
            <CardTitle>Commentaires ({filteredComments.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Chargement des commentaires...</p>
              </div>
            ) : filteredComments.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Commentaire</TableHead>
                      <TableHead>Recette</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredComments.map((comment) => (
                      <TableRow key={comment.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar>
                              <AvatarFallback>{comment.userName.charAt(0).toUpperCase()}</AvatarFallback>
                            </Avatar>
                            <span className="font-medium">{comment.userName}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <p className="max-w-md truncate">{comment.content}</p>
                        </TableCell>
                        <TableCell>
                          <Link href={`/recipes/${comment.recipeId}`} className="text-primary hover:underline text-sm">
                            Voir la recette
                          </Link>
                        </TableCell>
                        <TableCell>
                          {comment.createdAt.toLocaleDateString("fr-FR", {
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
                                <Link href={`/recipes/${comment.recipeId}`}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Voir la recette
                                </Link>
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDeleteComment(comment.id, comment.userName)}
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
                <p className="text-muted-foreground">Aucun commentaire trouvé.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  )
}
