import { useState, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Zap, Calculator, AlertCircle, CheckCircle2, Wallet } from "lucide-react";
import { toast } from "sonner";

const platformEmoji: Record<string, string> = {
  instagram: '📸',
  tiktok: '🎵',
  facebook: '👥',
  youtube: '▶️',
};

const platformColor: Record<string, string> = {
  instagram: 'from-purple-600 via-pink-500 to-orange-400',
  tiktok: 'from-gray-800 via-cyan-400 to-pink-500',
  facebook: 'from-blue-700 to-blue-500',
  youtube: 'from-red-600 to-red-400',
};

export default function NewOrder() {
  const [location] = useLocation();
  const params = new URLSearchParams(location.split('?')[1] || '');
  const preselectedId = params.get('serviceId') ? Number(params.get('serviceId')) : undefined;

  const { isAuthenticated } = useAuth();
  const { t, isRTL, lang } = useLanguage();
  const [, navigate] = useLocation();

  const [selectedServiceId, setSelectedServiceId] = useState<string>(preselectedId ? String(preselectedId) : '');
  const [targetUrl, setTargetUrl] = useState('');
  const [quantity, setQuantity] = useState('');

  const servicesQuery = trpc.services.list.useQuery();
  const walletQuery = trpc.wallet.myBalance.useQuery(undefined, { enabled: isAuthenticated });
  const createOrder = trpc.orders.create.useMutation({
    onSuccess: (data) => {
      toast.success(t('تم إنشاء الطلب بنجاح!', 'Order created successfully!'));
      navigate('/orders');
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });

  const services = servicesQuery.data ?? [];
  const selectedService = services.find(s => s.id === Number(selectedServiceId));
  const qty = Number(quantity) || 0;
  const totalPrice = selectedService ? Math.round(Number(selectedService.pricePerUnit) * qty * 100) / 100 : 0;
  const balance = walletQuery.data?.balance ?? 0;
  const hasEnoughBalance = balance >= totalPrice && totalPrice > 0;

  const isValid =
    selectedService &&
    targetUrl.trim().length > 0 &&
    qty >= selectedService.minOrder &&
    qty <= selectedService.maxOrder &&
    hasEnoughBalance;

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

  return (
    <MainLayout>
      <div className={`container py-8 max-w-4xl ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{t('طلب جديد', 'New Order')}</h1>
          <p className="text-muted-foreground">{t('اختر الخدمة وأدخل التفاصيل', 'Choose the service and enter details')}</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-2 glass-card rounded-2xl p-6 space-y-6"
          >
            {/* Service Select */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t('اختر الخدمة', 'Select Service')}</Label>
              <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                <SelectTrigger className="glass border-white/20 h-12">
                  <SelectValue placeholder={t('اختر خدمة...', 'Choose a service...')} />
                </SelectTrigger>
                <SelectContent className="glass-strong border-white/20 max-h-80">
                  {['instagram', 'tiktok', 'facebook', 'youtube'].map(platform => {
                    const platformServices = services.filter(s => s.platform === platform);
                    if (platformServices.length === 0) return null;
                    return (
                      <div key={platform}>
                        <div className="px-3 py-2 text-xs font-bold text-muted-foreground uppercase tracking-wider border-b border-white/10">
                          {platformEmoji[platform]} {platform}
                        </div>
                        {platformServices.map(s => (
                          <SelectItem key={s.id} value={String(s.id)} className="py-3">
                            <span>{lang === 'ar' && s.nameAr ? s.nameAr : s.name}</span>
                            <span className="text-muted-foreground text-xs ms-2">({Number(s.pricePerUnit).toFixed(4)} TRY/{t('وحدة', 'unit')})</span>
                          </SelectItem>
                        ))}
                      </div>
                    );
                  })}
                </SelectContent>
              </Select>
            </div>

            {/* Service Info */}
            {selectedService && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className={`p-4 rounded-xl bg-gradient-to-r ${platformColor[selectedService.platform]} bg-opacity-10 border border-white/10`}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{platformEmoji[selectedService.platform]}</span>
                  <div>
                    <div className="font-bold">{lang === 'ar' && selectedService.nameAr ? selectedService.nameAr : selectedService.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {t('الحد الأدنى:', 'Min:')} {selectedService.minOrder.toLocaleString()} &nbsp;|&nbsp;
                      {t('الحد الأقصى:', 'Max:')} {selectedService.maxOrder.toLocaleString()}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Target URL */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t('اسم المستخدم / الرابط', 'Username / URL')}</Label>
              <Input
                value={targetUrl}
                onChange={e => setTargetUrl(e.target.value)}
                placeholder={t('أدخل اسم المستخدم أو رابط المنشور', 'Enter username or post URL')}
                className="glass border-white/20 h-12"
              />
            </div>

            {/* Quantity */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">{t('الكمية', 'Quantity')}</Label>
              <Input
                type="number"
                value={quantity}
                onChange={e => setQuantity(e.target.value)}
                placeholder={selectedService ? `${selectedService.minOrder.toLocaleString()} - ${selectedService.maxOrder.toLocaleString()}` : t('أدخل الكمية', 'Enter quantity')}
                className="glass border-white/20 h-12"
                min={selectedService?.minOrder}
                max={selectedService?.maxOrder}
              />
              {selectedService && qty > 0 && (qty < selectedService.minOrder || qty > selectedService.maxOrder) && (
                <p className="text-xs text-red-400 flex items-center gap-1">
                  <AlertCircle className="w-3 h-3" />
                  {qty < selectedService.minOrder
                    ? t(`الحد الأدنى ${selectedService.minOrder.toLocaleString()}`, `Minimum is ${selectedService.minOrder.toLocaleString()}`)
                    : t(`الحد الأقصى ${selectedService.maxOrder.toLocaleString()}`, `Maximum is ${selectedService.maxOrder.toLocaleString()}`)
                  }
                </p>
              )}
            </div>

            {/* Submit */}
            <Button
              className="w-full platform-instagram text-white border-0 h-12 text-base font-bold neon-purple"
              disabled={!isValid || createOrder.isPending}
              onClick={() => {
                if (!isValid || !selectedService) return;
                createOrder.mutate({
                  serviceId: selectedService.id,
                  targetUrl: targetUrl.trim(),
                  quantity: qty,
                });
              }}
            >
              {createOrder.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin me-2" />
              ) : (
                <Zap className="w-5 h-5 me-2" />
              )}
              {t('تأكيد الطلب', 'Confirm Order')}
            </Button>
          </motion.div>

          {/* Summary Sidebar */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-4"
          >
            {/* Balance Card */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-3">
                <Wallet className="w-5 h-5 text-primary" />
                <span className="font-bold text-sm">{t('رصيدك الحالي', 'Your Balance')}</span>
              </div>
              <div className="text-2xl font-black text-primary">{balance.toFixed(2)} TRY</div>
            </div>

            {/* Price Calculator */}
            <div className="glass-card rounded-2xl p-5">
              <div className="flex items-center gap-2 mb-4">
                <Calculator className="w-5 h-5 text-primary" />
                <span className="font-bold text-sm">{t('ملخص الطلب', 'Order Summary')}</span>
              </div>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('الخدمة', 'Service')}</span>
                  <span className="font-medium text-end max-w-[150px] truncate">
                    {selectedService ? (lang === 'ar' && selectedService.nameAr ? selectedService.nameAr : selectedService.name) : '-'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('الكمية', 'Quantity')}</span>
                  <span className="font-medium">{qty > 0 ? qty.toLocaleString() : '-'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('السعر/وحدة', 'Price/unit')}</span>
                  <span className="font-medium">{selectedService ? `${Number(selectedService.pricePerUnit).toFixed(4)} TRY` : '-'}</span>
                </div>
                <div className="border-t border-white/10 pt-3 flex justify-between">
                  <span className="font-bold">{t('الإجمالي', 'Total')}</span>
                  <span className="text-xl font-black text-primary">{totalPrice > 0 ? `${totalPrice.toFixed(2)} TRY` : '-'}</span>
                </div>
              </div>

              {totalPrice > 0 && (
                <div className={`mt-3 p-3 rounded-xl text-xs flex items-center gap-2 ${
                  hasEnoughBalance ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {hasEnoughBalance ? (
                    <><CheckCircle2 className="w-4 h-4 flex-shrink-0" />{t('رصيد كافٍ', 'Sufficient balance')}</>
                  ) : (
                    <><AlertCircle className="w-4 h-4 flex-shrink-0" />{t('رصيد غير كافٍ', 'Insufficient balance')}</>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </MainLayout>
  );
}
