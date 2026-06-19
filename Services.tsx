import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import MainLayout from "@/components/MainLayout";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { Loader2, Zap, ArrowRight } from "lucide-react";

const platforms = [
  { id: 'instagram', label: 'Instagram', emoji: '📸', color: 'from-purple-600 via-pink-500 to-orange-400', neon: 'neon-pink' },
  { id: 'tiktok', label: 'TikTok', emoji: '🎵', color: 'from-gray-800 via-cyan-400 to-pink-500', neon: 'neon-cyan' },
  { id: 'facebook', label: 'Facebook', emoji: '👥', color: 'from-blue-700 to-blue-500', neon: '' },
  { id: 'youtube', label: 'YouTube', emoji: '▶️', color: 'from-red-600 to-red-400', neon: '' },
];

export default function Services() {
  const [activePlatform, setActivePlatform] = useState<string>('instagram');
  const { isAuthenticated } = useAuth();
  const { t, isRTL, lang } = useLanguage();
  const [, navigate] = useLocation();
  const servicesQuery = trpc.services.list.useQuery();

  const services = (servicesQuery.data ?? []).filter(s => s.platform === activePlatform);
  const platform = platforms.find(p => p.id === activePlatform)!;

  return (
    <MainLayout>
      <div className={`container py-8 ${isRTL ? 'font-cairo' : 'font-inter'}`}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <h1 className="text-2xl md:text-3xl font-bold mb-2">{t('الخدمات المتاحة', 'Available Services')}</h1>
          <p className="text-muted-foreground">{t('اختر المنصة والخدمة المناسبة لك', 'Choose the platform and service that suits you')}</p>
        </motion.div>

        {/* Platform Tabs */}
        <div className="flex flex-wrap gap-3 mb-8">
          {platforms.map((p) => (
            <button
              key={p.id}
              onClick={() => setActivePlatform(p.id)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm transition-all duration-200 ${
                activePlatform === p.id
                  ? `bg-gradient-to-r ${p.color} text-white shadow-lg`
                  : 'glass text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{p.emoji}</span>
              {p.label}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        {servicesQuery.isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : services.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            {t('لا توجد خدمات متاحة حالياً', 'No services available currently')}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {services.map((service, i) => (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="glass-card rounded-2xl p-5 hover:border-primary/30 transition-all group"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${platform.color} flex items-center justify-center text-lg flex-shrink-0`}>
                    {platform.emoji}
                  </div>
                  <span className="text-xs glass px-2 py-1 rounded-full text-muted-foreground capitalize">
                    {service.category}
                  </span>
                </div>

                {/* Name */}
                <h3 className="font-bold text-base mb-1">
                  {lang === 'ar' && service.nameAr ? service.nameAr : service.name}
                </h3>
                {service.description && (
                  <p className="text-xs text-muted-foreground mb-4 line-clamp-2">
                    {lang === 'ar' && service.descriptionAr ? service.descriptionAr : service.description}
                  </p>
                )}

                {/* Price & Limits */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  <div className="glass rounded-xl p-2 text-center">
                    <div className="text-xs text-muted-foreground mb-0.5">{t('السعر/وحدة', 'Price/unit')}</div>
                    <div className="text-sm font-bold text-primary">{Number(service.pricePerUnit).toFixed(4)}</div>
                  </div>
                  <div className="glass rounded-xl p-2 text-center">
                    <div className="text-xs text-muted-foreground mb-0.5">{t('الحد الأدنى', 'Min')}</div>
                    <div className="text-sm font-bold">{service.minOrder.toLocaleString()}</div>
                  </div>
                  <div className="glass rounded-xl p-2 text-center">
                    <div className="text-xs text-muted-foreground mb-0.5">{t('الحد الأقصى', 'Max')}</div>
                    <div className="text-sm font-bold">{service.maxOrder.toLocaleString()}</div>
                  </div>
                </div>

                {/* Order Button */}
                <Button
                  className={`w-full bg-gradient-to-r ${platform.color} text-white border-0 group-hover:opacity-100 opacity-90 transition-opacity`}
                  onClick={() => {
                    if (!isAuthenticated) {
                      window.location.href = getLoginUrl();
                    } else {
                      navigate(`/orders/new?serviceId=${service.id}`);
                    }
                  }}
                >
                  <Zap className="w-4 h-4 me-2" />
                  {t('اطلب الآن', 'Order Now')}
                  <ArrowRight className="w-4 h-4 ms-auto" />
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </MainLayout>
  );
}
