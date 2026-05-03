import { Product } from "../types";

export const PRODUCTS: Product[] = [
  {
    id: "p-101",
    name: "Aether Noise-Canceling Headphones",
    category: "audio",
    price: 199,
    rating: 4.7,
    tags: ["headphones", "wireless", "travel"],
    storePrices: [
      { store: "ShopHub", price: 199 },
      { store: "MegaCart", price: 189 },
      { store: "BudgetBuy", price: 195 }
    ]
  },
  {
    id: "p-102",
    name: "Nimbus Smartwatch 2",
    category: "wearables",
    price: 249,
    rating: 4.5,
    tags: ["smartwatch", "fitness", "health"],
    storePrices: [
      { store: "ShopHub", price: 249 },
      { store: "MegaCart", price: 239 },
      { store: "BudgetBuy", price: 244 }
    ]
  },
  {
    id: "p-103",
    name: "Terra Brew Coffee Maker",
    category: "kitchen",
    price: 99,
    rating: 4.3,
    tags: ["coffee", "kitchen", "home"],
    storePrices: [
      { store: "ShopHub", price: 99 },
      { store: "MegaCart", price: 92 },
      { store: "BudgetBuy", price: 95 }
    ]
  },
  {
    id: "p-104",
    name: "Atlas Pro Running Shoes",
    category: "apparel",
    price: 129,
    rating: 4.6,
    tags: ["shoes", "running", "sports"],
    storePrices: [
      { store: "ShopHub", price: 129 },
      { store: "MegaCart", price: 121 },
      { store: "BudgetBuy", price: 124 }
    ]
  },
  {
    id: "p-105",
    name: "Lumen Desk Lamp",
    category: "home-office",
    price: 59,
    rating: 4.4,
    tags: ["lamp", "study", "office"],
    storePrices: [
      { store: "ShopHub", price: 59 },
      { store: "MegaCart", price: 55 },
      { store: "BudgetBuy", price: 57 }
    ]
  }
];
