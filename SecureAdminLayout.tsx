import { useState, useEffect } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Users, ShoppingCart, Package,
  CreditCard, Wallet, LogOut, Menu, X, Shield,
  ChevronRight, Lock, Eye, EyeOff, AlertTriangle
} from "lucide-react";
import AlhorLogo from "@/components/AlhorLogo";

// ─── Admin PIN Gate ────────────────────────────────────────────────────────────
// This is a client-side secondary PIN that adds an extra layer before the admin UI
// The real security is enforced server-side via adminProcedure (role check)
const ADMIN_PIN_KEY = "alhor_admin_pin_verified";
// PIN is loaded from environment variable VITE_ADMIN_PIN (set via project secrets)
const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN as string;

function AdminPinGate({ onVerified }: { onVerified: () => void }) {
  const { t } = useLanguage();
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [locked, setLocked] = useState(false);
  const [lockTimer, setLockTimer] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (locked && lockTimer > 0) {
      interval = setInterval(() => {
        setLockTimer(t => {
          if (t <= 1) { setLocked(false); setAttempts(0); return 0; }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [locked, lockTimer]);

  const handleVerify = () => {
    if (locked) return;
    if (pin === ADMIN_PIN) {
      sessionStorage.setItem(ADMIN_PIN_KEY, "true");
      onVerified();
    } else {
      setError(true);
      setPin("");
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      if (newAttempts >= 3) {
        setLocked(true);
        setLockTimer(30);
      }
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0d0d14 60%, #000 100%)' }}
    >
      {/* Background grid */}
      <div className="fixed inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(rgba(212,175,55,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(212,175,55,0.3) 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative w-full max-w-sm"
      >
        <div className="rounded-2xl p-8 text-center"
          style={{ background: 'rgba(255,255,255,0.04)', backdropFilter: 'blur(20px)', border: '1px solid rgba(212,175,55,0.2)', boxShadow: '0 0 60px rgba(212,175,55,0.1), 0 0 120px rgba(139,92,246,0.05)' }}>

          {/* Logo */}
          <div className="flex justify-center mb-6">
            <AlhorLogo size="lg" showText showSubtitle subtitle={t('لوحة التحكم الآمنة', 'Secure Admin Panel')} />
          </div>

          {/* Lock Icon */}
          <div className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, rgba(212,175,55,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(212,175,55,0.3)' }}>
            <Lock className="w-7 h-7 text-yellow-400" />
          </div>

          <h2 className="text-xl font-bold mb-1 text-foreground">{t('منطقة محمية', 'Protected Area')}</h2>
          <p className="text-sm text-muted-foreground mb-6">{t('أدخل رمز الوصول للمتابعة', 'Enter access code to continue')}</p>

          {locked ? (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-center">
              <AlertTriangle className="w-6 h-6 text-red-400 mx-auto mb-2" />
              <p className="text-sm text-red-400 font-medium">{t('تم قفل الوصول مؤقتاً', 'Access temporarily locked')}</p>
              <p className="text-xs text-muted-foreground mt-1">{t('إعادة المحاولة بعد', 'Retry in')} {lockTimer}s</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <Input
                  type={showPin ? "text" : "password"}
                  value={pin}
                  onChange={e => setPin(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleVerify()}
                  placeholder="••••"
                  maxLength={8}
                  className={`text-center text-xl tracking-[0.5em] h-12 transition-all ${
                    error
                      ? 'border-red-500/60 bg-red-500/10'
                      : 'border-white/20 bg-white/5'
                  }`}
                  style={{ letterSpacing: pin ? '0.5em' : 'normal' }}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPin(v => !v)}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-xs text-red-400 text-center"
                >
                  {t('رمز الوصول غير صحيح', 'Incorrect access code')}
                  {attempts > 0 && ` (${3 - attempts} ${t('محاولات متبقية', 'attempts left')})`}
                </motion.p>
              )}

              <Button
                className="w-full h-11 font-bold"
                style={{ background: 'linear-gradient(135deg, #D4AF37, #8B5CF6)', color: '#0d0d14' }}
                onClick={handleVerify}
                disabled={!pin}
              >
                <Shield className="w-4 h-4 me-2" />
                {t('دخول', 'Enter')}
              </Button>
            </div>
          )}

          <p className="text-xs text-muted-foreground mt-4 opacity-50">
            {t('هذه المنطقة محمية ومراقبة', 'This area is protected and monitored')}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Secure Admin Sidebar ──────────────────────────────────────────────────────
const navItems = [
  { href: '/secure-admin', icon: LayoutDashboard, label: 'لوحة التحكم', labelEn: 'Dashboard' },
  { href: '/secure-admin/users', icon: Users, label: 'المستخدمون', labelEn: 'Users' },
  { href: '/secure-admin/orders', icon: ShoppingCart, label: 'الطلبات', labelEn: 'Orders' },
  { href: '/secure-admin/services', icon: Package, label: 'الخدمات', labelEn: 'Services' },
  { href: '/secure-admin/deposits', icon: Wallet, label: 'الإيداعات', labelEn: 'Deposits' },
  { href: '/secure-admin/payment-methods', icon: CreditCard, label: 'طرق الدفع', labelEn: 'Payment Methods' },
];

// ─── Main Layout ───────────────────────────────────────────────────────────────
export default function SecureAdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { t, isRTL } = useLanguage();
  const [location] = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [pinVerified, setPinVerified] = useState(false);

  // Check session storage for PIN verification
  useEffect(() => {
    const verified = sessionStorage.getItem(ADMIN_PIN_KEY) === "true";
    if (verified) setPinVerified(true);
  }, []);

  // Show loading
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0d0d14 100%)' }}>
        <div className="w-8 h-8 rounded-full border-2 border-yellow-400/30 border-t-yellow-400 animate-spin" />
      </div>
    );
  }

  // Must be authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0d0d14 100%)' }}>
        <div className="text-center">
          <Shield className="w-12 h-12 text-yellow-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">{t('يجب تسجيل الدخول أولاً', 'Login Required')}</h2>
          <Link href="/">
            <Button style={{ background: 'linear-gradient(135deg, #D4AF37, #8B5CF6)', color: '#0d0d14' }}>
              {t('العودة للرئيسية', 'Go Home')}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Must be admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center"
        style={{ background: 'radial-gradient(ellipse at center, #1a0a2e 0%, #0d0d14 100%)' }}>
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">{t('غير مصرح لك بالوصول', 'Access Denied')}</h2>
          <Link href="/dashboard">
            <Button variant="ghost">{t('العودة للوحة المستخدم', 'Back to Dashboard')}</Button>
          </Link>
        </div>
      </div>
    );
  }

  // PIN Gate
  if (!pinVerified) {
    return <AdminPinGate onVerified={() => setPinVerified(true)} />;
  }

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_PIN_KEY);
    logout();
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="p-6 border-b border-white/10">
        <AlhorLogo size="md" showText showSubtitle subtitle={t('لوحة التحكم الآمنة', 'Secure Admin')} />
        <div className="mt-3 flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs"
          style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}>
          <Shield className="w-3 h-3 text-yellow-400" />
          <span className="text-yellow-400/80">{t('وضع الإدارة الآمن', 'Secure Admin Mode')}</span>
        </div>
      </div>

      {/* Nav Items */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map(item => {
          const isActive = location === item.href || (item.href !== '/secure-admin' && location.startsWith(item.href));
          return (
            <Link key={item.href} href={item.href}>
              <motion.div
                whileHover={{ x: isRTL ? -4 : 4 }}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
                  isActive
                    ? 'text-foreground font-semibold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
                style={isActive ? {
                  background: 'linear-gradient(135deg, rgba(212,175,55,0.15), rgba(139,92,246,0.15))',
                  border: '1px solid rgba(212,175,55,0.25)',
                } : {}}
              >
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-yellow-400' : ''}`} />
                <span className="text-sm">{t(item.label, item.labelEn)}</span>
                {isActive && <ChevronRight className={`w-3.5 h-3.5 ms-auto text-yellow-400 ${isRTL ? 'rotate-180' : ''}`} />}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom: User + Logout */}
      <div className="p-4 border-t border-white/10 space-y-2">
        {/* Back to user panel */}
        <Link href="/dashboard">
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-white/5 cursor-pointer transition-all">
            <LayoutDashboard className="w-4 h-4" />
            <span>{t('لوحة المستخدم', 'User Panel')}</span>
          </div>
        </Link>

        {/* Lock admin */}
        <button
          onClick={() => { sessionStorage.removeItem(ADMIN_PIN_KEY); setPinVerified(false); }}
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-yellow-400/70 hover:text-yellow-400 hover:bg-yellow-400/5 cursor-pointer transition-all w-full"
        >
          <Lock className="w-4 h-4" />
          <span>{t('قفل لوحة الإدارة', 'Lock Admin Panel')}</span>
        </button>

        {/* User info */}
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/5">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
            style={{ background: 'linear-gradient(135deg, #D4AF37, #8B5CF6)', color: '#0d0d14' }}>
            {user?.name?.[0] ?? 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-xs font-medium truncate">{user?.name}</div>
            <div className="text-[10px] text-yellow-400/70">{t('مدير', 'Admin')}</div>
          </div>
          <button onClick={handleLogout} className="text-muted-foreground hover:text-red-400 transition-colors">
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen flex ${isRTL ? 'font-cairo' : 'font-inter'}`}
      style={{ background: 'radial-gradient(ellipse at 20% 20%, #1a0a2e 0%, #0d0d14 50%, #000 100%)' }}>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 flex-shrink-0 border-e border-white/10"
        style={{ background: 'rgba(10,5,20,0.95)', backdropFilter: 'blur(20px)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 z-40 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: isRTL ? '100%' : '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: isRTL ? '100%' : '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className={`fixed top-0 ${isRTL ? 'right-0' : 'left-0'} h-full w-72 z-50 lg:hidden flex flex-col border-e border-white/10`}
              style={{ background: 'rgba(10,5,20,0.98)', backdropFilter: 'blur(20px)' }}
            >
              <button onClick={() => setSidebarOpen(false)} className="absolute top-4 end-4 text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
              <SidebarContent />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Top Bar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-white/10"
          style={{ background: 'rgba(10,5,20,0.95)', backdropFilter: 'blur(20px)' }}>
          <button onClick={() => setSidebarOpen(true)} className="text-muted-foreground hover:text-foreground">
            <Menu className="w-5 h-5" />
          </button>
          <AlhorLogo size="sm" showText />
          <div className="ms-auto flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs"
            style={{ background: 'rgba(212,175,55,0.1)', border: '1px solid rgba(212,175,55,0.2)' }}>
            <Shield className="w-3 h-3 text-yellow-400" />
            <span className="text-yellow-400/80 text-[10px]">{t('آمن', 'Secure')}</span>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-auto">
          <motion.div
            key={location}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
