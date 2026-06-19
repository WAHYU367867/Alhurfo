import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLoginUrl } from "@/const";
import {
  LayoutDashboard, ShoppingCart, Settings, LogOut,
  Menu, Globe, Users, Package, CreditCard, BarChart3,
  ChevronRight, Shield, Home, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AlhorLogo from "@/components/AlhorLogo";

interface AdminLayoutProps {
  children: React.ReactNode;
}

const adminNavItems = [
  { href: "/admin", icon: BarChart3, labelAr: "الإحصائيات", labelEn: "Statistics", exact: true },
  { href: "/admin/users", icon: Users, labelAr: "المستخدمون", labelEn: "Users" },
  { href: "/admin/orders", icon: ShoppingCart, labelAr: "الطلبات", labelEn: "Orders" },
  { href: "/admin/services", icon: Package, labelAr: "الخدمات", labelEn: "Services" },
  { href: "/admin/deposits", icon: CreditCard, labelAr: "الإيداعات", labelEn: "Deposits" },
  { href: "/admin/payment-methods", icon: Settings, labelAr: "طرق الدفع", labelEn: "Payment Methods" },
];

// Admin accent: deep crimson/gold
const ACCENT = "oklch(0.65 0.22 30)";       // rich crimson
const ACCENT_LIGHT = "oklch(0.78 0.16 45)"; // warm gold-orange
const ACCENT_BG = "oklch(0.65 0.22 30 / 0.10)";
const ACCENT_BORDER = "oklch(0.65 0.22 30 / 0.20)";

export default function AdminLayout({ children }: AdminLayoutProps) {
  const [location] = useLocation();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { lang, setLang, t, isRTL } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const isActive = (href: string, exact?: boolean) =>
    exact ? location === href : location === href || location.startsWith(href + "/");

  /* ── Enforce Login ─────────────────────────────────────────────────────── */
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = getLoginUrl();
    }
  }, [loading, isAuthenticated]);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "oklch(0.07 0.01 265)" }}>
        <AlhorLogo size="lg" showText />
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 size={16} className="animate-spin" style={{ color: ACCENT }} />
          {t("جاري التحقق من الصلاحيات...", "Verifying permissions...")}
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4" style={{ background: "oklch(0.07 0.01 265)" }}>
        <AlhorLogo size="lg" showText />
        <p className="text-muted-foreground text-sm">{t("يتم تحويلك لتسجيل الدخول...", "Redirecting to login...")}</p>
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "oklch(0.07 0.01 265)" }}>
        <div className="rounded-2xl p-10 text-center max-w-sm w-full relative overflow-hidden"
          style={{ background: "oklch(0.10 0.015 265)", border: "1px solid oklch(0.65 0.22 30 / 0.25)" }}>
          <div className="absolute top-0 inset-x-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${ACCENT}, transparent)` }} />
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5"
            style={{ background: "oklch(0.65 0.22 30 / 0.12)", border: "1px solid oklch(0.65 0.22 30 / 0.25)" }}>
            <Shield size={28} style={{ color: ACCENT }} />
          </div>
          <h2 className="text-xl font-black mb-2 text-foreground">{t("غير مصرح", "Unauthorized")}</h2>
          <p className="text-muted-foreground mb-6 text-sm">{t("ليس لديك صلاحية الوصول لهذه الصفحة", "You do not have permission to access this page")}</p>
          <Link href="/dashboard">
            <button className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95"
              style={{ background: `linear-gradient(135deg, ${ACCENT}, oklch(0.52 0.20 28))`, color: "white" }}>
              {t("العودة للوحة التحكم", "Back to Dashboard")}
            </button>
          </Link>
        </div>
      </div>
    );
  }

  /* ── Sidebar Content ───────────────────────────────────────────────────── */
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo + Admin Badge */}
      <div className="p-5 pb-4" style={{ borderBottom: `1px solid ${ACCENT_BORDER}` }}>
        <AlhorLogo size="md" showText showSubtitle subtitle={t("لوحة الإدارة", "Admin Panel")} />
        <div className="mt-3 flex items-center gap-2 px-3 py-1.5 rounded-lg w-fit"
          style={{ background: ACCENT_BG, border: `1px solid ${ACCENT_BORDER}` }}>
          <Shield size={11} style={{ color: ACCENT }} />
          <span className="text-xs font-bold" style={{ color: ACCENT_LIGHT }}>{t("صلاحيات المدير", "Admin Access")}</span>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-2">
        <p className="text-xs text-muted-foreground uppercase tracking-widest px-3 mb-3 font-bold opacity-50">
          {t("القائمة الرئيسية", "Main Menu")}
        </p>
        {adminNavItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href}>
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden"
                style={active ? {
                  background: `linear-gradient(135deg, ${ACCENT_BG}, oklch(0.65 0.22 30 / 0.05))`,
                  border: `1px solid ${ACCENT_BORDER}`,
                  color: ACCENT_LIGHT
                } : {
                  color: "oklch(0.50 0.01 265)",
                  border: "1px solid transparent"
                }}>
                {active && (
                  <div className={`absolute top-1/4 bottom-1/4 ${isRTL ? "end-0" : "start-0"} w-0.5 rounded-full`}
                    style={{ background: `linear-gradient(180deg, ${ACCENT_LIGHT}, ${ACCENT})` }} />
                )}
                <item.icon size={17} className={`flex-shrink-0 transition-transform group-hover:scale-110`}
                  style={active ? { color: ACCENT } : {}} />
                <span className="flex-1 text-start">{t(item.labelAr, item.labelEn)}</span>
                {active && <ChevronRight size={14} style={{ color: ACCENT }} className={isRTL ? "rotate-180" : ""} />}
              </button>
            </Link>
          );
        })}

        {/* Quick Links */}
        <div className="pt-4 mt-4" style={{ borderTop: `1px solid ${ACCENT_BORDER}` }}>
          <p className="text-xs text-muted-foreground uppercase tracking-widest px-3 mb-3 font-bold opacity-50">
            {t("روابط سريعة", "Quick Links")}
          </p>
          <Link href="/dashboard">
            <button
              onClick={() => setSidebarOpen(false)}
              className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
              style={{ color: "oklch(0.50 0.01 265)", border: "1px solid transparent" }}>
              <Home size={17} className="group-hover:scale-110 transition-transform" />
              <span>{t("لوحة المستخدم", "User Panel")}</span>
            </button>
          </Link>
        </div>
      </nav>

      {/* User Info */}
      <div className="p-4" style={{ borderTop: `1px solid ${ACCENT_BORDER}` }}>
        <div className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: "oklch(0.11 0.015 265)", border: "1px solid oklch(0.18 0.022 265)" }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: `linear-gradient(135deg, ${ACCENT}, oklch(0.52 0.20 28))`, color: "white" }}>
            {user?.name?.charAt(0)?.toUpperCase() || "A"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate text-foreground">{user?.name}</div>
            <div className="text-xs font-medium" style={{ color: ACCENT_LIGHT }}>{t("مدير النظام", "System Admin")}</div>
          </div>
          <button onClick={() => logout()} className="text-muted-foreground hover:text-red-400 transition-colors p-1.5 rounded-lg hover:bg-red-500/10"
            title={t("تسجيل الخروج", "Logout")}>
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex" style={{ background: "oklch(0.07 0.01 265)" }} dir={isRTL ? "rtl" : "ltr"}>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 sticky top-0 h-screen overflow-hidden"
        style={{ background: "oklch(0.085 0.014 265)", borderInlineEnd: `1px solid ${ACCENT_BORDER}` }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40" style={{ background: "oklch(0 0 0 / 0.75)" }}
              onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: isRTL ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className={`lg:hidden fixed top-0 ${isRTL ? "right-0" : "left-0"} h-full w-72 z-50 overflow-hidden`}
              style={{ background: "oklch(0.085 0.014 265)", borderInlineEnd: `1px solid ${ACCENT_BORDER}` }}>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-14 flex items-center px-4 lg:px-6 gap-4"
          style={{ background: "oklch(0.085 0.014 265 / 0.9)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${ACCENT_BORDER}` }}>
          <button className="lg:hidden p-2 rounded-lg transition-colors hover:bg-white/5" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>

          <div className="flex-1 flex items-center gap-2 text-sm">
            <Shield size={14} style={{ color: ACCENT }} />
            <span className="font-medium" style={{ color: ACCENT_LIGHT }}>{t("لوحة الإدارة", "Admin Panel")}</span>
            <ChevronRight size={14} className={`text-muted-foreground ${isRTL ? "rotate-180" : ""}`} />
            <span className="text-foreground font-medium">
              {adminNavItems.find(i => isActive(i.href, i.exact))
                ? t(adminNavItems.find(i => isActive(i.href, i.exact))!.labelAr, adminNavItems.find(i => isActive(i.href, i.exact))!.labelEn)
                : t("الإدارة", "Admin")}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setLang(lang === "ar" ? "en" : "ar")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-all"
              style={{ border: "1px solid oklch(0.20 0.025 265)" }}>
              <Globe size={14} />
              {lang === "ar" ? "EN" : "عر"}
            </button>
            <Link href="/dashboard">
              <button className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:opacity-80"
                style={{ background: ACCENT_BG, border: `1px solid ${ACCENT_BORDER}`, color: ACCENT_LIGHT }}>
                <Home size={14} />
                {t("لوحة المستخدم", "User Panel")}
              </button>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
