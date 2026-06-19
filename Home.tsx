import { useAuth } from "@/_core/hooks/useAuth";
import { useLanguage } from "@/contexts/LanguageContext";
import { getLoginUrl } from "@/const";
import { motion, useInView } from "framer-motion";
import { Link } from "wouter";
import {
  Zap, TrendingUp, Shield, Clock, Star, ArrowRight, ArrowLeft,
  CheckCircle2, Sparkles, BarChart3, Globe2, MessageSquare,
  Play, Instagram, Youtube
} from "lucide-react";
import AlhorLogo from "@/components/AlhorLogo";
import { useRef } from "react";

/* ── Fade Up Variant ─────────────────────────────────────────────────────── */
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: (i = 0) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.08, duration: 0.6, ease: "easeOut" as const }
  }),
};

/* ── Data ────────────────────────────────────────────────────────────────── */
const platforms = [
  { name: "Instagram", gradient: "from-purple-600 via-pink-500 to-orange-400", icon: Instagram, services: { ar: ["متابعون", "إعجابات", "مشاهدات", "تعليقات"], en: ["Followers", "Likes", "Views", "Comments"] } },
  { name: "TikTok", gradient: "from-cyan-400 to-pink-500", icon: Play, services: { ar: ["متابعون", "إعجابات", "مشاهدات", "مشاركات"], en: ["Followers", "Likes", "Views", "Shares"] } },
  { name: "YouTube", gradient: "from-red-500 to-red-700", icon: Youtube, services: { ar: ["مشتركون", "مشاهدات", "إعجابات", "تعليقات"], en: ["Subscribers", "Views", "Likes", "Comments"] } },
  { name: "Facebook", gradient: "from-blue-500 to-blue-700", icon: Globe2, services: { ar: ["متابعون", "إعجابات الصفحة", "مشاركات", "تعليقات"], en: ["Followers", "Page Likes", "Shares", "Comments"] } },
];

const featureIcons = [Zap, Shield, TrendingUp, Clock, BarChart3, MessageSquare];
const features = {
  ar: [
    { title: "تسليم فوري", desc: "تبدأ طلباتك في المعالجة خلال دقائق من التأكيد" },
    { title: "جودة مضمونة", desc: "متابعون حقيقيون وتفاعل أصيل يدوم طويلاً" },
    { title: "نتائج مضمونة", desc: "نضمن وصول طلبك بالكامل أو نعيد رصيدك" },
    { title: "دعم 24/7", desc: "فريق دعم متخصص متاح على مدار الساعة" },
    { title: "لوحة تحكم ذكية", desc: "تتبع جميع طلباتك ومعاملاتك من مكان واحد" },
    { title: "أمان تام", desc: "بياناتك محمية بأعلى معايير الأمان والتشفير" },
  ],
  en: [
    { title: "Instant Delivery", desc: "Orders start processing within minutes of confirmation" },
    { title: "Guaranteed Quality", desc: "Real followers and authentic engagement that lasts" },
    { title: "Guaranteed Results", desc: "We guarantee full delivery or refund your balance" },
    { title: "24/7 Support", desc: "Specialized support team available around the clock" },
    { title: "Smart Dashboard", desc: "Track all your orders and transactions in one place" },
    { title: "Full Security", desc: "Your data protected with highest security standards" },
  ]
};

const stats = {
  ar: [
    { value: "500K+", label: "طلب منجز" },
    { value: "50K+", label: "عميل راضٍ" },
    { value: "99.8%", label: "معدل الرضا" },
    { value: "4.9★", label: "تقييم المنصة" },
  ],
  en: [
    { value: "500K+", label: "Completed Orders" },
    { value: "50K+", label: "Happy Clients" },
    { value: "99.8%", label: "Satisfaction Rate" },
    { value: "4.9★", label: "Platform Rating" },
  ]
};

/* ── Animated Stat ───────────────────────────────────────────────────────── */
function StatCard({ value, label, delay = 0 }: { value: string; label: string; delay?: number }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={inView ? { opacity: 1, scale: 1 } : {}}
      transition={{ duration: 0.5, delay, type: "spring", stiffness: 120 }}
      className="text-center p-6 rounded-2xl"
      style={{
        background: "linear-gradient(145deg, oklch(0.12 0.018 265 / 0.8), oklch(0.09 0.012 265 / 0.9))",
        border: "1px solid oklch(0.72 0.18 75 / 0.12)",
        backdropFilter: "blur(20px)"
      }}>
      <div className="text-3xl font-black mb-1" style={{
        background: "linear-gradient(135deg, oklch(0.82 0.14 80), oklch(0.72 0.18 75))",
        WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
      }}>{value}</div>
      <div className="text-xs text-muted-foreground font-medium">{label}</div>
    </motion.div>
  );
}

/* ── Main Component ──────────────────────────────────────────────────────── */
export default function Home() {
  const { isAuthenticated } = useAuth();
  const { t, isRTL, lang } = useLanguage();
  const ArrowIcon = isRTL ? ArrowLeft : ArrowRight;

  const goldStyle = {
    background: "linear-gradient(135deg, oklch(0.82 0.14 80), oklch(0.72 0.18 75))",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
  };
  const premiumStyle = {
    background: "linear-gradient(135deg, oklch(0.82 0.14 80), oklch(0.72 0.22 295), oklch(0.74 0.20 190))",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text"
  };
  const btnStyle = {
    background: "linear-gradient(135deg, oklch(0.74 0.18 75), oklch(0.58 0.18 70))",
    color: "oklch(0.07 0.01 265)",
    boxShadow: "0 6px 30px oklch(0.72 0.18 75 / 0.4), inset 0 1px 0 oklch(1 0 0 / 0.2)"
  };

  return (
    <div className="min-h-screen overflow-x-hidden" dir={isRTL ? "rtl" : "ltr"}>

      {/* ══ NAVBAR ══════════════════════════════════════════════════════════ */}
      <nav className="fixed top-0 inset-x-0 z-50" style={{
        background: "oklch(0.07 0.01 265 / 0.88)",
        backdropFilter: "blur(24px)",
        borderBottom: "1px solid oklch(0.72 0.18 75 / 0.08)"
      }}>
        <div className="container flex items-center justify-between h-16">
          <Link href="/"><AlhorLogo size="sm" showText /></Link>
          <div className="hidden md:flex items-center gap-7">
            {[
              { label: t("الخدمات", "Services"), href: "#services" },
              { label: t("المميزات", "Features"), href: "#features" },
              { label: t("الأسعار", "Pricing"), href: "#pricing" },
            ].map(item => (
              <a key={item.href} href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors duration-200">
                {item.label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <button className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95" style={btnStyle}>
                  <Sparkles size={14} />
                  {t("لوحة التحكم", "Dashboard")}
                </button>
              </Link>
            ) : (
              <>
                <a href={getLoginUrl()} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
                  {t("تسجيل الدخول", "Login")}
                </a>
                <a href={getLoginUrl()}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-bold transition-all hover:opacity-90 active:scale-95"
                  style={btnStyle}>
                  {t("ابدأ الآن", "Get Started")}
                  <ArrowIcon size={14} />
                </a>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* ══ HERO ════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-screen flex items-center pt-16 overflow-hidden" style={{
        background: `
          radial-gradient(ellipse 80% 60% at 50% -5%, oklch(0.62 0.26 290 / 0.14) 0%, transparent 70%),
          radial-gradient(ellipse 50% 40% at 85% 15%, oklch(0.72 0.18 75 / 0.09) 0%, transparent 60%),
          radial-gradient(ellipse 40% 30% at 15% 75%, oklch(0.74 0.20 190 / 0.06) 0%, transparent 50%),
          oklch(0.07 0.01 265)
        `
      }}>
        {/* Grid overlay */}
        <div className="absolute inset-0 pointer-events-none" style={{
          backgroundImage: `linear-gradient(oklch(0.72 0.18 75 / 0.02) 1px, transparent 1px), linear-gradient(90deg, oklch(0.72 0.18 75 / 0.02) 1px, transparent 1px)`,
          backgroundSize: "60px 60px"
        }} />
        {/* Glow orbs */}
        <div className="absolute top-1/3 start-1/4 w-[500px] h-[500px] rounded-full blur-3xl pointer-events-none" style={{ background: "oklch(0.62 0.26 290 / 0.06)" }} />
        <div className="absolute bottom-1/4 end-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: "oklch(0.72 0.18 75 / 0.05)" }} />

        <div className="container relative z-10 py-24 text-center">
          {/* Badge */}
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full text-xs font-bold mb-8"
            style={{
              background: "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.1), oklch(0.62 0.26 290 / 0.1))",
              border: "1px solid oklch(0.72 0.18 75 / 0.22)",
              color: "oklch(0.82 0.14 80)"
            }}>
            <Sparkles size={12} />
            {t("منصة SMM الأولى في المنطقة", "#1 SMM Panel in the Region")}
            <Sparkles size={12} />
          </motion.div>

          {/* Headline */}
          <motion.h1 initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1, ease: "easeOut" }}
            className="text-5xl md:text-7xl font-black leading-[1.1] mb-6 tracking-tight">
            <span className="text-foreground">{t("ارفع مستوى", "Elevate Your")}</span>
            <br />
            <span style={premiumStyle}>{t("حضورك الرقمي", "Digital Presence")}</span>
            <br />
            <span className="text-foreground">{t("مع", "with")} </span>
            <span style={goldStyle}>{t("الحر", "Al-Hurr")}</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            {t(
              "أسرع منصة لخدمات التواصل الاجتماعي — متابعين، إعجابات، مشاهدات وأكثر بأسعار لا تُنافَس وجودة مضمونة.",
              "The fastest SMM services platform — followers, likes, views and more at unbeatable prices with guaranteed quality."
            )}
          </motion.p>

          {/* CTA Buttons */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <a href={getLoginUrl()}
              className="flex items-center gap-3 px-9 py-4 rounded-xl text-base font-bold transition-all hover:opacity-90 active:scale-95 group"
              style={btnStyle}>
              <Sparkles size={18} />
              {t("ابدأ مجاناً", "Start Free")}
              <ArrowIcon size={18} className="transition-transform group-hover:translate-x-1" />
            </a>
            <a href="#services"
              className="flex items-center gap-3 px-9 py-4 rounded-xl text-base font-semibold transition-all hover:bg-white/5 active:scale-95"
              style={{ border: "1px solid oklch(0.72 0.18 75 / 0.22)", color: "oklch(0.82 0.14 80)" }}>
              {t("استعرض الخدمات", "Browse Services")}
            </a>
          </motion.div>

          {/* Stats Row */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
            className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-2xl mx-auto">
            {stats[lang].map((s, i) => (
              <StatCard key={i} value={s.value} label={s.label} delay={i * 0.1} />
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══ PLATFORMS ═══════════════════════════════════════════════════════ */}
      <section id="services" className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 60% 40% at 50% 50%, oklch(0.62 0.26 290 / 0.04) 0%, transparent 70%)" }} />
        <div className="container relative">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-black mb-4" style={goldStyle}>
              {t("المنصات المدعومة", "Supported Platforms")}
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              {t("نغطي أكبر منصات التواصل الاجتماعي بخدمات متنوعة وأسعار تنافسية", "We cover the biggest social media platforms with diverse services")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {platforms.map((p, i) => (
              <motion.div key={p.name} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                className="glass-card rounded-2xl p-6 group cursor-pointer">
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${p.gradient} flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110 shadow-lg`}>
                  <p.icon size={26} color="white" strokeWidth={1.5} />
                </div>
                <h3 className="text-lg font-bold text-foreground mb-4">{p.name}</h3>
                <div className="space-y-2 mb-5">
                  {p.services[lang].map(s => (
                    <div key={s} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <CheckCircle2 size={13} style={{ color: "oklch(0.72 0.18 75)", flexShrink: 0 }} />
                      {s}
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-border">
                  <a href={getLoginUrl()} className="flex items-center gap-2 text-sm font-semibold transition-colors hover:opacity-80"
                    style={{ color: "oklch(0.72 0.18 75)" }}>
                    {t("اطلب الآن", "Order Now")}
                    <ArrowIcon size={14} />
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══ FEATURES ════════════════════════════════════════════════════════ */}
      <section id="features" className="py-24 relative">
        <div className="container">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-black mb-4">
              {t("لماذا تختار ", "Why Choose ")}<span style={goldStyle}>{t("الحر؟", "Al-Hurr?")}</span>
            </h2>
            <p className="text-muted-foreground max-w-lg mx-auto">
              {t("نقدم لك أفضل تجربة في خدمات التواصل الاجتماعي", "We provide the best experience in social media services")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features[lang].map((item, i) => {
              const Icon = featureIcons[i];
              const isGold = i % 3 === 0;
              return (
                <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                  className="glass-card rounded-2xl p-6 group">
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                    style={{
                      background: isGold ? "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.15), oklch(0.72 0.18 75 / 0.05))" : "linear-gradient(135deg, oklch(0.62 0.26 290 / 0.15), oklch(0.62 0.26 290 / 0.05))",
                      border: `1px solid ${isGold ? "oklch(0.72 0.18 75 / 0.2)" : "oklch(0.62 0.26 290 / 0.2)"}`
                    }}>
                    <Icon size={20} style={{ color: isGold ? "oklch(0.72 0.18 75)" : "oklch(0.72 0.22 295)" }} />
                  </div>
                  <h3 className="text-base font-bold text-foreground mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ══ PRICING PREVIEW ═════════════════════════════════════════════════ */}
      <section id="pricing" className="py-24 relative">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 70% 50% at 50% 50%, oklch(0.72 0.18 75 / 0.04) 0%, transparent 70%)" }} />
        <div className="container relative">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center mb-14">
            <h2 className="text-4xl font-black mb-4" style={goldStyle}>
              {t("أسعار تنافسية", "Competitive Pricing")}
            </h2>
            <p className="text-muted-foreground">
              {t("أسعار شفافة بدون رسوم خفية", "Transparent pricing with no hidden fees")}
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto mb-10">
            {[
              { platform: "Instagram", service: t("متابعون", "Followers"), price: "50 TRY", per: t("لكل 1000", "per 1,000"), gradient: "from-purple-600 via-pink-500 to-orange-400" },
              { platform: "TikTok", service: t("مشاهدات", "Views"), price: "1 TRY", per: t("لكل 10,000", "per 10,000"), gradient: "from-cyan-400 to-pink-500" },
              { platform: "YouTube", service: t("مشتركون", "Subscribers"), price: "100 TRY", per: t("لكل 1000", "per 1,000"), gradient: "from-red-500 to-red-700" },
            ].map((item, i) => (
              <motion.div key={i} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} custom={i}
                className="rounded-2xl p-6 text-center relative overflow-hidden"
                style={{
                  background: "linear-gradient(145deg, oklch(0.12 0.018 265 / 0.9), oklch(0.09 0.012 265 / 0.95))",
                  border: "1px solid oklch(0.72 0.18 75 / 0.12)"
                }}>
                <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg, transparent, oklch(0.72 0.18 75 / 0.4), transparent)" }} />
                <div className={`text-sm font-bold bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent mb-2`}>{item.platform}</div>
                <div className="text-lg font-bold text-foreground mb-3">{item.service}</div>
                <div className={`text-4xl font-black bg-gradient-to-r ${item.gradient} bg-clip-text text-transparent mb-1`}>{item.price}</div>
                <div className="text-sm text-muted-foreground">{item.per}</div>
              </motion.div>
            ))}
          </div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="text-center">
            <a href={getLoginUrl()}
              className="inline-flex items-center gap-3 px-8 py-4 rounded-xl text-base font-bold transition-all hover:opacity-90 active:scale-95"
              style={{ border: "1px solid oklch(0.72 0.18 75 / 0.3)", color: "oklch(0.82 0.14 80)", background: "oklch(0.72 0.18 75 / 0.06)" }}>
              {t("عرض جميع الأسعار", "View All Prices")}
              <ArrowIcon size={16} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* ══ CTA BANNER ══════════════════════════════════════════════════════ */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" style={{ background: "radial-gradient(ellipse 80% 60% at 50% 50%, oklch(0.72 0.18 75 / 0.06) 0%, transparent 70%)" }} />
        <div className="container relative">
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center p-14 rounded-3xl relative overflow-hidden"
            style={{
              background: "linear-gradient(145deg, oklch(0.12 0.025 270 / 0.92), oklch(0.09 0.012 265 / 0.96))",
              border: "1px solid oklch(0.72 0.18 75 / 0.22)",
              boxShadow: "0 0 80px oklch(0.72 0.18 75 / 0.08), 0 40px 100px oklch(0 0 0 / 0.5)"
            }}>
            {/* Top line */}
            <div className="absolute top-0 inset-x-0 h-px" style={{ background: "linear-gradient(90deg, transparent, oklch(0.72 0.18 75 / 0.7), transparent)" }} />

            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6"
              style={{ background: "linear-gradient(135deg, oklch(0.72 0.18 75 / 0.15), oklch(0.62 0.26 290 / 0.15))", border: "1px solid oklch(0.72 0.18 75 / 0.2)" }}>
              <Sparkles size={28} style={{ color: "oklch(0.82 0.14 80)" }} />
            </div>
            <h2 className="text-4xl font-black text-foreground mb-4">
              {t("جاهز لتعزيز حضورك الرقمي؟", "Ready to Boost Your Digital Presence?")}
            </h2>
            <p className="text-muted-foreground mb-10 text-lg">
              {t("انضم إلى آلاف العملاء الراضين وابدأ رحلتك مع الحر اليوم", "Join thousands of satisfied clients and start your journey with Al-Hurr today")}
            </p>
            <a href={getLoginUrl()}
              className="inline-flex items-center gap-3 px-10 py-4 rounded-xl text-base font-bold transition-all hover:opacity-90 active:scale-95"
              style={btnStyle}>
              <Sparkles size={18} />
              {t("ابدأ الآن مجاناً", "Get Started Free")}
              <ArrowIcon size={18} />
            </a>

            {/* Star rating */}
            <div className="flex items-center justify-center gap-1 mt-8">
              {[1,2,3,4,5].map(i => <Star key={i} size={16} fill="oklch(0.72 0.18 75)" color="oklch(0.72 0.18 75)" />)}
              <span className="text-sm font-bold ms-2" style={{ color: "oklch(0.82 0.14 80)" }}>4.9/5</span>
              <span className="text-xs text-muted-foreground ms-1">{t("من 50,000+ عميل", "from 50,000+ clients")}</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══ FOOTER ══════════════════════════════════════════════════════════ */}
      <footer style={{ borderTop: "1px solid oklch(0.72 0.18 75 / 0.08)" }} className="py-10">
        <div className="container">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <AlhorLogo size="sm" showText />
            <p className="text-sm text-muted-foreground text-center">
              {t("منصة SMM الأولى في المنطقة", "#1 SMM Panel in the Region")}
            </p>
            <p className="text-xs text-muted-foreground">
              © {new Date().getFullYear()} {t("الحر. جميع الحقوق محفوظة", "Al-Hurr. All rights reserved")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
