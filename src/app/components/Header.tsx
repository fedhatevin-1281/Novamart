import { Link } from 'react-router';
import { ShoppingCart, User, Search } from 'lucide-react';
import { useCart } from '../context/CartContext';
import logo from '../../imports/Copilot_20260420_051814.png';

export function Header() {
  const { cart } = useCart();
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center">
            <img src={logo} alt="NovaMart" className="h-8" />
          </Link>

          <div className="hidden md:flex flex-1 max-w-2xl mx-8">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search products..."
                className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
              />
            </div>
          </div>

          <nav className="flex items-center gap-6">
            <Link
              to="/catalogue"
              className="text-foreground/80 hover:text-foreground transition-colors hidden sm:block"
            >
              Shop
            </Link>
            <Link
              to="/dashboard"
              className="text-foreground/80 hover:text-primary transition-colors"
            >
              <User className="w-5 h-5" />
            </Link>
            <Link to="/cart" className="relative text-foreground/80 hover:text-primary transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {itemCount > 0 && (
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-gradient-to-r from-primary to-secondary text-white text-xs flex items-center justify-center font-semibold">
                  {itemCount}
                </span>
              )}
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
