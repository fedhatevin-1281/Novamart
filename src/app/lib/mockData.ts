import type { ProductRecord } from "./products";
import type { OrderRecord, OrderStatus, CategoryRecord } from "./analytics";

// ---------------------------------------------------------------------------
// Seed Data
// ---------------------------------------------------------------------------

const SEED_PRODUCTS: ProductRecord[] = [
  {
    id: "prod-001",
    name: "Quantum Smartwatch",
    price: 100,
    category: "Wearables",
    image: "https://images.unsplash.com/photo-1546868871-af0de0ae72be?w=600&h=600&fit=crop",
    description: "Next-gen smartwatch with holographic display and neural-link compatibility.",
    stock: 45,
  },
  {
    id: "prod-002",
    name: "HoloLens Pro X",
    price: 2499,
    category: "AR/VR",
    image: "https://images.unsplash.com/photo-1592478411213-6153e4ebc07d?w=600&h=600&fit=crop",
    description: "Mixed-reality headset with spatial computing and 8K passthrough.",
    stock: 12,
  },
  {
    id: "prod-003",
    name: "NeuroBuds Ultra",
    price: 349,
    category: "Audio",
    image: "https://images.unsplash.com/photo-1590658268037-6bf12f032f55?w=600&h=600&fit=crop",
    description: "Adaptive noise-canceling earbuds with brain-wave EQ tuning.",
    stock: 120,
  },
  {
    id: "prod-004",
    name: "Photon Laptop 16",
    price: 3299,
    category: "Computers",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=600&h=600&fit=crop",
    description: "Ultra-thin laptop with a flex-OLED display and quantum co-processor.",
    stock: 30,
  },
  {
    id: "prod-005",
    name: "Gravity Speaker",
    price: 799,
    category: "Audio",
    image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&h=600&fit=crop",
    description: "Levitating Bluetooth speaker with 360° spatial audio.",
    stock: 65,
  },
  {
    id: "prod-006",
    name: "FlexPad Tablet",
    price: 1199,
    category: "Computers",
    image: "https://images.unsplash.com/photo-1585790050230-5dd28404ccb9?w=600&h=600&fit=crop",
    description: "Foldable e-ink / OLED hybrid tablet for creators and engineers.",
    stock: 40,
  },
  {
    id: "prod-007",
    name: "AeroFit Band",
    price: 199,
    category: "Wearables",
    image: "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=600&h=600&fit=crop",
    description: "Lightweight fitness band with real-time biometric AI coaching.",
    stock: 200,
  },
  {
    id: "prod-008",
    name: "VR Motion Suit",
    price: 4999,
    category: "AR/VR",
    image: "https://images.unsplash.com/photo-1622979135225-d2ba269cf1ac?w=600&h=600&fit=crop",
    description: "Full-body haptic feedback suit for immersive VR experiences.",
    stock: 8,
  },
];

const SEED_CATEGORIES: CategoryRecord[] = [
  { id: "cat-001", name: "Wearables", description: "Smart watches, bands, and wearable tech." },
  { id: "cat-002", name: "AR/VR", description: "Augmented and virtual reality devices." },
  { id: "cat-003", name: "Audio", description: "Earbuds, headphones, and speakers." },
  { id: "cat-004", name: "Computers", description: "Laptops, tablets, and computing devices." },
];

const SEED_ORDERS: OrderRecord[] = [
  { id: "ORD-1001", customer: "Alice Chen", email: "alice@example.com", date: "2026-04-20", amount: 599, status: "Delivered", items: 1 },
  { id: "ORD-1002", customer: "Marcus Webb", email: "marcus@example.com", date: "2026-04-19", amount: 2848, status: "Shipped", items: 2 },
  { id: "ORD-1003", customer: "Priya Patel", email: "priya@example.com", date: "2026-04-18", amount: 3299, status: "Processing", items: 1 },
  { id: "ORD-1004", customer: "James Lee", email: "james@example.com", date: "2026-04-17", amount: 1148, status: "Delivered", items: 3 },
  { id: "ORD-1005", customer: "Sofia Garcia", email: "sofia@example.com", date: "2026-04-16", amount: 4999, status: "Shipped", items: 1 },
  { id: "ORD-1006", customer: "Daniel Kim", email: "daniel@example.com", date: "2026-04-15", amount: 798, status: "Processing", items: 2 },
];

// ---------------------------------------------------------------------------
// In-Memory Store (session-scoped)
// ---------------------------------------------------------------------------

let products: ProductRecord[] = [...SEED_PRODUCTS];
let categories: CategoryRecord[] = [...SEED_CATEGORIES];
let orders: OrderRecord[] = [...SEED_ORDERS];

// Products --------------------------------------------------------------------

export function mockGetProducts(): ProductRecord[] {
  return [...products];
}

export function mockGetProductById(id: string): ProductRecord | undefined {
  return products.find((p) => p.id === id);
}

export function mockCreateProduct(input: ProductRecord): ProductRecord {
  const product = { ...input, price: Number(input.price), stock: Number(input.stock ?? 0) };
  products = [product, ...products];
  return product;
}

export function mockUpdateProduct(id: string, input: Omit<ProductRecord, "id">): ProductRecord {
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) throw new Error("Product not found");
  const updated = { ...products[index], ...input, id, price: Number(input.price), stock: Number(input.stock ?? 0) };
  products[index] = updated;
  return updated;
}

export function mockDeleteProduct(id: string): void {
  products = products.filter((p) => p.id !== id);
}

// Categories ------------------------------------------------------------------

export function mockGetCategories(): CategoryRecord[] {
  return [...categories];
}

export function mockCreateCategory(input: CategoryRecord): CategoryRecord {
  categories = [input, ...categories];
  return input;
}

export function mockEditCategory(id: string, input: Omit<CategoryRecord, "id">): CategoryRecord {
  const index = categories.findIndex((c) => c.id === id);
  if (index === -1) throw new Error("Category not found");
  const updated = { ...categories[index], ...input, id };
  categories[index] = updated;
  return updated;
}

export function mockRemoveCategory(id: string): void {
  categories = categories.filter((c) => c.id !== id);
}

// Orders ----------------------------------------------------------------------

export function mockGetOrders(): OrderRecord[] {
  return [...orders];
}

export function mockUpdateOrderStatus(id: string, status: OrderStatus): OrderRecord {
  const index = orders.findIndex((o) => o.id === id);
  if (index === -1) throw new Error("Order not found");
  const updated = { ...orders[index], status };
  orders[index] = updated;
  return updated;
}
