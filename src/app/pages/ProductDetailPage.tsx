import { useEffect, useState } from "react";
import { useParams, Link } from 'react-router';
import { Star, ShoppingCart, Shield, Truck, RotateCcw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { getProductById, type ProductRecord } from "../lib/products";

export function ProductDetailPage() {
  const { id } = useParams();
  const { addToCart } = useCart();
  const [product, setProduct] = useState<ProductRecord | undefined>();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (!id) {
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      const result = await getProductById(id);
      setProduct(result);
      setIsLoading(false);
    };

    load();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Loading product...</h2>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Product Not Found</h2>
          <Link to="/catalogue" className="text-primary hover:text-secondary">
            Back to Catalogue
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div className="bg-card rounded-2xl overflow-hidden border border-border">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex flex-col justify-center">
            <span className="text-primary text-sm mb-2">{product.category}</span>
            <h1 className="text-4xl font-bold mb-4">{product.name}</h1>
            <div className="flex items-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 fill-secondary text-secondary" />
              ))}
              <span className="ml-2 text-foreground/60">(128 reviews)</span>
            </div>

            <p className="text-foreground/70 text-lg mb-8 leading-relaxed">
              {product.description}
            </p>

            <div className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-8">
              ${product.price}
            </div>

            <div className="flex flex-wrap gap-4 mb-8">
              <button
                onClick={() => {
                  addToCart(product);
                  alert('Added to cart!');
                }}
                className="flex-1 min-w-[200px] px-8 py-4 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center justify-center gap-2 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:scale-105"
              >
                <ShoppingCart className="w-5 h-5" />
                Add to Cart
              </button>
              <Link
                to="/checkout"
                className="flex-1 min-w-[200px] px-8 py-4 rounded-lg bg-card border border-border text-foreground font-semibold text-center hover:border-primary transition-all"
              >
                Buy with PayPal
              </Link>
            </div>

            <div className="space-y-4 bg-card/50 rounded-xl p-6 border border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Truck className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">Free Shipping</p>
                  <p className="text-sm text-foreground/60">On orders over $500</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Shield className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">2 Year Warranty</p>
                  <p className="text-sm text-foreground/60">Full coverage included</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <RotateCcw className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="font-semibold">30-Day Returns</p>
                  <p className="text-sm text-foreground/60">Hassle-free refunds</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
