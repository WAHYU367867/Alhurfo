import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";
import { Users, Search, Ban, Shield, Loader2, UserCheck, UserX } from "lucide-react";
import { toast } from "sonner";

export default function AdminUsers() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [search, setSearch] = useState('');
  const usersQuery = trpc.admin.users.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });
  const banUser = trpc.admin.banUser.useMutation({ onSuccess: () => { toast.success(t('تم تحديث حالة المستخدم', 'User status updated')); usersQuery.refetch(); } });
  const updateRole = trpc.admin.updateUserRole.useMutation({ onSuccess: () => { toast.success(t('تم تحديث الدور', 'Role updated')); usersQuery.refetch(); } });
  const adjustBalance = trpc.wallet.adminAdjustBalance.useMutation({ onSuccess: () => { toast.success(t('تم تعديل الرصيد', 'Balance adjusted')); usersQuery.refetch(); } });

  if (!isAuthenticated || user?.role !== 'admin') {
    return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground">{t('غير مصرح', 'Access Denied')}</p></div></MainLayout>;
  }

  const allUsers = usersQuery.data ?? [];
  const filtered = allUsers.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-6">
          <h1 className="text-2xl font-bold mb-1">{t('إدارة المستخدمين', 'Manage Users')}</h1>
          <p className="text-muted-foreground text-sm">{t(`${allUsers.length} مستخدم مسجل`, `${allUsers.length} registered users`)}</p>
        </motion.div>

        {/* Search */}
        <div className="relative mb-5">
          <Search className="absolute start-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('بحث بالاسم أو البريد...', 'Search by name or email...')}
            className="glass border-white/20 ps-10 h-11"
          />
        </div>

        {usersQuery.isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('المستخدم', 'User')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الرصيد', 'Balance')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الدور', 'Role')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الحالة', 'Status')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('تاريخ الانضمام', 'Joined')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الإجراءات', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((u) => (
                    <tr key={u.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full platform-instagram flex items-center justify-center text-xs text-white font-bold flex-shrink-0">
                            {u.name?.charAt(0)?.toUpperCase() || 'U'}
                          </div>
                          <div>
                            <div className="font-medium text-sm">{u.name || t('بدون اسم', 'No name')}</div>
                            <div className="text-xs text-muted-foreground">{u.email || '-'}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-medium text-primary">{Number(u.balance).toFixed(2)} TRY</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-blue-500/20 text-blue-400'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${u.isBanned ? 'status-cancelled' : 'status-completed'}`}>
                          {u.isBanned ? t('محظور', 'Banned') : t('نشط', 'Active')}
                        </span>
                      </td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            className={`text-xs h-7 px-2 ${u.isBanned ? 'text-green-400 hover:text-green-300' : 'text-red-400 hover:text-red-300'}`}
                            onClick={() => banUser.mutate({ userId: u.id, isBanned: !u.isBanned })}
                            disabled={banUser.isPending}
                          >
                            {u.isBanned ? <><UserCheck className="w-3.5 h-3.5 me-1" />{t('رفع الحظر', 'Unban')}</> : <><UserX className="w-3.5 h-3.5 me-1" />{t('حظر', 'Ban')}</>}
                          </Button>
                          {u.role !== 'admin' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 px-2 text-purple-400 hover:text-purple-300"
                              onClick={() => updateRole.mutate({ userId: u.id, role: 'admin' })}
                              disabled={updateRole.isPending}
                            >
                              <Shield className="w-3.5 h-3.5 me-1" />{t('ترقية', 'Promote')}
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-xs h-7 px-2 text-yellow-400 hover:text-yellow-300"
                            onClick={() => {
                              const amount = prompt(t('أدخل المبلغ (موجب للإضافة، سالب للخصم):', 'Enter amount (positive to add, negative to deduct):'));
                              if (amount && !isNaN(Number(amount))) {
                                adjustBalance.mutate({ userId: u.id, amount: Number(amount), description: 'Admin manual adjustment' });
                              }
                            }}
                          >
                            {t('تعديل الرصيد', 'Adjust')}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Users className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  {t('لا توجد نتائج', 'No results found')}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
