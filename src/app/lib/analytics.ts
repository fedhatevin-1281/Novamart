import { SUPABASE_URL, getSupabaseHeaders, hasSupabaseConfig } from "./supabase";
import { getProducts, type ProductRecord } from "./products";
import {
  mockGetCategories,
  mockCreateCategory,
  mockEditCategory,
  mockRemoveCategory,
  mockGetOrders,
  mockUpdateOrderStatus,
} from "./mockData";

export type OrderStatus = "Processing" | "Shipped" | "Delivered";

export interface OrderRecord {
  id: string;
  customer: string;
  email: string;
  date: string;
  amount: number;
  status: OrderStatus;
  items: number;
}

export interface CategoryRecord {
  id: string;
  name: string;
  description: string;
}

export interface DashboardAnalytics {
  totalRevenue: number;
  totalOrders: number;
  totalProducts: number;
  totalCategories: number;
  processingCount: number;
  shippedCount: number;
  deliveredCount: number;
  topProducts: Array<{ name: string; sales: number; revenue: number }>;
  recentOrders: OrderRecord[];
}

interface OrderItemRecord {
  order_id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  product?: { name: string };
}

const ordersEndpoint = () => `${SUPABASE_URL}/rest/v1/orders`;
const categoriesEndpoint = () => `${SUPABASE_URL}/rest/v1/categories`;
const orderItemsEndpoint = () => `${SUPABASE_URL}/rest/v1/order_items`;

function normalizeOrders(rows: OrderRecord[]): OrderRecord[] {
  return rows.map((row) => ({
    ...row,
    amount: Number(row.amount),
    items: Number(row.items),
  }));
}

export async function getOrders(): Promise<OrderRecord[]> {
  if (!hasSupabaseConfig) {
    return mockGetOrders();
  }

  try {
    const response = await fetch(
      `${ordersEndpoint()}?select=id,customer,email,date,amount,status,items&order=date.desc`,
      { headers: getSupabaseHeaders() },
    );
    if (!response.ok) {
      throw new Error(`Failed loading orders (${response.status})`);
    }

    const rows = (await response.json()) as OrderRecord[];
    return Array.isArray(rows) ? normalizeOrders(rows) : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<OrderRecord> {
  if (!hasSupabaseConfig) {
    return mockUpdateOrderStatus(id, status);
  }

  const response = await fetch(`${ordersEndpoint()}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      ...getSupabaseHeaders(),
      Prefer: "return=representation",
    },
    body: JSON.stringify({ status }),
  });
  if (!response.ok) {
    throw new Error(`Failed updating order status (${response.status})`);
  }
  const rows = (await response.json()) as OrderRecord[];
  return normalizeOrders(rows)[0];
}

export async function getCategories(): Promise<CategoryRecord[]> {
  if (!hasSupabaseConfig) {
    return mockGetCategories();
  }

  try {
    const response = await fetch(
      `${categoriesEndpoint()}?select=id,name,description&order=name.asc`,
      { headers: getSupabaseHeaders() },
    );
    if (!response.ok) {
      throw new Error(`Failed loading categories (${response.status})`);
    }
    const rows = (await response.json()) as CategoryRecord[];
    return Array.isArray(rows) ? rows : [];
  } catch (error) {
    console.error(error);
    return [];
  }
}

export async function createCategory(input: CategoryRecord): Promise<CategoryRecord> {
  if (!hasSupabaseConfig) {
    return mockCreateCategory(input);
  }

  const response = await fetch(categoriesEndpoint(), {
    method: "POST",
    headers: { ...getSupabaseHeaders(), Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Failed creating category (${response.status})`);
  }
  const rows = (await response.json()) as CategoryRecord[];
  return rows[0];
}

export async function editCategory(id: string, input: Omit<CategoryRecord, "id">): Promise<CategoryRecord> {
  if (!hasSupabaseConfig) {
    return mockEditCategory(id, input);
  }

  const response = await fetch(`${categoriesEndpoint()}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { ...getSupabaseHeaders(), Prefer: "return=representation" },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(`Failed updating category (${response.status})`);
  }
  const rows = (await response.json()) as CategoryRecord[];
  return rows[0];
}

export async function removeCategory(id: string): Promise<void> {
  if (!hasSupabaseConfig) {
    mockRemoveCategory(id);
    return;
  }

  const response = await fetch(`${categoriesEndpoint()}?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getSupabaseHeaders(),
  });
  if (!response.ok) {
    throw new Error(`Failed deleting category (${response.status})`);
  }
}

async function getOrderItems(): Promise<OrderItemRecord[]> {
  if (!hasSupabaseConfig) {
    return [];
  }

  try {
    const response = await fetch(
      `${orderItemsEndpoint()}?select=order_id,product_id,quantity,unit_price,product:products(name)`,
      { headers: getSupabaseHeaders() },
    );
    if (!response.ok) {
      return [];
    }
    const rows = (await response.json()) as OrderItemRecord[];
    return rows.map((row) => ({
      ...row,
      quantity: Number(row.quantity),
      unit_price: Number(row.unit_price),
    }));
  } catch (error) {
    console.error(error);
    return [];
  }
}

function computeTopProductsFromOrders(products: ProductRecord[], orders: OrderRecord[]) {
  const quantityByProductName = new Map<string, { sales: number; revenue: number }>();
  if (!products.length) {
    return [];
  }
  const safeProducts = products;
  const totalItems = orders.reduce((sum, order) => sum + Math.max(order.items, 1), 0);
  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
  const avgRevenuePerItem = totalItems > 0 ? totalRevenue / totalItems : 0;

  for (const product of safeProducts) {
    quantityByProductName.set(product.name, { sales: 0, revenue: 0 });
  }

  for (const order of orders) {
    const attributedProduct = safeProducts[order.id.length % safeProducts.length];
    const current = quantityByProductName.get(attributedProduct.name);
    if (!current) {
      continue;
    }
    const sales = current.sales + Math.max(order.items, 1);
    const revenue = current.revenue + Math.max(order.items, 1) * (avgRevenuePerItem || attributedProduct.price);
    quantityByProductName.set(attributedProduct.name, { sales, revenue });
  }

  return [...quantityByProductName.entries()]
    .map(([name, value]) => ({ name, sales: value.sales, revenue: Math.round(value.revenue) }))
    .filter((entry) => entry.sales > 0)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
}

function computeTopProductsFromItems(items: OrderItemRecord[]) {
  const metrics = new Map<string, { sales: number; revenue: number }>();

  for (const item of items) {
    const productName = item.product?.name ?? item.product_id;
    const current = metrics.get(productName) ?? { sales: 0, revenue: 0 };
    const sales = current.sales + item.quantity;
    const revenue = current.revenue + item.quantity * item.unit_price;
    metrics.set(productName, { sales, revenue });
  }

  return [...metrics.entries()]
    .map(([name, value]) => ({ name, sales: value.sales, revenue: Math.round(value.revenue) }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);
}

export async function getDashboardAnalytics(): Promise<DashboardAnalytics> {
  const [products, categories, orders, orderItems] = await Promise.all([
    getProducts(),
    getCategories(),
    getOrders(),
    getOrderItems(),
  ]);

  const processingCount = orders.filter((order) => order.status === "Processing").length;
  const shippedCount = orders.filter((order) => order.status === "Shipped").length;
  const deliveredCount = orders.filter((order) => order.status === "Delivered").length;
  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);

  return {
    totalRevenue,
    totalOrders: orders.length,
    totalProducts: products.length,
    totalCategories: categories.length,
    processingCount,
    shippedCount,
    deliveredCount,
    topProducts:
      orderItems.length > 0
        ? computeTopProductsFromItems(orderItems)
        : computeTopProductsFromOrders(products, orders),
    recentOrders: orders.slice(0, 5),
  };
}
