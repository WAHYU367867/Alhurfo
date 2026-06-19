import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  Wallet, ShoppingCart, CheckCircle2, Clock, TrendingUp, Plus,
  ArrowRight, Package, XCircle, Loader2
} from "lucide-react";

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { delay: i * 0.08, duration: 0.4 } }),
};

const statusConfig = {
  pending: { label: 'pending', color: 'status-pending', icon: Clock },
  processing: { label: 'processing', color: 'status-processing', icon: Loader2 },
  completed: { label: 'completed', color: 'status-completed', icon: CheckCircle2 },
  cancelled: { label: 'cancelled', color: 'status-cancelled', icon: XCircle },
};

export default function Dashboard() {
  const { user, isAuthenticated, loading } = useAuth();
  const { t, isRTL } = useLanguage();
  const walletQuery = trpc.wallet.myBalance.useQuery(undefined, { enabled: isAuthenticated });
  const ordersQuery = trpc.orders.myOrders.useQuery(undefined, { enabled: isAuthenticated });

  if (loading) {
    return (
      <MainLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </MainLayout>
    );
  }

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

  const orders = ordersQuery.data ?? [];
  const balance = walletQuery.data?.balance ?? 0;
  const totalSpent = walletQuery.data?.totalSpent ?? 0;
  const totalOrders = orders.length;
  const activeOrders = orders.filter(o => o.order.status === 'processing' || o.order.status === 'pending').length;
  const completedOrders = orders.filter(o => o.order.status === 'completed').length;

  const stats = [
    { icon: Wallet, label: t('الرصيد الحالي', 'Current Balance'), value: `${balance.toFixed(2)} TRY`, color: 'text-primary', bg: 'bg-primary/10' },
    { icon: ShoppingCart, label: t('إجمالي الطلبات', 'Total Orders'), value: totalOrders, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: Clock, label: t('الطلبات النشطة', 'Active Orders'), value: activeOrders, color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
    { icon: CheckCircle2, label: t('الطلبات المكتملة', 'Completed Orders'), value: completedOrders, color: 'text-green-400', bg: 'bg-green-500/10' },
    { icon: TrendingUp, label: t('إجمالي الإنفاق', 'Total Spent'), value: `${totalSpent.toFixed(2)} TRY`, color: 'text-pink-400', bg: 'bg-pink-500/10' },
  ];

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        {/* Header */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold">
            {t('مرحباً،', 'Welcome,')} <span className="gradient-text">{user?.name}</span> 👋
          </h1>
          <p className="text-muted-foreground mt-1">{t('إليك ملخص حسابك', 'Here is your account summary')}</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              variants={fadeUp} initial="hidden" animate="visible" custom={i}
              className="glass-card rounded-2xl p-4"
            >
              <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div className={`text-xl font-bold ${stat.color} mb-1`}>{stat.value}</div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={5} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
          <Link href="/orders/new">
            <div className="glass-card rounded-2xl p-5 cursor-pointer hover:border-primary/40 transition-all group flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl platform-instagram flex items-center justify-center group-hover:scale-110 transition-transform">
                <Plus className="w-6 h-6 text-white" />
              </div>
              <div>
                <div className="font-bold">{t('طلب جديد', 'New Order')}</div>
                <div className="text-sm text-muted-foreground">{t('اطلب خدمة جديدة الآن', 'Order a new service now')}</div>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground ms-auto group-hover:text-primary transition-colors" />
            </div>
          </Link>
          <Link href="/wallet">
            <div className="glass-card rounded-2xl p-5 cursor-pointer hover:border-primary/40 transition-all group flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Wallet className="w-6 h-6 text-primary" />
              </div>
              <div>
                <div className="font-bold">{t('إضافة رصيد', 'Add Balance')}</div>
                <div className="text-sm text-muted-foreground">{t('اشحن محفظتك الآن', 'Top up your wallet now')}</div>
              </div>
              <ArrowRight className="w-5 h-5 text-muted-foreground ms-auto group-hover:text-primary transition-colors" />
            </div>
          </Link>
        </motion.div>

        {/* Recent Orders */}
        <motion.div variants={fadeUp} initial="hidden" animate="visible" custom={6}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold">{t('آخر الطلبات', 'Recent Orders')}</h2>
            <Link href="/orders">
              <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                {t('عرض الكل', 'View All')}
                <ArrowRight className="w-4 h-4 ms-1" />
              </Button>
            </Link>
          </div>

          {ordersQuery.isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : orders.length === 0 ? (
            <div className="glass-card rounded-2xl p-12 text-center">
              <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">{t('لا توجد طلبات بعد', 'No orders yet')}</p>
              <Link href="/orders/new">
                <Button className="mt-4 platform-instagram text-white border-0">
                  {t('اطلب الآن', 'Order Now')}
                </Button>
              </Link>
            </div>
          ) : (
            <div className="glass-card rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="text-start p-4 text-sm text-muted-foreground font-medium">#</th>
                      <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الخدمة', 'Service')}</th>
                      <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الكمية', 'Qty')}</th>
                      <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('السعر', 'Price')}</th>
                      <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الحالة', 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((row) => {
                      const status = statusConfig[row.order.status];
                      const StatusIcon = status.icon;
                      return (
                        <tr key={row.order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                          <td className="p-4 text-sm text-muted-foreground">#{row.order.id}</td>
                          <td className="p-4">
                            <div className="text-sm font-medium">{row.serviceName}</div>
                            <div className="text-xs text-muted-foreground">{row.platform}</div>
                          </td>
                          <td className="p-4 text-sm">{row.order.quantity.toLocaleString()}</td>
                          <td className="p-4 text-sm font-medium text-primary">{Number(row.order.totalPrice).toFixed(2)} TRY</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {row.order.status}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </MainLayout>
  );
}
