import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion } from "framer-motion";
import {
  Wallet as WalletIcon, Plus, ArrowUpRight, ArrowDownLeft,
  Clock, CheckCircle2, XCircle, Loader2, CreditCard, TrendingUp, ExternalLink
} from "lucide-react";
import { toast } from "sonner";

const txTypeConfig: Record<string, { label: string; labelEn: string; color: string; icon: any; sign: string }> = {
  deposit: { label: 'إيداع', labelEn: 'Deposit', color: 'text-green-400', icon: ArrowDownLeft, sign: '+' },
  withdrawal: { label: 'سحب', labelEn: 'Withdrawal', color: 'text-red-400', icon: ArrowUpRight, sign: '-' },
  order_payment: { label: 'دفع طلب', labelEn: 'Order Payment', color: 'text-yellow-400', icon: ArrowUpRight, sign: '-' },
  refund: { label: 'استرداد', labelEn: 'Refund', color: 'text-blue-400', icon: ArrowDownLeft, sign: '+' },
  admin_adjustment: { label: 'تعديل إداري', labelEn: 'Admin Adjustment', color: 'text-purple-400', icon: WalletIcon, sign: '' },
};

const depositStatusConfig = {
  pending: { label: 'pending', color: 'status-pending', icon: Clock },
  approved: { label: 'approved', color: 'status-completed', icon: CheckCircle2 },
  rejected: { label: 'rejected', color: 'status-cancelled', icon: XCircle },
};

export default function Wallet() {
  const { isAuthenticated } = useAuth();
  const { t, isRTL, lang } = useLanguage();
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'transactions' | 'deposits'>('transactions');

  const walletQuery = trpc.wallet.myBalance.useQuery(undefined, { enabled: isAuthenticated });
  const transactionsQuery = trpc.wallet.myTransactions.useQuery(undefined, { enabled: isAuthenticated });
  const depositsQuery = trpc.wallet.myDeposits.useQuery(undefined, { enabled: isAuthenticated });
  const paymentMethodsQuery = trpc.wallet.paymentMethods.useQuery();

  const requestDeposit = trpc.wallet.requestDeposit.useMutation({
    onSuccess: () => {
      toast.success(t('تم إرسال طلب الإيداع بنجاح! سيتم مراجعته من قِبل الإدارة.', 'Deposit request sent successfully! It will be reviewed by admin.'));
      setAmount('');
      setSelectedMethod(null);
      depositsQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  if (!isAuthenticated) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center gap-6">
          <div className="text-6xl">🔐</div>
          <h2 className="text-2xl font-bold">{t('يجب تسجيل الدخول أولاً', 'Please Login First')}</h2>
          <Button onClick={() => window.location.href = getLoginUrl()} className="platform-instagram text-white border-0">
            {t('تسجيل الدخول', 'Login')}
          </Button>
        </div>
    );
  }

  const balance = walletQuery.data?.balance ?? 0;
  const totalSpent = walletQuery.data?.totalSpent ?? 0;
  const transactions = transactionsQuery.data ?? [];
  const deposits = depositsQuery.data ?? [];
  const paymentMethods = paymentMethodsQuery.data ?? [];

  return (
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{t('المحفظة', 'Wallet')}</h1>
          <p className="text-muted-foreground">{t('إدارة رصيدك ومعاملاتك المالية', 'Manage your balance and financial transactions')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Balance + Deposit Form */}
          <div className="space-y-5">
            {/* Balance Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-card rounded-2xl p-6 gradient-border"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <WalletIcon className="w-5 h-5 text-primary" />
                </div>
                <span className="font-bold">{t('رصيدك الحالي', 'Current Balance')}</span>
              </div>
              <div className="text-4xl font-black text-primary mb-1">{balance.toFixed(2)}</div>
              <div className="text-sm text-muted-foreground">TRY</div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">{t('إجمالي الإنفاق:', 'Total Spent:')} <span className="text-foreground font-medium">{totalSpent.toFixed(2)} TRY</span></span>
              </div>
            </motion.div>

            {/* Deposit Form */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-2xl p-5"
            >
              <h3 className="font-bold mb-4 flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                {t('إضافة رصيد', 'Add Balance')}
              </h3>

              <div className="space-y-4">
                <div>
                  <Label className="text-sm mb-1.5 block">{t('المبلغ (TRY)', 'Amount (TRY)')}</Label>
                  <Input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="100"
                    className="glass border-white/20 h-11"
                    min={10}
                  />
                  {/* Quick amounts */}
                  <div className="flex gap-2 mt-2">
                    {[100, 250, 500, 1000].map(v => (
                      <button
                        key={v}
                        onClick={() => setAmount(String(v))}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${amount === String(v) ? 'bg-primary/30 text-primary' : 'glass text-muted-foreground hover:text-foreground'}`}
                      >
                        {v}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Payment Methods */}
                {paymentMethods.length > 0 && (
                  <div>
                    <Label className="text-sm mb-1.5 block">{t('طريقة الدفع', 'Payment Method')}</Label>
                    <div className="space-y-2">
                      {paymentMethods.map(method => (
                        <button
                          key={method.id}
                          onClick={() => setSelectedMethod(method.id)}
                          className={`w-full p-3 rounded-xl text-start transition-all border ${
                            selectedMethod === method.id
                              ? 'border-primary/50 bg-primary/10'
                              : 'glass border-white/10 hover:border-white/20'
                          }`}
                        >
                          <div className="font-medium text-sm">{lang === 'ar' && method.nameAr ? method.nameAr : method.name}</div>
                          <div className="text-xs text-muted-foreground mt-0.5">{method.type}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Instructions + Payment Link */}
                {selectedMethod && (() => {
                  const method = paymentMethods.find(m => m.id === selectedMethod);
                  if (!method) return null;
                  return (
                    <div className="space-y-3">
                      {/* Payment Link Button */}
                      {method.paymentLink && (
                        <a
                          href={method.paymentLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-center gap-2 w-full py-3 px-4 rounded-xl font-bold text-sm transition-all"
                          style={{
                            background: 'linear-gradient(135deg, #D4AF37 0%, #F5D76E 40%, #B8860B 70%, #8B5CF6 100%)',
                            color: '#0d0d14',
                            boxShadow: '0 0 20px rgba(212,175,55,0.4), 0 0 40px rgba(139,92,246,0.2)',
                          }}
                        >
                          <ExternalLink className="w-4 h-4" />
                          {method.linkLabel || t('انتقل للدفع الآن', 'Go to Payment')}
                        </a>
                      )}
                      {/* Instructions */}
                      {(method.instructions || method.instructionsAr || method.accountDetails) && (
                        <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-xs">
                          <div className="font-bold text-blue-400 mb-1">{t('تعليمات الدفع:', 'Payment Instructions:')}</div>
                          <div className="text-muted-foreground whitespace-pre-line">
                            {lang === 'ar' && method.instructionsAr ? method.instructionsAr : method.instructions}
                          </div>
                          {method.accountDetails && (
                            <div className="mt-2 p-2 rounded-lg bg-white/5 font-mono text-xs text-foreground whitespace-pre-line">
                              {method.accountDetails}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })()}

                <Button
                  className="w-full platform-instagram text-white border-0"
                  disabled={!amount || Number(amount) < 10 || requestDeposit.isPending}
                  onClick={() => {
                    if (!amount || Number(amount) < 10) return;
                    requestDeposit.mutate({
                      amount: Number(amount),
                      paymentMethodId: selectedMethod ?? undefined,
                    });
                  }}
                >
                  {requestDeposit.isPending ? <Loader2 className="w-4 h-4 animate-spin me-2" /> : <Plus className="w-4 h-4 me-2" />}
                  {t('إرسال طلب الإيداع', 'Submit Deposit Request')}
                </Button>
              </div>
            </motion.div>
          </div>

          {/* Right: History */}
          <div className="lg:col-span-2">
            {/* Tabs */}
            <div className="flex gap-2 mb-5">
              <button
                onClick={() => setActiveTab('transactions')}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === 'transactions' ? 'bg-primary/20 text-primary border border-primary/30' : 'glass text-muted-foreground'}`}
              >
                {t('سجل المعاملات', 'Transaction History')}
              </button>
              <button
                onClick={() => setActiveTab('deposits')}
                className={`px-5 py-2.5 rounded-xl text-sm font-medium transition-all ${activeTab === 'deposits' ? 'bg-primary/20 text-primary border border-primary/30' : 'glass text-muted-foreground'}`}
              >
                {t('طلبات الإيداع', 'Deposit Requests')}
              </button>
            </div>

            {activeTab === 'transactions' ? (
              <div className="glass-card rounded-2xl overflow-hidden">
                {transactionsQuery.isLoading ? (
                  <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">{t('لا توجد معاملات بعد', 'No transactions yet')}</div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {transactions.map((tx, i) => {
                      const config = txTypeConfig[tx.type] ?? txTypeConfig.deposit;
                      const TxIcon = config.icon;
                      const amt = Number(tx.amount);
                      return (
                        <motion.div
                          key={tx.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.03 }}
                          className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
                        >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${amt >= 0 ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                            <TxIcon className={`w-5 h-5 ${config.color}`} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium text-sm">{lang === 'ar' ? config.label : config.labelEn}</div>
                            <div className="text-xs text-muted-foreground truncate">{tx.description}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(tx.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </div>
                          </div>
                          <div className="text-end">
                            <div className={`font-bold ${amt >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {amt >= 0 ? '+' : ''}{amt.toFixed(2)} TRY
                            </div>
                            <div className="text-xs text-muted-foreground">{t('الرصيد:', 'Balance:')} {Number(tx.balanceAfter).toFixed(2)}</div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            ) : (
              <div className="glass-card rounded-2xl overflow-hidden">
                {depositsQuery.isLoading ? (
                  <div className="flex justify-center py-12"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>
                ) : deposits.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">{t('لا توجد طلبات إيداع بعد', 'No deposit requests yet')}</div>
                ) : (
                  <div className="divide-y divide-white/5">
                    {deposits.map((dep, i) => {
                      const status = depositStatusConfig[dep.status];
                      const StatusIcon = status.icon;
                      return (
                        <motion.div
                          key={dep.id}
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: i * 0.03 }}
                          className="flex items-center gap-4 p-4 hover:bg-white/5 transition-colors"
                        >
                          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                            <CreditCard className="w-5 h-5 text-primary" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm">{t('طلب إيداع', 'Deposit Request')} #{dep.id}</div>
                            <div className="text-xs text-muted-foreground">
                              {new Date(dep.createdAt).toLocaleDateString(isRTL ? 'ar-SA' : 'en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                            </div>
                          </div>
                          <div className="text-end">
                            <div className="font-bold text-green-400">+{Number(dep.amount).toFixed(2)} TRY</div>
                            <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium mt-1 ${status.color}`}>
                              <StatusIcon className="w-3 h-3" />
                              {dep.status}
                            </span>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
  );
}
