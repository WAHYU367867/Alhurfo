import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";
import { ShoppingCart, Loader2, Clock, CheckCircle2, XCircle, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const statusConfig = {
  pending: { label: 'pending', color: 'status-pending', icon: Clock },
  processing: { label: 'processing', color: 'status-processing', icon: RefreshCw },
  completed: { label: 'completed', color: 'status-completed', icon: CheckCircle2 },
  cancelled: { label: 'cancelled', color: 'status-cancelled', icon: XCircle },
};

const platformEmoji: Record<string, string> = {
  instagram: '📸', tiktok: '🎵', facebook: '👥', youtube: '▶️',
};

export default function AdminOrders() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [filter, setFilter] = useState('all');
  const ordersQuery = trpc.orders.all.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });
  const updateStatus = trpc.orders.updateStatus.useMutation({
    onSuccess: () => { toast.success(t('تم تحديث حالة الطلب', 'Order status updated')); ordersQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground">{t('غير مصرح', 'Access Denied')}</p></div></MainLayout>;
  }

  const allOrders = ordersQuery.data ?? [];
  const filtered = filter === 'all' ? allOrders : allOrders.filter(o => o.order.status === filter);

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">{t('إدارة الطلبات', 'Manage Orders')}</h1>
            <p className="text-muted-foreground text-sm">{t(`${allOrders.length} طلب إجمالي`, `${allOrders.length} total orders`)}</p>
          </div>
        </motion.div>

        {/* Filter */}
        <div className="flex flex-wrap gap-2 mb-5">
          {['all', 'pending', 'processing', 'completed', 'cancelled'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-primary/20 text-primary border border-primary/30' : 'glass text-muted-foreground hover:text-foreground'}`}
            >
              {s === 'all' ? t('الكل', 'All') : s}
              <span className="ms-1.5 text-xs opacity-70">
                ({s === 'all' ? allOrders.length : allOrders.filter(o => o.order.status === s).length})
              </span>
            </button>
          ))}
        </div>

        {ordersQuery.isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">#</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('المستخدم', 'User')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الخدمة', 'Service')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الهدف', 'Target')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الكمية', 'Qty')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('السعر', 'Price')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الحالة', 'Status')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الإجراءات', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((row) => {
                    const status = statusConfig[row.order.status];
                    const StatusIcon = status.icon;
                    return (
                      <tr key={row.order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                        <td className="p-4 text-sm text-muted-foreground">#{row.order.id}</td>
                        <td className="p-4">
                          <div className="text-sm font-medium">{row.userName || '-'}</div>
                          <div className="text-xs text-muted-foreground">{row.userEmail || '-'}</div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1.5">
                            <span>{platformEmoji[row.platform ?? 'instagram']}</span>
                            <span className="text-sm">{row.serviceName}</span>
                          </div>
                        </td>
                        <td className="p-4 text-sm max-w-[120px] truncate text-muted-foreground">{row.order.targetUrl}</td>
                        <td className="p-4 text-sm">{row.order.quantity.toLocaleString()}</td>
                        <td className="p-4 text-sm font-medium text-primary">{Number(row.order.totalPrice).toFixed(2)} TRY</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                            <StatusIcon className="w-3 h-3" />
                            {row.order.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <Select
                            value={row.order.status}
                            onValueChange={(val) => updateStatus.mutate({ id: row.order.id, status: val as any })}
                          >
                            <SelectTrigger className="glass border-white/20 h-8 text-xs w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="glass-strong border-white/20">
                              <SelectItem value="pending">pending</SelectItem>
                              <SelectItem value="processing">processing</SelectItem>
                              <SelectItem value="completed">completed</SelectItem>
                              <SelectItem value="cancelled">cancelled</SelectItem>
                            </SelectContent>
                          </Select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  {t('لا توجد طلبات', 'No orders found')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
