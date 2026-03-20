export const CATEGORIES = [
  "Popular", "Traditional", "Burgers", "Pizza", "Pasta", 
  "Steaks", "Seafood", "Dessert", "Hot Drinks", "Cold Drinks", 
  "Smoothies", "Cocktails", "Wine & Spirits"
];

export const MENU_ITEMS = [
  // --- TRADITIONAL ---
  { id: 1, cat: "Traditional", name: "Special Kitfo", price: 1850, desc: "Finely minced lean beef, seasoned with mitmita and niter kibbeh. Served with ayibe, gomen, and kocho.", tags: ["Signature", "Spicy"] },
  { id: 2, cat: "Traditional", name: "Doro Wat Royale", price: 1600, desc: "Traditional chicken stew slow-cooked for 12 hours with 12 organic spices and hard-boiled eggs.", tags: ["Classic"] },
  { id: 3, cat: "Traditional", name: "Chikina Tibs", price: 1450, desc: "Tender beef cubes sautéed with rosemary, onions, and green chilies.", tags: ["Popular"] },
  { id: 4, cat: "Traditional", name: "Quanta Firfir", price: 1100, desc: "Dried beef jerky shredded and mixed with injera and spicy berbere sauce.", tags: ["Breakfast"] },
  { id: 5, cat: "Traditional", name: "Gomen Besiga", price: 1200, desc: "Collard greens cooked with tender beef cubes and traditional spices.", tags: ["Healthy"] },

  // --- BURGERS ---
  { id: 10, cat: "Burgers", name: "Yoki Gold Burger", price: 1250, desc: "Double Wagyu beef, truffle mayo, caramelized onions, and aged cheddar on a brioche bun.", tags: ["Luxury"] },
  { id: 11, cat: "Burgers", name: "Classic Cheese", price: 850, desc: "Beef patty, melted cheddar, pickles, and secret house sauce.", tags: ["Classic"] },
  { id: 12, cat: "Burgers", name: "Peri-Peri Chicken", price: 950, desc: "Flame-grilled chicken breast with spicy peri-peri and crunchy slaw.", tags: ["Spicy"] },
  { id: 13, cat: "Burgers", name: "Mushroom Swiss", price: 1100, desc: "Sautéed mushrooms, melted swiss cheese, and garlic aioli.", tags: ["Rich"] },

  // --- PIZZA ---
  { id: 20, cat: "Pizza", name: "Margherita Truffle", price: 1350, desc: "Fresh buffalo mozzarella, basil, and a drizzle of premium truffle oil.", tags: ["Veggie"] },
  { id: 21, cat: "Pizza", name: "Meat Lovers", price: 1550, desc: "Beef pepperoni, spicy sausage, and minced beef with extra mozzarella.", tags: ["Heavy"] },
  { id: 22, cat: "Pizza", name: "BBQ Chicken", price: 1400, desc: "Grilled chicken, red onions, cilantro, and smoky BBQ sauce.", tags: ["Popular"] },
  { id: 23, cat: "Pizza", name: "Four Cheese", price: 1450, desc: "Mozzarella, Gorgonzola, Parmesan, and Emmental.", tags: ["Rich"] },

  // --- STEAKS ---
  { id: 30, cat: "Steaks", name: "Ribeye Steak (300g)", price: 3500, desc: "Prime cut ribeye grilled to perfection, served with garlic butter.", tags: ["Premium"] },
  { id: 31, cat: "Steaks", name: "T-Bone Special", price: 4200, desc: "Large T-Bone served with peppercorn sauce and grilled asparagus.", tags: ["Luxury"] },

  // --- DRINKS ---
  { id: 40, cat: "Alcohol", name: "Black Label 1L", price: 12500, desc: "Aged blended scotch whisky.", tags: ["Bottle"] },
  { id: 41, cat: "Cocktails", name: "Golden Mojito", price: 450, desc: "Fresh mint, lime, white rum, and gold leaf syrup.", tags: ["Refreshing"] },
  { id: 42, cat: "Cold Drinks", name: "Fresh Mango Juice", price: 250, desc: "Hand-pressed local mangoes.", tags: ["Fresh"] },
  { id: 43, cat: "Hot Drinks", name: "Yoki Macchiato", price: 90, desc: "Bold espresso with thick, velvety foam.", tags: ["Best Seller"] }
  
  // NOTE: You can keep adding up to 100+ items here!
];