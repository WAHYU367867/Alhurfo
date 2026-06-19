import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Package, Plus, Clock, CheckCircle2, XCircle, Filter } from "lucide-react";

const statusConfig = {
  pending: { label: 'pending', color: 'status-pending', icon: Clock },
  processing: { label: 'processing', color: 'status-processing', icon: Loader2 },
  completed: { label: 'completed', color: 'status-completed', icon: CheckCircle2 },
  cancelled: { label: 'cancelled', color: 'status-cancelled', icon: XCircle },
};

const platformColor: Record<string, string> = {
  instagram: 'from-purple-600 via-pink-500 to-orange-400',
  tiktok: 'from-gray-800 via-cyan-400 to-pink-500',
  facebook: 'from-blue-700 to-blue-500',
  youtube: 'from-red-600 to-red-400',
};

const platformEmoji: Record<string, string> = {
  instagram: '📸', tiktok: '🎵', facebook: '👥', youtube: '▶️',
};

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [filter, setFilter] = useState<string>('all');
  const ordersQuery = trpc.orders.myOrders.useQuery(undefined, { enabled: isAuthenticated });

  if (!isAuthenticated) {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
          <div className="text-6xl">🔐</div>
          <h2 className="text-2xl font-bold">{t('يجب تسجيل الدخول أولاً', 'Please Login First')}</h2>
          <Button onClick={() => window.location.href = getLoginUrl()} className="platform-instagram text-white border-0">
            {t('تسجيل الدخول', 'Login')}
          </Button>
        </div>
      </MainLayout>
    );
  }

  const allOrders = ordersQuery.data ?? [];
  const filtered = filter === 'all' ? allOrders : allOrders.filter(o => o.order.status === filter);

  const counts = {
    all: allOrders.length,
    pending: allOrders.filter(o => o.order.status === 'pending').length,
    processing: allOrders.filter(o => o.order.status === 'processing').length,
    completed: allOrders.filter(o => o.order.status === 'completed').length,
    cancelled: allOrders.filter(o => o.order.status === 'cancelled').length,
  };

  const filterTabs = [
    { id: 'all', label: t('الكل', 'All'), count: counts.all },
    { id: 'pending', label: 'pending', count: counts.pending },
    { id: 'processing', label: 'processing', count: counts.processing },
    { id: 'completed', label: 'completed', count: counts.completed },
    { id: 'cancelled', label: 'cancelled', count: counts.cancelled },
  ];

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold mb-1">{t('طلباتي', 'My Orders')}</h1>
            <p className="text-muted-foreground">{t('تتبع حالة طلباتك', 'Track your order status')}</p>
          </div>
          <Link href="/orders/new">
            <Button className="platform-instagram text-white border-0">
              <Plus className="w-4 h-4 me-2" />
              {t('طلب جديد', 'New Order')}
            </Button>
          </Link>
        </motion.div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {filterTabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                filter === tab.id ? 'bg-primary/20 text-primary border border-primary/30' : 'glass text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label}
              <span className={`px-1.5 py-0.5 rounded-full text-xs ${filter === tab.id ? 'bg-primary/30' : 'bg-white/10'}`}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {ordersQuery.isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card rounded-2xl p-16 text-center">
            <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">{t('لا توجد طلبات', 'No orders found')}</p>
            <Link href="/orders/new">
              <Button className="platform-instagram text-white border-0">
                {t('اطلب الآن', 'Order Now')}
              </Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((row, i) => {
              const status = statusConfig[row.order.status];
              const StatusIcon = status.icon;
              const platform = row.platform ?? 'instagram';
              return (
                <motion.div
                  key={row.order.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card rounded-2xl p-5 hover:border-white/20 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    {/* Platform Icon */}
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${platformColor[platform]} flex items-center justify-center text-xl flex-shrink-0`}>
                      {platformEmoji[platform]}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold">{row.serviceName}</span>
                        <span className="text-xs text-muted-foreground">#{row.order.id}</span>
                      </div>
                      <div className="text-sm text-muted-foreground mt-0.5 truncate">{row.order.targetUrl}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(row.order.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 sm:gap-6 flex-wrap">
                      <div className="text-center">
                        <div className="text-xs text-muted-foreground mb-0.5">{t('الكمية', 'Qty')}</div>
                        <div className="font-bold text-sm">{row.order.quantity.toLocaleString()}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-muted-foreground mb-0.5">{t('السعر', 'Price')}</div>
                        <div className="font-bold text-sm text-primary">{Number(row.order.totalPrice).toFixed(2)} TRY</div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {row.order.status}
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
