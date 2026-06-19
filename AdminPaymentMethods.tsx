import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import { CreditCard, Plus, Pencil, Trash2, Loader2, Link2, ExternalLink } from "lucide-react";
import { toast } from "sonner";

type PMForm = {
  name: string; nameAr: string; type: string;
  instructions: string; instructionsAr: string; accountDetails: string;
  paymentLink: string; linkLabel: string;
  isActive: boolean;
};

const emptyForm: PMForm = {
  name: '', nameAr: '', type: 'bank_transfer',
  instructions: '', instructionsAr: '', accountDetails: '',
  paymentLink: '', linkLabel: '',
  isActive: true,
};

export default function AdminPaymentMethods() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [showDialog, setShowDialog] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<PMForm>(emptyForm);

  const methodsQuery = trpc.admin.paymentMethods.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });
  const createMethod = trpc.admin.createPaymentMethod.useMutation({
    onSuccess: () => { toast.success(t('تمت الإضافة', 'Added successfully')); setShowDialog(false); methodsQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });
  const updateMethod = trpc.admin.updatePaymentMethod.useMutation({
    onSuccess: () => { toast.success(t('تم التحديث', 'Updated successfully')); setShowDialog(false); methodsQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });
  const deleteMethod = trpc.admin.deletePaymentMethod.useMutation({
    onSuccess: () => { toast.success(t('تم الحذف', 'Deleted')); methodsQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    return <div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground">{t('غير مصرح', 'Access Denied')}</p></div>;
  }

  const methods = methodsQuery.data ?? [];

  const openCreate = () => { setEditId(null); setForm(emptyForm); setShowDialog(true); };
  const openEdit = (m: any) => {
    setEditId(m.id);
    setForm({
      name: m.name, nameAr: m.nameAr ?? '', type: m.type,
      instructions: m.instructions ?? '', instructionsAr: m.instructionsAr ?? '',
      accountDetails: m.accountDetails ?? '',
      paymentLink: m.paymentLink ?? '', linkLabel: m.linkLabel ?? '',
      isActive: m.isActive,
    });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    const payload = {
      ...form,
      paymentLink: form.paymentLink || undefined,
      linkLabel: form.linkLabel || undefined,
    };
    if (editId) {
      updateMethod.mutate({ id: editId, ...payload });
    } else {
      createMethod.mutate(payload as any);
    }
  };

  return (
    <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-1">{t('طرق الدفع', 'Payment Methods')}</h1>
          <p className="text-muted-foreground text-sm">{methods.length} {t('طريقة دفع', 'payment methods')}</p>
        </div>
        <Button onClick={openCreate} className="platform-instagram text-white border-0">
          <Plus className="w-4 h-4 me-2" />{t('إضافة طريقة', 'Add Method')}
        </Button>
      </motion.div>

      {methodsQuery.isLoading ? (
        <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methods.map((m, i) => (
            <motion.div
              key={m.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="glass-card rounded-2xl p-5"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <CreditCard className="w-5 h-5 text-primary" />
                </div>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${m.isActive ? 'status-completed' : 'status-cancelled'}`}>
                  {m.isActive ? t('مفعّل', 'Active') : t('معطّل', 'Inactive')}
                </span>
              </div>
              <h3 className="font-bold mb-0.5">{m.name}</h3>
              {m.nameAr && <p className="text-sm text-muted-foreground mb-2">{m.nameAr}</p>}
              <p className="text-xs text-muted-foreground capitalize mb-3">{m.type.replace('_', ' ')}</p>

              {/* Payment Link Badge */}
              {(m as any).paymentLink && (
                <div className="flex items-center gap-1.5 mb-3 px-2.5 py-1.5 rounded-lg text-xs font-medium"
                  style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.15), rgba(139,92,246,0.15))', border: '1px solid rgba(212,175,55,0.3)' }}>
                  <Link2 className="w-3.5 h-3.5 text-yellow-400" />
                  <span className="text-yellow-300 truncate">{(m as any).linkLabel || t('رابط دفع مفعّل', 'Payment link active')}</span>
                  <a href={(m as any).paymentLink} target="_blank" rel="noopener noreferrer" className="ms-auto text-yellow-400 hover:text-yellow-300">
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              {m.accountDetails && (
                <div className="p-2 rounded-lg bg-white/5 text-xs font-mono text-muted-foreground mb-3 line-clamp-2">
                  {m.accountDetails}
                </div>
              )}
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="flex-1 text-blue-400 hover:text-blue-300 text-xs h-8" onClick={() => openEdit(m)}>
                  <Pencil className="w-3.5 h-3.5 me-1" />{t('تعديل', 'Edit')}
                </Button>
                <Button
                  size="sm" variant="ghost" className="text-red-400 hover:text-red-300 h-8 w-8 p-0"
                  onClick={() => { if (confirm(t('هل أنت متأكد؟', 'Are you sure?'))) deleteMethod.mutate({ id: m.id }); }}
                  disabled={deleteMethod.isPending}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </motion.div>
          ))}
          {methods.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted-foreground">
              <CreditCard className="w-10 h-10 mx-auto mb-3 opacity-40" />
              {t('لا توجد طرق دفع', 'No payment methods')}
            </div>
          )}
        </div>
      )}

      {/* Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="glass-strong border-white/20 text-foreground max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editId ? t('تعديل طريقة الدفع', 'Edit Payment Method') : t('إضافة طريقة دفع', 'Add Payment Method')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs mb-1 block">{t('الاسم (إنجليزي)', 'Name (EN)')}</Label>
                <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="glass border-white/20 h-9 text-sm" />
              </div>
              <div>
                <Label className="text-xs mb-1 block">{t('الاسم (عربي)', 'Name (AR)')}</Label>
                <Input value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="glass border-white/20 h-9 text-sm" dir="rtl" />
              </div>
            </div>
            <div>
              <Label className="text-xs mb-1 block">{t('النوع', 'Type')}</Label>
              <Input value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="glass border-white/20 h-9 text-sm" placeholder="bank_transfer, crypto, etc." />
            </div>

            {/* Payment Link Section */}
            <div className="p-4 rounded-xl border space-y-3"
              style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.08), rgba(139,92,246,0.08))', borderColor: 'rgba(212,175,55,0.25)' }}>
              <div className="flex items-center gap-2 mb-1">
                <Link2 className="w-4 h-4 text-yellow-400" />
                <span className="text-sm font-semibold text-yellow-300">{t('رابط الدفع المباشر', 'Direct Payment Link')}</span>
              </div>
              <div>
                <Label className="text-xs mb-1 block text-muted-foreground">{t('رابط الدفع (URL)', 'Payment Link (URL)')}</Label>
                <Input
                  value={form.paymentLink}
                  onChange={e => setForm(f => ({ ...f, paymentLink: e.target.value }))}
                  className="glass border-white/20 h-9 text-sm"
                  placeholder="https://payment.example.com/pay"
                  dir="ltr"
                />
              </div>
              <div>
                <Label className="text-xs mb-1 block text-muted-foreground">{t('نص زر الدفع', 'Payment Button Label')}</Label>
                <Input
                  value={form.linkLabel}
                  onChange={e => setForm(f => ({ ...f, linkLabel: e.target.value }))}
                  className="glass border-white/20 h-9 text-sm"
                  placeholder={t('ادفع الآن عبر...', 'Pay now via...')}
                />
              </div>
            </div>

            <div>
              <Label className="text-xs mb-1 block">{t('التعليمات (إنجليزي)', 'Instructions (EN)')}</Label>
              <Textarea value={form.instructions} onChange={e => setForm(f => ({ ...f, instructions: e.target.value }))} className="glass border-white/20 text-sm resize-none" rows={3} />
            </div>
            <div>
              <Label className="text-xs mb-1 block">{t('التعليمات (عربي)', 'Instructions (AR)')}</Label>
              <Textarea value={form.instructionsAr} onChange={e => setForm(f => ({ ...f, instructionsAr: e.target.value }))} className="glass border-white/20 text-sm resize-none" rows={3} dir="rtl" />
            </div>
            <div>
              <Label className="text-xs mb-1 block">{t('تفاصيل الحساب', 'Account Details')}</Label>
              <Textarea value={form.accountDetails} onChange={e => setForm(f => ({ ...f, accountDetails: e.target.value }))} className="glass border-white/20 text-sm font-mono resize-none" rows={3} placeholder="IBAN, wallet address, etc." />
            </div>
            <div className="flex items-center gap-3">
              <Switch checked={form.isActive} onCheckedChange={v => setForm(f => ({ ...f, isActive: v }))} />
              <Label className="text-sm">{form.isActive ? t('مفعّل', 'Active') : t('معطّل', 'Inactive')}</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setShowDialog(false)}>{t('إلغاء', 'Cancel')}</Button>
            <Button
              className="platform-instagram text-white border-0"
              onClick={handleSubmit}
              disabled={createMethod.isPending || updateMethod.isPending}
            >
              {(createMethod.isPending || updateMethod.isPending) && <Loader2 className="w-4 h-4 animate-spin me-2" />}
              {editId ? t('حفظ', 'Save') : t('إضافة', 'Add')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
