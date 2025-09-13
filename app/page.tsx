import { Navigation } from "@/components/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RatingStars } from "@/components/rating-stars"
import Link from "next/link"
import { Clock, ChefHat } from "lucide-react"

export default function HomePage() {
  const featuredRecipes = [
    {
      id: "1",
      title: "Coq au Vin Traditionnel",
      description: "Un classique de la cuisine française avec du vin rouge et des champignons",
      image: "/coq-au-vin.png",
      cookingTime: "2h 30min",
      difficulty: "Intermédiaire",
      averageRating: 4.8,
      totalRatings: 24,
      category: "Plat principal",
    },
    {
      id: "2",
      title: "Tarte Tatin aux Pommes",
      description: "La célèbre tarte renversée aux pommes caramélisées",
      image: "/tarte-tatin-apple-dessert.jpg",
      cookingTime: "1h 15min",
      difficulty: "Facile",
      averageRating: 4.9,
      totalRatings: 18,
      category: "Dessert",
    },
    {
      id: "3",
      title: "Bouillabaisse Marseillaise",
      description: "Soupe de poissons traditionnelle de Marseille",
      image: "/bouillabaisse-marseille-fish-soup.jpg",
      cookingTime: "1h 45min",
      difficulty: "Difficile",
      averageRating: 4.7,
      totalRatings: 31,
      category: "Soupe",
    },
  ]

  const categories = [
    { name: "Entrées", count: 45, image: "/french-appetizers.jpg" },
    { name: "Plats principaux", count: 89, image: "/french-main-dishes.jpg" },
    { name: "Desserts", count: 67, image: "/french-desserts.jpg" },
    { name: "Soupes", count: 23, image: "/french-soups.jpg" },
  ]

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-primary/10 to-secondary/10 py-20">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-3xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold text-balance mb-6">
              Découvrez la <span className="text-primary">Cuisine Française</span> Authentique
            </h1>
            <p className="text-xl text-muted-foreground text-pretty mb-8">
              Explorez notre collection de recettes traditionnelles françaises, planifiez vos repas et partagez vos
              créations culinaires avec notre communauté.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/recipes">Explorer les Recettes</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/signup">Rejoindre la Communauté</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Recettes Vedettes</h2>
            <p className="text-muted-foreground text-lg">
              Découvrez nos recettes les plus populaires sélectionnées par notre communauté
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {featuredRecipes.map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="aspect-video relative overflow-hidden">
                  <img
                    src={recipe.image || "/placeholder.svg"}
                    alt={recipe.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                  <Badge className="absolute top-3 left-3 bg-primary">{recipe.category}</Badge>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-xl mb-2">{recipe.title}</h3>
                  <p className="text-muted-foreground mb-4 text-pretty">{recipe.description}</p>

                  <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {recipe.cookingTime}
                    </div>
                    <div className="flex items-center gap-1">
                      <ChefHat className="h-4 w-4" />
                      {recipe.difficulty}
                    </div>
                    <div className="flex items-center gap-1">
                      <RatingStars rating={recipe.averageRating} readonly size="sm" />
                      <span className="text-xs">({recipe.totalRatings})</span>
                    </div>
                  </div>

                  <Button className="w-full" asChild>
                    <Link href={`/recipes/${recipe.id}`}>Voir la Recette</Link>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Catégories</h2>
            <p className="text-muted-foreground text-lg">Explorez nos recettes par catégorie</p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card key={category.name} className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer">
                <Link href={`/recipes?category=${category.name.toLowerCase()}`}>
                  <div className="aspect-square relative overflow-hidden">
                    <img
                      src={category.image || "/placeholder.svg"}
                      alt={category.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                      <div className="text-center text-white">
                        <h3 className="font-bold text-xl mb-1">{category.name}</h3>
                        <p className="text-sm opacity-90">{category.count} recettes</p>
                      </div>
                    </div>
                  </div>
                </Link>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold mb-4">Prêt à Cuisiner ?</h2>
            <p className="text-muted-foreground text-lg mb-8">
              Rejoignez notre communauté de passionnés de cuisine française et commencez à créer des plats délicieux dès
              aujourd'hui.
            </p>
            <Button size="lg" asChild>
              <Link href="/signup">Commencer Maintenant</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  )
}
