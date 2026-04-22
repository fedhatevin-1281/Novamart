import { Link } from 'react-router';
import { ArrowRight, Sparkles, Zap, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext';

const featuredProducts = [
  { id: '1', name: 'Quantum Smartwatch', price: 899, category: 'Wearables', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400' },
  { id: '2', name: 'Neural Headphones', price: 499, category: 'Audio', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400' },
  { id: '3', name: 'Holographic Display', price: 2499, category: 'Tech', image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400' },
  { id: '4', name: 'Cyber Drone Pro', price: 1299, category: 'Gadgets', image: 'https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400' },
];

export function LandingPage() {
  const { addToCart } = useCart();

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-transparent to-secondary/20 pointer-events-none" />
        <div className="container mx-auto px-4 py-20 md:py-32 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/30 mb-6 backdrop-blur-sm">
              <Sparkles className="w-4 h-4 text-primary" />
              <span className="text-sm text-primary">New Arrivals 2026</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-primary via-accent to-secondary bg-clip-text text-transparent">
              Welcome to the Future
            </h1>
            <p className="text-xl text-foreground/70 mb-8 max-w-2xl mx-auto">
              Discover cutting-edge technology and innovative products that redefine tomorrow
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Link
                to="/catalogue"
                className="group px-8 py-4 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold flex items-center gap-2 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:scale-105"
              >
                Explore Products
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/dashboard"
                className="px-8 py-4 rounded-lg bg-card border border-border text-foreground font-semibold hover:border-primary transition-all"
              >
                My Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-card/30">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: Zap, title: 'Lightning Fast', desc: 'Same-day delivery on select items' },
              { icon: Shield, title: 'Secure Checkout', desc: 'PayPal & encrypted transactions' },
              { icon: Sparkles, title: 'Premium Quality', desc: 'Curated futuristic products' },
            ].map((feature, i) => (
              <div key={i} className="text-center p-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center border border-primary/30">
                  <feature.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-foreground/60">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold mb-2">Featured Products</h2>
              <p className="text-foreground/60">Handpicked items for tech enthusiasts</p>
            </div>
            <Link to="/catalogue" className="text-primary hover:text-secondary transition-colors flex items-center gap-2">
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <div key={product.id} className="group bg-card rounded-xl overflow-hidden border border-border hover:border-primary transition-all hover:shadow-xl hover:shadow-primary/10">
                <div className="aspect-square overflow-hidden bg-muted">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="p-4">
                  <span className="text-xs text-primary">{product.category}</span>
                  <h3 className="font-semibold mt-1 mb-2">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="text-xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                      ${product.price}
                    </span>
                    <button
                      onClick={() => addToCart(product)}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-primary to-secondary text-white text-sm font-semibold hover:shadow-lg hover:shadow-primary/30 transition-all"
                    >
                      Add to Cart
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 bg-gradient-to-r from-primary/10 via-accent/10 to-secondary/10 border-y border-border">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-4">Ready to Experience Tomorrow?</h2>
          <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
            Join thousands of innovators who trust NovaMart for their tech needs
          </p>
          <Link
            to="/catalogue"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-gradient-to-r from-primary to-secondary text-white font-semibold hover:shadow-2xl hover:shadow-primary/30 transition-all hover:scale-105"
          >
            Start Shopping
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    </div>
  );
}
