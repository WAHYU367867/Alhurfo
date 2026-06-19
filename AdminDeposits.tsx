import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { CreditCard, Loader2, CheckCircle2, XCircle, Clock } from "lucide-react";
import { toast } from "sonner";

const statusConfig = {
  pending: { label: 'pending', color: 'status-pending', icon: Clock },
  approved: { label: 'approved', color: 'status-completed', icon: CheckCircle2 },
  rejected: { label: 'rejected', color: 'status-cancelled', icon: XCircle },
};

export default function AdminDeposits() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [filter, setFilter] = useState('pending');
  const depositsQuery = trpc.wallet.allDeposits.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });
  const approveDeposit = trpc.wallet.approveDeposit.useMutation({
    onSuccess: () => { toast.success(t('تم قبول الإيداع وإضافة الرصيد', 'Deposit approved and balance added')); depositsQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });
  const rejectDeposit = trpc.wallet.rejectDeposit.useMutation({
    onSuccess: () => { toast.success(t('تم رفض الإيداع', 'Deposit rejected')); depositsQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground">{t('غير مصرح', 'Access Denied')}</p></div></MainLayout>;
  }

  const allDeposits = depositsQuery.data ?? [];
  const filtered = filter === 'all' ? allDeposits : allDeposits.filter(d => d.deposit.status === filter);
  const pendingCount = allDeposits.filter(d => d.deposit.status === 'pending').length;

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold mb-1">{t('إدارة الإيداعات', 'Manage Deposits')}</h1>
          {pendingCount > 0 && (
            <div className="inline-flex items-center gap-2 bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm mt-2">
              <Clock className="w-4 h-4" />
              {pendingCount} {t('طلب معلق يحتاج مراجعة', 'pending requests need review')}
            </div>
          )}
        </motion.div>

        {/* Filter */}
        <div className="flex flex-wrap gap-2 mb-5">
          {['all', 'pending', 'approved', 'rejected'].map(s => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${filter === s ? 'bg-primary/20 text-primary border border-primary/30' : 'glass text-muted-foreground hover:text-foreground'}`}
            >
              {s === 'all' ? t('الكل', 'All') : s}
              <span className="ms-1.5 text-xs opacity-70">
                ({s === 'all' ? allDeposits.length : allDeposits.filter(d => d.deposit.status === s).length})
              </span>
            </button>
          ))}
        </div>

        {depositsQuery.isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="space-y-3">
            {filtered.map((row, i) => {
              const status = statusConfig[row.deposit.status];
              const StatusIcon = status.icon;
              return (
                <motion.div
                  key={row.deposit.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="glass-card rounded-2xl p-5"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <CreditCard className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold">{row.userName || t('مستخدم', 'User')}</span>
                        <span className="text-xs text-muted-foreground">#{row.deposit.id}</span>
                      </div>
                      <div className="text-sm text-muted-foreground">{row.userEmail}</div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(row.deposit.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-end">
                        <div className="text-2xl font-black text-green-400">+{Number(row.deposit.amount).toFixed(2)}</div>
                        <div className="text-xs text-muted-foreground">TRY</div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${status.color}`}>
                        <StatusIcon className="w-3.5 h-3.5" />
                        {row.deposit.status}
                      </span>
                      {row.deposit.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            className="bg-green-600 hover:bg-green-500 text-white border-0 h-8 px-3 text-xs"
                            onClick={() => approveDeposit.mutate({ id: row.deposit.id })}
                            disabled={approveDeposit.isPending}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 me-1" />
                            {t('قبول', 'Approve')}
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-400 hover:text-red-300 h-8 px-3 text-xs"
                            onClick={() => rejectDeposit.mutate({ id: row.deposit.id })}
                            disabled={rejectDeposit.isPending}
                          >
                            <XCircle className="w-3.5 h-3.5 me-1" />
                            {t('رفض', 'Reject')}
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
            {filtered.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-40" />
                {t('لا توجد إيداعات', 'No deposits found')}
              </div>
            )}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
