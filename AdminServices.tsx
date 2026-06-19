import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { motion } from "framer-motion";
import { Package, Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

const platformEmoji: Record<string, string> = {
  instagram: '📸', tiktok: '🎵', facebook: '👥', youtube: '▶️',
};

const platformColor: Record<string, string> = {
  instagram: 'from-purple-600 via-pink-500 to-orange-400',
  tiktok: 'from-gray-800 via-cyan-400 to-pink-500',
  facebook: 'from-blue-700 to-blue-500',
  youtube: 'from-red-600 to-red-400',
};

type ServiceForm = {
  name: string; nameAr: string; platform: string; category: string;
  pricePerUnit: string; minOrder: string; maxOrder: string; isActive: boolean;
};

const emptyForm: ServiceForm = {
  name: '', nameAr: '', platform: 'instagram', category: 'followers',
  pricePerUnit: '0.05', minOrder: '1000', maxOrder: '100000', isActive: true,
};

export default function AdminServices() {
  const { user, isAuthenticated } = useAuth();
  const { t, isRTL } = useLanguage();
  const [showDialog, setShowDialog] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<ServiceForm>(emptyForm);

  const servicesQuery = trpc.services.listAll.useQuery(undefined, { enabled: isAuthenticated && user?.role === 'admin' });
  const createService = trpc.services.create.useMutation({
    onSuccess: () => { toast.success(t('تمت إضافة الخدمة', 'Service added')); setShowDialog(false); servicesQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });
  const updateService = trpc.services.update.useMutation({
    onSuccess: () => { toast.success(t('تم تحديث الخدمة', 'Service updated')); setShowDialog(false); servicesQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });
  const deleteService = trpc.services.delete.useMutation({
    onSuccess: () => { toast.success(t('تم حذف الخدمة', 'Service deleted')); servicesQuery.refetch(); },
    onError: (err) => toast.error(err.message),
  });

  if (!isAuthenticated || user?.role !== 'admin') {
    return <MainLayout><div className="flex items-center justify-center min-h-[60vh]"><p className="text-muted-foreground">{t('غير مصرح', 'Access Denied')}</p></div></MainLayout>;
  }

  const services = servicesQuery.data ?? [];

  const openCreate = () => { setEditId(null); setForm(emptyForm); setShowDialog(true); };
  const openEdit = (s: any) => {
    setEditId(s.id);
    setForm({ name: s.name, nameAr: s.nameAr ?? '', platform: s.platform, category: s.category, pricePerUnit: String(s.pricePerUnit), minOrder: String(s.minOrder), maxOrder: String(s.maxOrder), isActive: s.isActive });
    setShowDialog(true);
  };

  const handleSubmit = () => {
    const data = { ...form, pricePerUnit: form.pricePerUnit, minOrder: Number(form.minOrder), maxOrder: Number(form.maxOrder) };
    if (editId) {
      updateService.mutate({ id: editId, ...data, platform: data.platform as any });
    } else {
      createService.mutate({ ...data, platform: data.platform as any });
    }
  };

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold mb-1">{t('إدارة الخدمات', 'Manage Services')}</h1>
            <p className="text-muted-foreground text-sm">{services.length} {t('خدمة', 'services')}</p>
          </div>
          <Button onClick={openCreate} className="platform-instagram text-white border-0">
            <Plus className="w-4 h-4 me-2" />{t('إضافة خدمة', 'Add Service')}
          </Button>
        </motion.div>

        {servicesQuery.isLoading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-white/10">
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الخدمة', 'Service')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('المنصة', 'Platform')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('السعر/وحدة', 'Price/unit')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الحدود', 'Limits')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الحالة', 'Status')}</th>
                    <th className="text-start p-4 text-sm text-muted-foreground font-medium">{t('الإجراءات', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((s) => (
                    <tr key={s.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                      <td className="p-4">
                        <div className="font-medium text-sm">{s.name}</div>
                        {s.nameAr && <div className="text-xs text-muted-foreground">{s.nameAr}</div>}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-7 h-7 rounded-lg bg-gradient-to-br ${platformColor[s.platform]} flex items-center justify-center text-sm`}>
                            {platformEmoji[s.platform]}
                          </div>
                          <span className="text-sm capitalize">{s.platform}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm font-medium text-primary">{Number(s.pricePerUnit).toFixed(4)} TRY</td>
                      <td className="p-4 text-xs text-muted-foreground">
                        {s.minOrder.toLocaleString()} - {s.maxOrder.toLocaleString()}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.isActive ? 'status-completed' : 'status-cancelled'}`}>
                          {s.isActive ? t('مفعّل', 'Active') : t('معطّل', 'Inactive')}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-blue-400 hover:text-blue-300" onClick={() => openEdit(s)}>
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-400 hover:text-red-300"
                            onClick={() => { if (confirm(t('هل أنت متأكد من الحذف؟', 'Are you sure you want to delete?'))) deleteService.mutate({ id: s.id }); }}
                            disabled={deleteService.isPending}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {services.length === 0 && (
                <div className="text-center py-12 text-muted-foreground">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  {t('لا توجد خدمات', 'No services found')}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Dialog */}
        <Dialog open={showDialog} onOpenChange={setShowDialog}>
          <DialogContent className="glass-strong border-white/20 text-foreground max-w-lg">
            <DialogHeader>
              <DialogTitle>{editId ? t('تعديل الخدمة', 'Edit Service') : t('إضافة خدمة جديدة', 'Add New Service')}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs mb-1 block">{t('الاسم (إنجليزي)', 'Name (English)')}</Label>
                  <Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} className="glass border-white/20 h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">{t('الاسم (عربي)', 'Name (Arabic)')}</Label>
                  <Input value={form.nameAr} onChange={e => setForm(f => ({ ...f, nameAr: e.target.value }))} className="glass border-white/20 h-9 text-sm" dir="rtl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs mb-1 block">{t('المنصة', 'Platform')}</Label>
                  <Select value={form.platform} onValueChange={v => setForm(f => ({ ...f, platform: v }))}>
                    <SelectTrigger className="glass border-white/20 h-9 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="glass-strong border-white/20">
                      <SelectItem value="instagram">📸 Instagram</SelectItem>
                      <SelectItem value="tiktok">🎵 TikTok</SelectItem>
                      <SelectItem value="facebook">👥 Facebook</SelectItem>
                      <SelectItem value="youtube">▶️ YouTube</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs mb-1 block">{t('الفئة', 'Category')}</Label>
                  <Input value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="glass border-white/20 h-9 text-sm" placeholder="followers, likes, views..." />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <Label className="text-xs mb-1 block">{t('السعر/وحدة', 'Price/unit')}</Label>
                  <Input type="number" step="0.0001" value={form.pricePerUnit} onChange={e => setForm(f => ({ ...f, pricePerUnit: e.target.value }))} className="glass border-white/20 h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">{t('الحد الأدنى', 'Min Order')}</Label>
                  <Input type="number" value={form.minOrder} onChange={e => setForm(f => ({ ...f, minOrder: e.target.value }))} className="glass border-white/20 h-9 text-sm" />
                </div>
                <div>
                  <Label className="text-xs mb-1 block">{t('الحد الأقصى', 'Max Order')}</Label>
                  <Input type="number" value={form.maxOrder} onChange={e => setForm(f => ({ ...f, maxOrder: e.target.value }))} className="glass border-white/20 h-9 text-sm" />
                </div>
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
                disabled={createService.isPending || updateService.isPending}
              >
                {(createService.isPending || updateService.isPending) && <Loader2 className="w-4 h-4 animate-spin me-2" />}
                {editId ? t('حفظ التغييرات', 'Save Changes') : t('إضافة', 'Add')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}
