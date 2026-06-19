import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { trpc } from "@/lib/trpc";
import { getLoginUrl } from "@/const";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard, ShoppingCart, Wallet, Settings, LogOut,
  Menu, X, Globe, ChevronDown, Zap, Users, Package, CreditCard, BarChart3
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";

interface MainLayoutProps {
  children: React.ReactNode;
}

export default function MainLayout({ children }: MainLayoutProps) {
  const [location] = useLocation();
  const { user, isAuthenticated, logout } = useAuth();
  const { lang, setLang, t, isRTL } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);
  const walletQuery = trpc.wallet.myBalance.useQuery(undefined, { enabled: isAuthenticated });

  const navItems = [
    { href: '/dashboard', icon: LayoutDashboard, label: t('لوحة التحكم', 'Dashboard') },
    { href: '/services', icon: Package, label: t('الخدمات', 'Services') },
    { href: '/orders', icon: ShoppingCart, label: t('طلباتي', 'My Orders') },
    { href: '/wallet', icon: Wallet, label: t('المحفظة', 'Wallet') },
  ];

  const adminItems = [
    { href: '/admin', icon: BarChart3, label: t('الإحصائيات', 'Stats') },
    { href: '/admin/users', icon: Users, label: t('المستخدمون', 'Users') },
    { href: '/admin/orders', icon: ShoppingCart, label: t('الطلبات', 'Orders') },
    { href: '/admin/services', icon: Package, label: t('الخدمات', 'Services') },
    { href: '/admin/deposits', icon: CreditCard, label: t('الإيداعات', 'Deposits') },
    { href: '/admin/payment-methods', icon: Settings, label: t('طرق الدفع', 'Payment Methods') },
  ];

  const isAdmin = user?.role === 'admin';

  return (
    <div className={`min-h-screen flex flex-col ${isRTL ? 'font-cairo' : 'font-inter'}`}>
      {/* Top Navigation */}
      <nav className="glass sticky top-0 z-50 border-b border-white/10">
        <div className="container">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/">
              <div className="flex items-center gap-2 cursor-pointer group">
                <div className="w-8 h-8 rounded-lg platform-instagram flex items-center justify-center pulse-glow">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold gradient-text">SocialBoost</span>
              </div>
            </Link>

            {/* Desktop Nav */}
            {isAuthenticated && (
              <div className="hidden md:flex items-center gap-1">
                {navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <button
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        location === item.href
                          ? 'bg-primary/20 text-primary neon-purple'
                          : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                      }`}
                    >
                      <item.icon className="w-4 h-4" />
                      {item.label}
                    </button>
                  </Link>
                ))}
                {isAdmin && (
                  <div className="flex items-center gap-1 border-r border-white/10 pr-2 mr-2">
                    {adminItems.slice(0, 3).map((item) => (
                      <Link key={item.href} href={item.href}>
                        <button
                          className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                            location === item.href
                              ? 'bg-purple-500/20 text-purple-400'
                              : 'text-purple-400/60 hover:text-purple-400 hover:bg-purple-500/10'
                          }`}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </button>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Balance */}
              {isAuthenticated && walletQuery.data && (
                <Link href="/wallet">
                  <div className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-lg cursor-pointer hover:border-primary/40 transition-all">
                    <Wallet className="w-4 h-4 text-primary" />
                    <span className="text-sm font-semibold text-primary">
                      {walletQuery.data.balance.toFixed(2)} TRY
                    </span>
                  </div>
                </Link>
              )}

              {/* Language Toggle */}
              <button
                onClick={() => setLang(lang === 'ar' ? 'en' : 'ar')}
                className="flex items-center gap-1.5 glass px-3 py-1.5 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground transition-all"
              >
                <Globe className="w-4 h-4" />
                {lang === 'ar' ? 'EN' : 'عر'}
              </button>

              {/* Auth Buttons */}
              {isAuthenticated ? (
                <div className="flex items-center gap-2">
                  <div className="hidden sm:flex items-center gap-2 glass px-3 py-1.5 rounded-lg">
                    <div className="w-6 h-6 rounded-full platform-instagram flex items-center justify-center text-xs text-white font-bold">
                      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-sm text-muted-foreground max-w-[100px] truncate">{user?.name}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => logout()}
                    className="text-muted-foreground hover:text-red-400"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  size="sm"
                  onClick={() => window.location.href = getLoginUrl()}
                  className="platform-instagram text-white border-0 neon-purple"
                >
                  {t('تسجيل الدخول', 'Login')}
                </Button>
              )}

              {/* Mobile Menu Toggle */}
              <button
                className="md:hidden glass p-2 rounded-lg"
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden border-t border-white/10"
            >
              <div className="container py-4 flex flex-col gap-1">
                {isAuthenticated && navItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <button
                      onClick={() => setMobileOpen(false)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                        location === item.href ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:bg-white/5'
                      }`}
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  </Link>
                ))}
                {isAdmin && adminItems.map((item) => (
                  <Link key={item.href} href={item.href}>
                    <button
                      onClick={() => setMobileOpen(false)}
                      className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-purple-400/70 hover:bg-purple-500/10 transition-all"
                    >
                      <item.icon className="w-5 h-5" />
                      {item.label}
                    </button>
                  </Link>
                ))}
                {isAuthenticated && walletQuery.data && (
                  <div className="flex items-center gap-2 px-4 py-3 glass rounded-lg mt-2">
                    <Wallet className="w-5 h-5 text-primary" />
                    <span className="text-sm font-semibold text-primary">{walletQuery.data.balance.toFixed(2)} TRY</span>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="glass border-t border-white/10 py-6 mt-auto">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© 2024 SocialBoost. {t('جميع الحقوق محفوظة', 'All rights reserved.')}</p>
        </div>
      </footer>
    </div>
  );
}
