import { initializeApp } from "firebase/app"
import { getFirestore, collection, addDoc } from "firebase/firestore"

// Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
}

// Initialize Firebase
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)

// Sample recipes data
const sampleRecipes = [
  {
    title: "Coq au Vin",
    description: "Un plat traditionnel français avec du poulet mijoté dans le vin rouge avec des légumes aromatiques.",
    ingredients: [
      "1 poulet entier découpé",
      "750ml de vin rouge",
      "200g de lardons",
      "12 petits oignons",
      "250g de champignons de Paris",
      "2 carottes",
      "2 gousses d'ail",
      "Bouquet garni",
      "Beurre et farine",
      "Sel et poivre",
    ],
    steps: [
      "Faire revenir les lardons dans une cocotte",
      "Ajouter les morceaux de poulet et les faire dorer",
      "Flamber avec un peu de cognac",
      "Ajouter le vin rouge, les légumes et le bouquet garni",
      "Laisser mijoter 1h30 à feu doux",
      "Lier la sauce avec un beurre manié",
      "Servir chaud avec des pommes de terre",
    ],
    cookingTime: "2h",
    difficulty: "Intermédiaire",
    category: "Plat principal",
    imageUrl: "/coq-au-vin.png",
    createdBy: "Chef Antoine",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.5,
    totalRatings: 0,
  },
  {
    title: "Tarte Tatin",
    description: "La célèbre tarte aux pommes renversée, caramélisée à la perfection.",
    ingredients: [
      "6-8 pommes Golden",
      "200g de pâte brisée",
      "100g de sucre",
      "50g de beurre",
      "1 cuillère à soupe de calvados (optionnel)",
    ],
    steps: [
      "Éplucher et couper les pommes en quartiers",
      "Faire un caramel avec le sucre dans un moule à tarte",
      "Disposer les pommes sur le caramel",
      "Ajouter des noisettes de beurre",
      "Recouvrir de pâte brisée",
      "Cuire 25 min à 200°C",
      "Démouler immédiatement après cuisson",
    ],
    cookingTime: "45min",
    difficulty: "Intermédiaire",
    category: "Dessert",
    imageUrl: "/tarte-tatin-apple-dessert.jpg",
    createdBy: "Pâtissier Marie",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.8,
    totalRatings: 0,
  },
  {
    title: "Soupe à l'Oignon",
    description: "Une soupe réconfortante avec des oignons caramélisés et du fromage gratiné.",
    ingredients: [
      "6 gros oignons",
      "1L de bouillon de bœuf",
      "100ml de vin blanc sec",
      "50g de beurre",
      "4 tranches de pain",
      "100g de gruyère râpé",
      "Thym",
      "Sel et poivre",
    ],
    steps: [
      "Émincer finement les oignons",
      "Les faire caraméliser dans le beurre (30 min)",
      "Déglacer au vin blanc",
      "Ajouter le bouillon et laisser mijoter 20 min",
      "Verser dans des bols individuels",
      "Ajouter le pain et le fromage",
      "Gratiner au four 5 min",
    ],
    cookingTime: "1h",
    difficulty: "Facile",
    category: "Soupe",
    imageUrl: "/french-onion-soup-with-melted-cheese.jpg",
    createdBy: "Grand-mère Suzanne",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.3,
    totalRatings: 0,
  },
  {
    title: "Ratatouille",
    description: "Le plat provençal aux légumes du soleil, parfait en accompagnement ou plat principal.",
    ingredients: [
      "2 aubergines",
      "2 courgettes",
      "2 poivrons rouges",
      "4 tomates",
      "1 oignon",
      "3 gousses d'ail",
      "Herbes de Provence",
      "Huile d'olive",
      "Sel et poivre",
    ],
    steps: [
      "Couper tous les légumes en dés",
      "Faire revenir l'oignon et l'ail",
      "Ajouter les aubergines et courgettes",
      "Incorporer les poivrons et tomates",
      "Assaisonner avec les herbes",
      "Laisser mijoter 45 min à feu doux",
      "Servir chaud ou tiède",
    ],
    cookingTime: "1h15",
    difficulty: "Facile",
    category: "Accompagnement",
    imageUrl: "/colorful-ratatouille-with-diced-vegetables.jpg",
    createdBy: "Chef Provence",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.2,
    totalRatings: 0,
  },
  {
    title: "Crème Brûlée",
    description: "Le dessert français emblématique avec sa croûte de sucre caramélisé.",
    ingredients: [
      "500ml de crème liquide",
      "6 jaunes d'œufs",
      "100g de sucre + sucre pour caraméliser",
      "1 gousse de vanille",
      "Pincée de sel",
    ],
    steps: [
      "Faire chauffer la crème avec la vanille",
      "Battre les jaunes avec le sucre",
      "Incorporer la crème chaude aux jaunes",
      "Filtrer et verser dans des ramequins",
      "Cuire au bain-marie 40 min à 150°C",
      "Laisser refroidir au frigo 4h",
      "Saupoudrer de sucre et caraméliser au chalumeau",
    ],
    cookingTime: "1h + 4h de repos",
    difficulty: "Intermédiaire",
    category: "Dessert",
    imageUrl: "/cr-me-br-l-e-with-caramelized-sugar-top.jpg",
    createdBy: "Pâtissier Paul",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.7,
    totalRatings: 0,
  },
  {
    title: "Salade Niçoise",
    description: "La salade méditerranéenne authentique avec thon, anchois et légumes frais.",
    ingredients: [
      "200g de thon à l'huile",
      "4 œufs durs",
      "200g de haricots verts",
      "2 tomates",
      "1 concombre",
      "1 poivron",
      "Olives noires",
      "Anchois",
      "Huile d'olive",
      "Vinaigre",
      "Basilic",
    ],
    steps: [
      "Cuire les haricots verts à la vapeur",
      "Couper tous les légumes",
      "Disposer harmonieusement dans un plat",
      "Ajouter le thon émietté",
      "Décorer avec les œufs et anchois",
      "Assaisonner d'huile d'olive et vinaigre",
      "Parsemer de basilic frais",
    ],
    cookingTime: "30min",
    difficulty: "Facile",
    category: "Entrée",
    imageUrl: "/salade-ni-oise-with-tuna-eggs-and-vegetables.jpg",
    createdBy: "Chef Méditerranée",
    createdAt: new Date(),
    updatedAt: new Date(),
    ratings: [],
    averageRating: 4.1,
    totalRatings: 0,
  },
]

// Function to populate the database
async function populateDatabase() {
  try {
    console.log("🚀 Starting to populate Firebase database...")

    const recipesRef = collection(db, "recipes")

    for (const recipe of sampleRecipes) {
      const docRef = await addDoc(recipesRef, recipe)
      console.log(`✅ Added recipe: ${recipe.title} (ID: ${docRef.id})`)
    }

    console.log(`🎉 Successfully added ${sampleRecipes.length} recipes to your Firebase database!`)
    console.log("Your RecettePro app should now display these sample recipes.")
  } catch (error) {
    console.error("❌ Error populating database:", error)
  }
}

// Run the population script
populateDatabase()
