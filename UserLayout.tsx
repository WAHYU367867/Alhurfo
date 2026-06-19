import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import {
  LayoutDashboard, ShoppingCart, Wallet, Package,
  LogOut, Menu, Globe, ChevronRight, Zap,
  PlusCircle, Shield, Loader2
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import AlhorLogo from "@/components/AlhorLogo";

interface UserLayoutProps {
  children: React.ReactNode;
}

const userNavItems = [
  { href: "/dashboard", icon: LayoutDashboard, labelAr: "لوحة التحكم", labelEn: "Dashboard", exact: true },
  { href: "/services", icon: Package, labelAr: "الخدمات", labelEn: "Services" },
  { href: "/orders/new", icon: PlusCircle, labelAr: "طلب جديد", labelEn: "New Order" },
  { href: "/orders", icon: ShoppingCart, labelAr: "طلباتي", labelEn: "My Orders", exact: true },
  { href: "/wallet", icon: Wallet, labelAr: "المحفظة", labelEn: "Wallet" },
];

export default function UserLayout({ children }: UserLayoutProps) {
  const [location] = useLocation();
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { lang, setLang, t, isRTL } = useLanguage();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const walletQuery = trpc.wallet.myBalance.useQuery(undefined, { enabled: isAuthenticated });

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
          <Loader2 size={16} className="animate-spin" style={{ color: "oklch(0.72 0.18 75)" }} />
          {t("جاري التحقق من هويتك...", "Verifying your identity...")}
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

  /* ── Sidebar Content ───────────────────────────────────────────────────── */
  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-5 pb-4" style={{ borderBottom: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
        <Link href="/">
          <div className="cursor-pointer">
            <AlhorLogo size="md" showText showSubtitle subtitle={t("منصة التواصل الاجتماعي", "SMM Platform")} />
          </div>
        </Link>
      </div>

      {/* Balance Card */}
      {walletQuery.data && (
        <div className="mx-4 mt-4">
          <Link href="/wallet">
            <div className="rounded-xl p-4 cursor-pointer transition-all group relative overflow-hidden"
              style={{
                background: "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.10), oklch(0.62 0.26 290 / 0.08))",
                border: "1px solid oklch(0.72 0.18 75 / 0.18)"
              }}>
              <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg, transparent, oklch(0.72 0.18 75 / 0.5), transparent)" }} />
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground font-medium">{t("رصيدك الحالي", "Your Balance")}</span>
                <Wallet size={14} style={{ color: "oklch(0.72 0.18 75)" }} className="group-hover:scale-110 transition-transform" />
              </div>
              <div className="text-2xl font-black" style={{
                background: "linear-gradient(135deg, oklch(0.82 0.14 80), oklch(0.72 0.18 75))",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
              }}>
                {walletQuery.data.balance.toFixed(2)}
                <span className="text-sm font-normal text-muted-foreground ms-1" style={{ WebkitTextFillColor: "unset", color: "oklch(0.50 0.01 265)" }}>TRY</span>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Nav Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto mt-2">
        <p className="text-xs text-muted-foreground uppercase tracking-widest px-3 mb-3 font-bold opacity-50">
          {t("القائمة الرئيسية", "Main Menu")}
        </p>
        {userNavItems.map((item) => {
          const active = isActive(item.href, item.exact);
          return (
            <Link key={item.href} href={item.href}>
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group relative overflow-hidden"
                style={active ? {
                  background: "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.12), oklch(0.62 0.26 290 / 0.08))",
                  border: "1px solid oklch(0.72 0.18 75 / 0.2)",
                  color: "oklch(0.82 0.14 80)"
                } : {
                  color: "oklch(0.50 0.01 265)",
                  border: "1px solid transparent"
                }}>
                {active && (
                  <div className={`absolute top-1/4 bottom-1/4 ${isRTL ? "end-0" : "start-0"} w-0.5 rounded-full`}
                    style={{ background: "linear-gradient(180deg, oklch(0.82 0.14 80), oklch(0.60 0.18 70))" }} />
                )}
                <item.icon size={17} className={`flex-shrink-0 transition-transform group-hover:scale-110 ${active ? "" : "group-hover:text-foreground"}`}
                  style={active ? { color: "oklch(0.72 0.18 75)" } : {}} />
                <span className="flex-1 text-start">{t(item.labelAr, item.labelEn)}</span>
                {active && <ChevronRight size={14} style={{ color: "oklch(0.72 0.18 75)" }} className={isRTL ? "rotate-180" : ""} />}
              </button>
            </Link>
          );
        })}

        {/* Admin Link */}
        {user?.role === "admin" && (
          <div className="pt-4 mt-4" style={{ borderTop: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
            <p className="text-xs text-muted-foreground uppercase tracking-widest px-3 mb-3 font-bold opacity-50">
              {t("الإدارة", "Admin")}
            </p>
            <Link href="/admin">
              <button
                onClick={() => setSidebarOpen(false)}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 group"
                style={{ color: "oklch(0.65 0.20 50)", border: "1px solid transparent" }}>
                <Shield size={17} className="group-hover:scale-110 transition-transform" />
                <span>{t("لوحة الإدارة", "Admin Panel")}</span>
              </button>
            </Link>
          </div>
        )}
      </nav>

      {/* User Info */}
      <div className="p-4" style={{ borderTop: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
        <div className="flex items-center gap-3 rounded-xl p-3"
          style={{ background: "oklch(0.11 0.015 265)", border: "1px solid oklch(0.18 0.022 265)" }}>
          <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-bold flex-shrink-0"
            style={{ background: "linear-gradient(135deg, oklch(0.72 0.18 75), oklch(0.58 0.18 70))", color: "oklch(0.07 0.01 265)" }}>
            {user?.name?.charAt(0)?.toUpperCase() || "U"}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-semibold truncate text-foreground">{user?.name}</div>
            <div className="text-xs text-muted-foreground truncate">{user?.email || t("مستخدم", "User")}</div>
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
        style={{ background: "oklch(0.09 0.012 265)", borderInlineEnd: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="lg:hidden fixed inset-0 z-40" style={{ background: "oklch(0 0 0 / 0.7)" }}
              onClick={() => setSidebarOpen(false)} />
            <motion.aside
              initial={{ x: isRTL ? "100%" : "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? "100%" : "-100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 220 }}
              className={`lg:hidden fixed top-0 ${isRTL ? "right-0" : "left-0"} h-full w-72 z-50 overflow-hidden`}
              style={{ background: "oklch(0.09 0.012 265)", borderInlineEnd: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden sticky top-0 z-30 h-14 flex items-center px-4 gap-3"
          style={{ background: "oklch(0.09 0.012 265 / 0.9)", backdropFilter: "blur(20px)", borderBottom: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
          <button className="p-2 rounded-lg transition-colors hover:bg-white/5" onClick={() => setSidebarOpen(true)}>
            <Menu size={20} />
          </button>
          <div className="flex-1">
            <AlhorLogo size="sm" showText />
          </div>
          {walletQuery.data && (
            <Link href="/wallet">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-pointer"
                style={{ background: "oklch(0.72 0.18 75 / 0.1)", border: "1px solid oklch(0.72 0.18 75 / 0.2)" }}>
                <Wallet size={13} style={{ color: "oklch(0.72 0.18 75)" }} />
                <span className="text-xs font-bold" style={{ color: "oklch(0.82 0.14 80)" }}>{walletQuery.data.balance.toFixed(2)}</span>
              </div>
            </Link>
          )}
        </header>

        {/* Desktop Top Bar */}
        <header className="hidden lg:flex sticky top-0 z-30 h-14 items-center px-6 gap-4"
          style={{ background: "oklch(0.09 0.012 265 / 0.85)", backdropFilter: "blur(20px)", borderBottom: "1px solid oklch(0.72 0.18 75 / 0.08)" }}>
          <div className="flex-1 flex items-center gap-2 text-sm">
            <Zap size={14} style={{ color: "oklch(0.72 0.18 75)" }} />
            <span className="font-medium" style={{ color: "oklch(0.72 0.18 75)" }}>{t("لوحة المستخدم", "User Panel")}</span>
            <ChevronRight size={14} className={`text-muted-foreground ${isRTL ? "rotate-180" : ""}`} />
            <span className="text-foreground font-medium text-sm">
              {userNavItems.find(i => isActive(i.href, i.exact))
                ? t(userNavItems.find(i => isActive(i.href, i.exact))!.labelAr, userNavItems.find(i => isActive(i.href, i.exact))!.labelEn)
                : ""}
            </span>
          </div>
          <button
            onClick={() => setLang(lang === "ar" ? "en" : "ar")}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-all"
            style={{ border: "1px solid oklch(0.20 0.025 265)" }}>
            <Globe size={14} />
            {lang === "ar" ? "EN" : "عر"}
          </button>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
