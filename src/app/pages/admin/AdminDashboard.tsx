import { useEffect, useState } from "react";
import { DollarSign, ShoppingBag, Package, Layers } from 'lucide-react';
import { getDashboardAnalytics, type DashboardAnalytics } from "../../lib/analytics";

export function AdminDashboard() {
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError("");
      try {
        const result = await getDashboardAnalytics();
        setAnalytics(result);
      } catch (loadError) {
        console.error(loadError);
        setError("Could not load analytics.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const stats = [
    {
      label: "Total Revenue",
      value: `$${(analytics?.totalRevenue ?? 0).toLocaleString()}`,
      detail: `${analytics?.deliveredCount ?? 0} delivered`,
      icon: DollarSign,
    },
    {
      label: "Total Orders",
      value: `${analytics?.totalOrders ?? 0}`,
      detail: `${analytics?.processingCount ?? 0} processing`,
      icon: ShoppingBag,
    },
    {
      label: "Products",
      value: `${analytics?.totalProducts ?? 0}`,
      detail: "Live catalog",
      icon: Package,
    },
    {
      label: "Categories",
      value: `${analytics?.totalCategories ?? 0}`,
      detail: `${analytics?.shippedCount ?? 0} shipped`,
      icon: Layers,
    },
  ];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Analytics Dashboard</h1>
        <p className="text-foreground/60">Monitor your store performance</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <div key={i} className="bg-card rounded-xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <div className={`w-12 h-12 rounded-lg bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center`}>
                <stat.icon className="w-6 h-6 text-primary" />
              </div>
              <span className="text-sm font-semibold text-foreground/60">
                {stat.detail}
              </span>
            </div>
            <p className="text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-foreground/60">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid lg:grid-cols-2 gap-8 mb-8">
        <div className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-2xl font-semibold mb-6">Top Products</h2>
          <div className="space-y-4">
            {(analytics?.topProducts ?? []).map((product, i) => (
              <div key={i} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white font-bold">
                    {i + 1}
                  </div>
                  <div>
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-foreground/60">{product.sales} sales</p>
                  </div>
                </div>
                <p className="font-bold text-primary">${product.revenue.toLocaleString()}</p>
              </div>
            ))}
            {!isLoading && (analytics?.topProducts.length ?? 0) === 0 && (
              <p className="text-foreground/60">No sales analytics yet.</p>
            )}
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 border border-border">
          <h2 className="text-2xl font-semibold mb-6">Recent Orders</h2>
          <div className="space-y-4">
            {(analytics?.recentOrders ?? []).map((order) => (
              <div key={order.id} className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <div>
                  <p className="font-semibold">{order.id}</p>
                  <p className="text-sm text-foreground/60">{order.customer}</p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' :
                    order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {order.status}
                  </span>
                  <p className="font-bold">${order.amount}</p>
                </div>
              </div>
            ))}
            {!isLoading && (analytics?.recentOrders.length ?? 0) === 0 && (
              <p className="text-foreground/60">No orders yet.</p>
            )}
          </div>
        </div>
      </div>

      {(isLoading || error) && (
        <div className="rounded-lg border border-border bg-card p-4 text-foreground/70">
          {isLoading ? "Loading live analytics..." : error}
        </div>
      )}
    </div>
  );
}
