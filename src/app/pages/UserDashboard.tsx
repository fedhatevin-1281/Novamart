import { useEffect, useMemo, useState } from "react";
import { User, Package, Heart, Settings } from 'lucide-react';
import { getOrders } from "../lib/analytics";
import { getProducts } from "../lib/products";

export function UserDashboard() {
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof getOrders>>>([]);
  const [savedItems, setSavedItems] = useState<Awaited<ReturnType<typeof getProducts>>>([]);

  useEffect(() => {
    const load = async () => {
      const [orderRows, productRows] = await Promise.all([getOrders(), getProducts()]);
      setOrders(orderRows.slice(0, 8));
      setSavedItems(productRows.slice(0, 3));
    };
    load();
  }, []);

  const totalSpent = useMemo(
    () => orders.reduce((sum, order) => sum + order.amount, 0),
    [orders],
  );

  return (
    <div className="min-h-screen py-12">
      <div className="container mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-2">My Dashboard</h1>
          <p className="text-foreground/60">Manage your orders and account</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          {[
            { icon: Package, label: 'Total Orders', value: `${orders.length}`, color: 'primary' },
            { icon: Heart, label: 'Saved Items', value: `${savedItems.length}`, color: 'secondary' },
            { icon: User, label: 'Account', value: 'Premium', color: 'accent' },
            { icon: Settings, label: 'Total Spent', value: `$${totalSpent.toLocaleString()}`, color: 'chart-2' },
          ].map((stat, i) => (
            <div key={i} className="bg-card rounded-xl p-6 border border-border hover:border-primary transition-all">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <p className="text-2xl font-bold mb-1">{stat.value}</p>
              <p className="text-sm text-foreground/60">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-card rounded-xl p-6 border border-border mb-8">
              <h2 className="text-2xl font-semibold mb-6">Order History</h2>
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-muted rounded-lg gap-4">
                    <div>
                      <p className="font-semibold">{order.id}</p>
                      <p className="text-sm text-foreground/60">{order.date}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' :
                        order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {order.status}
                      </span>
                      <div className="text-right">
                        <p className="font-bold">${order.amount}</p>
                        <p className="text-xs text-foreground/60">{order.items} items</p>
                      </div>
                    </div>
                  </div>
                ))}
                {orders.length === 0 && (
                  <p className="text-foreground/60">No order history available yet.</p>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-card rounded-xl p-6 border border-border">
              <h2 className="text-2xl font-semibold mb-6">Saved Items</h2>
              <div className="space-y-4">
                {savedItems.map((item) => (
                  <div key={item.id} className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-20 h-20 object-cover rounded-lg"
                    />
                    <div>
                      <p className="font-semibold mb-1">{item.name}</p>
                      <p className="text-primary font-bold">${item.price}</p>
                    </div>
                  </div>
                ))}
                {savedItems.length === 0 && (
                  <p className="text-foreground/60">No saved items yet.</p>
                )}
              </div>
            </div>

            <div className="bg-card rounded-xl p-6 border border-border mt-6">
              <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
              <div className="space-y-3">
                <button className="w-full text-left px-4 py-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Edit Profile
                </button>
                <button className="w-full text-left px-4 py-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Payment Methods
                </button>
                <button className="w-full text-left px-4 py-3 rounded-lg bg-muted hover:bg-muted/80 transition-colors">
                  Notifications
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
