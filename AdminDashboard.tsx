import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import MainLayout from "@/components/MainLayout";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Users, ShoppingCart, TrendingUp, Package, CreditCard, Clock, Loader2, ArrowRight } from "lucide-react";

export default function AdminDashboard() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const statsQuery = trpc.admin.stats.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <MainLayout>
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-4">
          <div className="text-6xl">🚫</div>
          <h2 className="text-2xl font-bold">{t('غير مصرح لك بالوصول', 'Access Denied')}</h2>
        </div>
      </MainLayout>
    );
  }

  const stats = statsQuery.data;

  const statCards = [
    { icon: Users, label: t('إجمالي المستخدمين', 'Total Users'), value: stats?.totalUsers ?? 0, color: 'text-blue-400', bg: 'bg-blue-500/10', href: '/admin/users' },
    { icon: ShoppingCart, label: t('إجمالي الطلبات', 'Total Orders'), value: stats?.totalOrders ?? 0, color: 'text-yellow-400', bg: 'bg-yellow-500/10', href: '/admin/orders' },
    { icon: TrendingUp, label: t('إجمالي الإيرادات', 'Total Revenue'), value: `${(stats?.totalRevenue ?? 0).toFixed(2)} TRY`, color: 'text-green-400', bg: 'bg-green-500/10', href: '/admin/orders' },
    { icon: Package, label: t('الخدمات النشطة', 'Active Services'), value: stats?.activeServices ?? 0, color: 'text-purple-400', bg: 'bg-purple-500/10', href: '/admin/services' },
    { icon: Clock, label: t('إيداعات معلقة', 'Pending Deposits'), value: stats?.pendingDeposits ?? 0, color: 'text-orange-400', bg: 'bg-orange-500/10', href: '/admin/deposits' },
  ];

  const adminLinks = [
    { href: '/admin/users', icon: Users, label: t('إدارة المستخدمين', 'Manage Users'), desc: t('عرض وتعديل وحظر المستخدمين', 'View, edit and ban users') },
    { href: '/admin/orders', icon: ShoppingCart, label: t('إدارة الطلبات', 'Manage Orders'), desc: t('تغيير حالة الطلبات وإدارتها', 'Change order status and manage them') },
    { href: '/admin/services', icon: Package, label: t('إدارة الخدمات', 'Manage Services'), desc: t('إضافة وتعديل وحذف الخدمات', 'Add, edit and delete services') },
    { href: '/admin/deposits', icon: CreditCard, label: t('إدارة الإيداعات', 'Manage Deposits'), desc: t('قبول أو رفض طلبات الإيداع', 'Approve or reject deposit requests') },
    { href: '/admin/payment-methods', icon: CreditCard, label: t('طرق الدفع', 'Payment Methods'), desc: t('إدارة طرق الدفع المتاحة', 'Manage available payment methods') },
  ];

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="inline-flex items-center gap-2 glass px-3 py-1.5 rounded-full text-xs text-purple-400 mb-3">
            <div className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
            {t('لوحة الإدارة', 'Admin Panel')}
          </div>
          <h1 className="text-2xl md:text-3xl font-bold">{t('لوحة تحكم الإدارة', 'Admin Dashboard')}</h1>
        </motion.div>

        {/* Stats */}
        {statsQuery.isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
            {statCards.map((card, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <Link href={card.href}>
                  <div className="glass-card rounded-2xl p-4 cursor-pointer hover:border-white/20 transition-all group">
                    <div className={`w-10 h-10 rounded-xl ${card.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                      <card.icon className={`w-5 h-5 ${card.color}`} />
                    </div>
                    <div className={`text-xl font-bold ${card.color} mb-1`}>{card.value}</div>
                    <div className="text-xs text-muted-foreground">{card.label}</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h2 className="text-lg font-bold mb-4">{t('إجراءات سريعة', 'Quick Actions')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {adminLinks.map((link, i) => (
              <Link key={link.href} href={link.href}>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.06 }}
                  className="glass-card rounded-2xl p-5 cursor-pointer hover:border-purple-500/30 transition-all group flex items-center gap-4"
                >
                  <div className="w-12 h-12 rounded-xl bg-purple-500/10 flex items-center justify-center group-hover:scale-110 transition-transform flex-shrink-0">
                    <link.icon className="w-6 h-6 text-purple-400" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-sm">{link.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{link.desc}</div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-purple-400 transition-colors flex-shrink-0" />
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>
    </MainLayout>
  );
}
