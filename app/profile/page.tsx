"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { User, Heart, MessageCircle, Calendar, MapPin, Mail } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { updateUserProfile } from "@/lib/user-service"
import Link from "next/link"

export default function ProfilePage() {
  const { user, userProfile, refreshUserProfile } = useAuth()
  const { toast } = useToast()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)

  const [formData, setFormData] = useState({
    displayName: "",
    bio: "",
    location: "",
  })

  useEffect(() => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || "",
        bio: userProfile.bio || "",
        location: userProfile.location || "",
      })
    }
  }, [userProfile])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!user) return

    setLoading(true)
    try {
      await updateUserProfile(user.uid, formData)
      await refreshUserProfile()
      setIsEditing(false)
      toast({
        title: "Profil mis à jour",
        description: "Vos informations ont été sauvegardées avec succès.",
      })
    } catch (error) {
      console.error("Error updating profile:", error)
      toast({
        title: "Erreur",
        description: "Impossible de mettre à jour le profil.",
        variant: "destructive",
      })
    } finally {
      setLoading(false)
    }
  }

  const handleCancel = () => {
    if (userProfile) {
      setFormData({
        displayName: userProfile.displayName || "",
        bio: userProfile.bio || "",
        location: userProfile.location || "",
      })
    }
    setIsEditing(false)
  }

  if (!user || !userProfile) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <div className="container mx-auto px-4 py-16">
          <div className="text-center max-w-md mx-auto">
            <User className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
            <h1 className="text-2xl font-bold mb-4">Connectez-vous pour voir votre profil</h1>
            <p className="text-muted-foreground mb-6">
              Créez un compte pour personnaliser votre profil et suivre votre activité culinaire.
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

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-4">Mon Profil</h1>
            <p className="text-muted-foreground text-lg">
              Gérez vos informations personnelles et votre activité sur RecettePro
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Profile Info */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Informations personnelles</CardTitle>
                  <CardDescription>Mettez à jour vos informations de profil visibles par la communauté</CardDescription>
                </CardHeader>
                <CardContent>
                  {isEditing ? (
                    <form onSubmit={handleSubmit} className="space-y-6">
                      <div className="space-y-2">
                        <Label htmlFor="displayName">Nom d'affichage</Label>
                        <Input
                          id="displayName"
                          value={formData.displayName}
                          onChange={(e) => setFormData({ ...formData, displayName: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="bio">Biographie</Label>
                        <Textarea
                          id="bio"
                          value={formData.bio}
                          onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                          placeholder="Parlez-nous de votre passion pour la cuisine..."
                          rows={4}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Localisation</Label>
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder="Paris, France"
                        />
                      </div>

                      <div className="flex gap-4">
                        <Button type="submit" disabled={loading}>
                          {loading ? "Sauvegarde..." : "Sauvegarder"}
                        </Button>
                        <Button type="button" variant="outline" onClick={handleCancel}>
                          Annuler
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="space-y-6">
                      <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                          <AvatarFallback className="text-xl">
                            {userProfile.displayName?.charAt(0).toUpperCase() || "U"}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h2 className="text-2xl font-bold">{userProfile.displayName}</h2>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            {userProfile.email}
                          </div>
                          {userProfile.role === "admin" && (
                            <Badge variant="secondary" className="mt-1">
                              Administrateur
                            </Badge>
                          )}
                        </div>
                      </div>

                      <Separator />

                      <div className="space-y-4">
                        {userProfile.bio && (
                          <div>
                            <h3 className="font-medium mb-2">Biographie</h3>
                            <p className="text-muted-foreground">{userProfile.bio}</p>
                          </div>
                        )}

                        {userProfile.location && (
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin className="h-4 w-4" />
                            {userProfile.location}
                          </div>
                        )}

                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="h-4 w-4" />
                          Membre depuis{" "}
                          {userProfile.createdAt.toLocaleDateString("fr-FR", {
                            year: "numeric",
                            month: "long",
                          })}
                        </div>
                      </div>

                      <Button onClick={() => setIsEditing(true)}>Modifier le profil</Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Activity Stats */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Activité</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Heart className="h-4 w-4 text-red-500" />
                      <span className="text-sm">Recettes favorites</span>
                    </div>
                    <Badge variant="secondary">{userProfile.favorites.length}</Badge>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-blue-500" />
                      <span className="text-sm">Commentaires</span>
                    </div>
                    <Badge variant="secondary">0</Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Liens rapides</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                    <Link href="/favorites">
                      <Heart className="h-4 w-4 mr-2" />
                      Mes Favoris
                    </Link>
                  </Button>
                  <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                    <Link href="/meal-planner">
                      <Calendar className="h-4 w-4 mr-2" />
                      Planificateur de repas
                    </Link>
                  </Button>
                  {userProfile.role === "admin" && (
                    <Button variant="outline" className="w-full justify-start bg-transparent" asChild>
                      <Link href="/admin">
                        <User className="h-4 w-4 mr-2" />
                        Administration
                      </Link>
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
