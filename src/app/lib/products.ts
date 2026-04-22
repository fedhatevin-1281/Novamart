import { SUPABASE_URL, getSupabaseHeaders, hasSupabaseConfig } from "./supabase";
import {
  mockGetProducts,
  mockGetProductById,
  mockCreateProduct,
  mockUpdateProduct,
  mockDeleteProduct,
} from "./mockData";

export interface ProductRecord {
  id: string;
  name: string;
  price: number;
  category: string;
  image: string;
  description: string;
  stock?: number;
}

const productsEndpoint = () => `${SUPABASE_URL}/rest/v1/products`;

function parseProducts(rows: ProductRecord[]): ProductRecord[] {
  return rows.map((row) => ({
    ...row,
    price: Number(row.price),
    stock: row.stock ? Number(row.stock) : 0,
  }));
}

export async function getProducts(): Promise<ProductRecord[]> {
  if (!hasSupabaseConfig) {
    return mockGetProducts();
  }

  try {
    const response = await fetch(
      `${productsEndpoint()}?select=id,name,price,category,image,description,stock&order=name.asc`,
      {
        headers: getSupabaseHeaders(),
      },
    );

    if (!response.ok) {
      throw new Error(`Supabase request failed (${response.status})`);
    }

    const rows = (await response.json()) as ProductRecord[];
    return Array.isArray(rows) ? parseProducts(rows) : [];
  } catch (error) {
    console.error("Failed loading products from Supabase:", error);
    return [];
  }
}

export async function getProductById(id: string): Promise<ProductRecord | undefined> {
  if (!id) {
    return undefined;
  }

  if (!hasSupabaseConfig) {
    return mockGetProductById(id);
  }

  const products = await getProducts();
  return products.find((item) => item.id === id);
}

export async function createProduct(input: ProductRecord): Promise<ProductRecord> {
  if (!hasSupabaseConfig) {
    return mockCreateProduct(input);
  }

  const response = await fetch(productsEndpoint(), {
    method: "POST",
    headers: {
      ...getSupabaseHeaders(),
      Prefer: "return=representation",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to create product (${response.status})`);
  }

  const created = (await response.json()) as ProductRecord[];
  return parseProducts(created)[0];
}

export async function updateProduct(
  id: string,
  input: Omit<ProductRecord, "id">,
): Promise<ProductRecord> {
  if (!hasSupabaseConfig) {
    return mockUpdateProduct(id, input);
  }

  const response = await fetch(`${productsEndpoint()}?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      ...getSupabaseHeaders(),
      Prefer: "return=representation",
    },
    body: JSON.stringify(input),
  });

  if (!response.ok) {
    throw new Error(`Failed to update product (${response.status})`);
  }

  const updated = (await response.json()) as ProductRecord[];
  if (!updated.length) {
    throw new Error("Product not found");
  }
  return parseProducts(updated)[0];
}

export async function deleteProduct(id: string): Promise<void> {
  if (!hasSupabaseConfig) {
    mockDeleteProduct(id);
    return;
  }

  const response = await fetch(`${productsEndpoint()}?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: getSupabaseHeaders(),
  });

  if (!response.ok) {
    throw new Error(`Failed to delete product (${response.status})`);
  }
}
