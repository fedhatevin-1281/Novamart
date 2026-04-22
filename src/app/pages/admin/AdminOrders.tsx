import { useEffect, useMemo, useState } from "react";
import { Search, Filter } from 'lucide-react';
import { getOrders, type OrderStatus, updateOrderStatus } from "../../lib/analytics";

export function AdminOrders() {
  const [orders, setOrders] = useState<Awaited<ReturnType<typeof getOrders>>>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");
  const [filterStatus, setFilterStatus] = useState('All');

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError("");
      try {
        const rows = await getOrders();
        setOrders(rows);
      } catch (loadError) {
        console.error(loadError);
        setError("Could not load orders.");
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    return orders
      .filter((order) => (filterStatus === "All" ? true : order.status === filterStatus))
      .filter((order) => {
        if (!query) return true;
        return (
          order.id.toLowerCase().includes(query) ||
          order.customer.toLowerCase().includes(query) ||
          order.email.toLowerCase().includes(query)
        );
      });
  }, [orders, filterStatus, search]);

  const updateStatus = async (orderId: string, newStatus: string) => {
    setError("");
    try {
      const updated = await updateOrderStatus(orderId, newStatus as OrderStatus);
      setOrders((prev) => prev.map((order) => (order.id === orderId ? updated : order)));
    } catch (updateError) {
      console.error(updateError);
      setError("Could not update order status.");
    }
  };

  const totalRevenue = orders.reduce((sum, order) => sum + order.amount, 0);
  const processingCount = orders.filter(o => o.status === 'Processing').length;
  const shippedCount = orders.filter(o => o.status === 'Shipped').length;
  const deliveredCount = orders.filter(o => o.status === 'Delivered').length;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-2">Orders & Payments</h1>
        <p className="text-foreground/60">Manage customer orders and track payments</p>
      </div>

      <div className="grid md:grid-cols-4 gap-6 mb-8">
        <div className="bg-card rounded-xl p-6 border border-border">
          <p className="text-foreground/60 mb-2">Total Revenue</p>
          <p className="text-3xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            ${totalRevenue.toLocaleString()}
          </p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border">
          <p className="text-foreground/60 mb-2">Processing</p>
          <p className="text-3xl font-bold text-yellow-400">{processingCount}</p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border">
          <p className="text-foreground/60 mb-2">Shipped</p>
          <p className="text-3xl font-bold text-blue-400">{shippedCount}</p>
        </div>
        <div className="bg-card rounded-xl p-6 border border-border">
          <p className="text-foreground/60 mb-2">Delivered</p>
          <p className="text-3xl font-bold text-green-400">{deliveredCount}</p>
        </div>
      </div>

      <div className="bg-card rounded-xl border border-border overflow-hidden">
        <div className="p-6 border-b border-border">
          {error && (
            <div className="mb-4 rounded-lg border border-destructive/30 bg-destructive/10 p-4 text-destructive">
              {error}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search orders..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-muted-foreground" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-3 rounded-lg bg-input border border-border focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              >
                <option value="All">All Orders</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-4 text-left">Order ID</th>
                <th className="px-6 py-4 text-left">Customer</th>
                <th className="px-6 py-4 text-left">Date</th>
                <th className="px-6 py-4 text-left">Amount</th>
                <th className="px-6 py-4 text-left">Items</th>
                <th className="px-6 py-4 text-left">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-t border-border hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-semibold">{order.id}</td>
                  <td className="px-6 py-4">
                    <div>
                      <p className="font-semibold">{order.customer}</p>
                      <p className="text-sm text-foreground/60">{order.email}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-foreground/60">{order.date}</td>
                  <td className="px-6 py-4 font-bold text-primary">${order.amount}</td>
                  <td className="px-6 py-4">{order.items}</td>
                  <td className="px-6 py-4">
                    <select
                      value={order.status}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold border-none outline-none ${
                        order.status === 'Delivered' ? 'bg-green-500/20 text-green-400' :
                        order.status === 'Shipped' ? 'bg-blue-500/20 text-blue-400' :
                        'bg-yellow-500/20 text-yellow-400'
                      }`}
                    >
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-end">
                      <button className="px-4 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm">
                        View Details
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {isLoading && (
                <tr>
                  <td className="px-6 py-8 text-foreground/60" colSpan={7}>
                    Loading orders...
                  </td>
                </tr>
              )}
              {!isLoading && filteredOrders.length === 0 && (
                <tr>
                  <td className="px-6 py-8 text-foreground/60" colSpan={7}>
                    No orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
