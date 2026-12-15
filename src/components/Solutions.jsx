import { useRef, useState, useMemo, useEffect, lazy, Suspense } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useSearchParams } from 'react-router-dom';
import { FiArrowRight, FiHeart, FiCreditCard, FiCpu, FiCheckCircle, FiArrowLeft, FiWifi, FiArrowUpRight } from 'react-icons/fi';
import { products, divisions } from '../data/content';
import { isSectionVisible } from '../lib/sections';
import { useLanguage } from '../context/LanguageContext';
import Picture from '../components/Picture';
import { scrollBehavior } from '../utils/motion';
import CtaSection from './CtaSection';

const ProductShowcase = lazy(() => import('./ProductShowcase'));
const MedicalShowcase = lazy(() => import('./MedicalShowcase'));
const NeuroShowcase = lazy(() => import('./NeuroShowcase'));
const IoTShowcase = lazy(() => import('./IoTShowcase'));
const AutomotiveShowcase = lazy(() => import('./AutomotiveShowcase'));

const divisionIcons = {
  neuro: FiCpu,
  medical: FiHeart,
  fintech: FiCreditCard,
  automotive: FiCpu,
  iot: FiWifi,
};

const divisionColors = {
  neuro: { accent: '#10b981', gradient: 'from-emerald-500 to-teal-600', light: 'bg-emerald-50', ring: 'ring-emerald-200' },
  medical: { accent: '#06b6d4', gradient: 'from-cyan-500 to-blue-600', light: 'bg-cyan-50', ring: 'ring-cyan-200' },
  fintech: { accent: '#8b5cf6', gradient: 'from-violet-500 to-purple-600', light: 'bg-violet-50', ring: 'ring-violet-200' },
  automotive: { accent: '#f59e0b', gradient: 'from-amber-500 to-orange-600', light: 'bg-amber-50', ring: 'ring-amber-200' },
  iot: { accent: '#0891b2', gradient: 'from-cyan-500 to-teal-600', light: 'bg-cyan-50', ring: 'ring-cyan-200' },
};

const categoryColorMap = {
  'Neuro Rehab Devices': { bar: 'from-emerald-500 to-teal-600', bg: 'from-emerald-50 to-teal-50/30', border: 'border-emerald-200', iconBg: 'from-emerald-500 to-teal-600' },
  'Medical': { bar: 'from-cyan-500 to-blue-600', bg: 'from-cyan-50 to-blue-50/30', border: 'border-cyan-200', iconBg: 'from-cyan-500 to-blue-600' },
  'Fintech': { bar: 'from-violet-500 to-purple-600', bg: 'from-violet-50 to-purple-50/30', border: 'border-violet-200', iconBg: 'from-violet-500 to-purple-600' },
  'Automotive': { bar: 'from-amber-500 to-orange-600', bg: 'from-amber-50 to-orange-50/30', border: 'border-amber-200', iconBg: 'from-amber-500 to-orange-600' },
  'IoT': { bar: 'from-cyan-500 to-blue-600', bg: 'from-cyan-50 to-blue-50/30', border: 'border-cyan-200', iconBg: 'from-cyan-500 to-blue-600' },
};

function HeroBanner({ onSelect }) {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  if (!isSectionVisible('solutions', 'hero')) return null;

  const divisionsList = [
    { label: 'Medical', color: '#06b6d4', initial: 'M' },
    { label: 'Fintech', color: '#8b5cf6', initial: 'F' },
    { label: 'Neuro', color: '#10b981', initial: 'N' },
    { label: 'Automotive', color: '#f59e0b', initial: 'A' },
    { label: 'IoT', color: '#0891b2', initial: 'I' },
  ];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-3xl mb-8"
    >
      {/* Background image */}
      <Picture sizes="100vw" loading="lazy" decoding="async"
        src="/images/backgrounds/gpsgatewaybackground.webp"
        alt="GPS Gateway Background"
        width="1920"
        height="600"
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="relative z-10 flex flex-col lg:flex-row items-center">
        {/* Left Content */}
        <div className="flex-1 p-8 md:p-12 lg:p-14">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black font-display text-white leading-[1.1] tracking-tight mb-5 drop-shadow-lg">
              {t('solutions.heroTitle')}
            </h1>
            <p className="text-sm md:text-base text-white/90 leading-relaxed max-w-md mb-8 drop-shadow-md">
              {t('solutions.heroDesc')}
            </p>
            <div className="flex items-center gap-4 mb-8">
              <button
                onClick={() => onSelect(divisions[0])}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition-all shadow-lg shadow-blue-600/20 hover:shadow-xl hover:shadow-blue-600/30"
              >
                {t('solutions.exploreProducts')}
              </button>
              <button
                onClick={() => document.getElementById('categories')?.scrollIntoView({ behavior: scrollBehavior() })}
                className="inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-blue-200 transition-colors drop-shadow-md"
              >
                See More
                <FiArrowUpRight className="w-4 h-4" />
              </button>
            </div>
            {/* Trust badges */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex -space-x-2 shrink-0">
                {divisionsList.map((d, i) => (
                  <div key={i} className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white shrink-0" style={{ backgroundColor: d.color }}>
                    {d.initial}
                  </div>
                ))}
              </div>
              <p className="text-xs text-white/90 leading-tight drop-shadow-md">
                <span className="font-semibold text-white">{t('solutions.heroTrusted')}.</span><br />
                {t('solutions.heroTrustedDesc')}
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

function CategoryCard({ division, onSelect, index }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-30px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      onClick={() => onSelect(division)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(division); } }}
      tabIndex={0}
      role="button"
      aria-label={`View ${division.title} solutions`}
      className="cursor-pointer group"
    >
      {/* Image Container */}
      <div className="relative rounded-3xl bg-slate-100/80 aspect-[4/3] mb-4 overflow-hidden group-hover:bg-slate-200/60 transition-colors duration-300">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,0.18),transparent_65%)]" />
        <Picture sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 20vw" loading="lazy" decoding="async"
          src={division.products[0].image}
          alt={division.products[0].name}
          className="relative z-10 w-full h-full object-cover object-center group-hover:scale-110 transition-transform duration-500 ease-out"
        />
      </div>
      {/* Text */}
      <h3 className="text-sm font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">
        {division.title}
      </h3>
      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
        {division.subtitle}
      </p>
    </motion.div>
  );
}

function FeaturesSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  if (!isSectionVisible('solutions', 'features')) return null;

  const features = [
    {
      title: 'GPS Gateway',
      desc: 'Reliable tracking and connectivity for industrial and logistics applications.',
      image: '/images/products/gps-gateway.webp',
      icon: FiWifi,
    },
    {
      title: 'Bharat Pay Solutions',
      desc: 'Secure payment terminals powering digital transactions across India.',
      image: '/images/products/bharatpay-m.webp',
      icon: FiCreditCard,
    },
    {
      title: 'MedStim Neuro Devices',
      desc: 'Advanced neurostimulation therapy for accelerated recovery.',
      image: '/images/products/medstim-neuro-devices.webp',
      icon: FiCpu,
    },
    {
      title: 'Smart Lock Systems',
      desc: 'Connected IoT locks with BLE/WiFi and cloud integration.',
      image: '/images/products/iot-smaart-lock.webp',
      icon: FiWifi,
    },
  ];

  return (
    <section ref={ref} className="py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="mb-8"
      >
        <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-2">Features</p>
        <h2 className="text-2xl md:text-3xl font-black font-display text-slate-900 mb-2 leading-tight">
          Electronics for the Future: Innovations
        </h2>
        <p className="text-sm text-slate-500 max-w-md">
          Discover the cutting-edge innovations of tomorrow in one place.
        </p>
      </motion.div>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left - Large card (GPS Gateway) */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl bg-slate-900 md:row-span-2 group cursor-pointer"
        >
          <Picture sizes="(max-width: 767px) 100vw, 50vw" loading="lazy" decoding="async"
            src={features[0].image}
            alt={features[0].title}
            className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-all duration-700"
          />
          <div className="relative z-10 h-full flex flex-col justify-between p-5 md:p-6 min-h-[300px] md:min-h-[420px]">
            <div className="w-7 h-7 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
              {(() => { const Icon = features[0].icon; return <Icon className="w-3.5 h-3.5 text-white" />; })()}
            </div>
            <div>
              <h3 className="text-sm md:text-base font-bold text-white mb-1">{features[0].title}</h3>
              <p className="text-[11px] text-white/70 leading-relaxed">{features[0].desc}</p>
            </div>
          </div>
        </motion.div>

        {/* Right Side - 3 cards stacked */}
        <div className="flex flex-col gap-4">
          {/* Bharat Pay */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative overflow-hidden rounded-2xl bg-slate-900 group cursor-pointer h-[160px]"
          >
            <Picture sizes="(max-width: 767px) 100vw, 50vw" loading="lazy" decoding="async"
              src={features[1].image}
              alt={features[1].title}
              className="absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-all duration-700"
            />
            <div className="relative z-10 h-full flex flex-col justify-between p-5">
              <div className="w-7 h-7 rounded-lg bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                {(() => { const Icon = features[1].icon; return <Icon className="w-3.5 h-3.5 text-white" />; })()}
              </div>
              <div>
                <h3 className="text-xs font-bold text-white mb-0.5">{features[1].title}</h3>
                <p className="text-xs text-white/70">{features[1].desc}</p>
              </div>
            </div>
          </motion.div>

          {/* Bottom two cards side by side */}
          <div className="grid grid-cols-2 gap-4">
            {features.slice(2).map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.3 + index * 0.1 }}
                className="relative overflow-hidden rounded-2xl bg-slate-900 group cursor-pointer h-[240px]"
              >
                {feature.image && (
                  <Picture sizes="(max-width: 767px) 50vw, 25vw" loading="lazy" decoding="async"
                    src={feature.image}
                    alt={feature.title}
                    className={`absolute inset-0 w-full h-full object-cover opacity-50 group-hover:opacity-60 transition-all duration-700 ${feature.title === 'MedStim Neuro Devices' ? 'scale-110' : ''}`}
                  />
                )}
                <div className="relative z-10 h-full flex flex-col justify-between p-4">
                  <div className="w-6 h-6 rounded-md bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    {(() => { const Icon = feature.icon; return <Icon className="w-3 h-3 text-white" />; })()}
                  </div>
                  <div>
                    <h3 className="text-[11px] font-bold text-white mb-0.5">{feature.title}</h3>
                    <p className="text-xs text-white/70 leading-relaxed">{feature.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatsSection() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  if (!isSectionVisible('solutions', 'stats')) return null;

  const stats = [
    { value: '2016', label: 'Founded' },
    { value: '600+', label: 'Engineers' },
    { value: '10+', label: 'Countries' },
    { value: '500K+', label: 'Units/Month' },
    { value: '150K', label: 'sq.ft Facility' },
    { value: '4', label: 'SMT Lines' },
  ];

  return (
    <section ref={ref} className="py-12 md:py-16">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.6 }}
        className="rounded-3xl bg-slate-900 overflow-hidden"
      >
        <div className="relative z-10 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + index * 0.08 }}
              className="p-6 md:p-8 text-center border-r border-white/10 last:border-r-0"
            >
              <div className="text-2xl md:text-3xl font-black font-display text-white mb-1">
                {stat.value}
              </div>
              <div className="text-xs md:text-sm text-white/60 font-medium">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}

function ProductCard({ product, index }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const colors = categoryColorMap[product.category];

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
      transition={{ duration: 0.5, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      className="group"
    >
      <div className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/60 hover:border-slate-300 transition-all duration-500 hover:shadow-xl hover:shadow-blue-100/40">
        <div className="relative h-48 lg:h-56 overflow-hidden bg-white">
          <div className={index % 2 === 1 ? 'absolute inset-0 bg-[radial-gradient(circle_at_70%_45%,rgba(59,130,246,0.22),transparent_62%)]' : 'absolute inset-0 bg-[radial-gradient(circle_at_30%_45%,rgba(59,130,246,0.22),transparent_62%)]'} />
          <span className="absolute top-1 right-4 text-[3rem] lg:text-[3.5rem] font-black text-slate-200/90 leading-none select-none z-10 pointer-events-none">
            {String(index + 1).padStart(2, '0')}
          </span>
          <Picture sizes="(max-width: 639px) 50vw, (max-width: 1023px) 34vw, 25vw" loading="lazy" decoding="async"
            src={product.image}
            alt={product.title}
            className="relative z-10 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
          />
        </div>
        <div className="p-4">
          <h3 className="text-base font-bold text-slate-900 mb-1 group-hover:text-blue-600 transition-colors">{product.title}</h3>
          <p className="text-xs text-slate-500 mb-3 line-clamp-2 leading-relaxed">{product.description}</p>
          <div className="flex flex-wrap gap-1.5">
            {product.features.slice(0, 2).map((f) => (
              <span key={f} className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-blue-50/70 px-2.5 py-1 text-[11px] font-semibold text-blue-700">
                <FiCheckCircle className="w-3 h-3 shrink-0" />
                {f}
              </span>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Solutions() {
  const { t } = useLanguage();
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [searchParams, setSearchParams] = useSearchParams();
  const specificProductId = searchParams.get('product');
  const categoryParam = searchParams.get('category');

  const initialDivision = useMemo(() => {
    if (specificProductId) {
      const product = products.find(p => p.id === specificProductId);
      if (product) {
        const division = divisions.find(d => d.title === product.category);
        if (division) return division;
        return divisions[0];
      }
    }
    if (categoryParam) {
      return divisions.find(d => d.title === categoryParam) || null;
    }
    return null;
  }, [specificProductId, categoryParam]);

  const [selectedDivision, setSelectedDivision] = useState(initialDivision);

  useEffect(() => {
    setSelectedDivision(initialDivision);
  }, [initialDivision]);

  const handleBack = () => {
    setSelectedDivision(null);
    setSearchParams({}, { replace: true });
  };

  useEffect(() => {
    if (selectedDivision) {
      const isFullPageShowcase = ['fintech', 'medical', 'neuro', 'iot'].includes(selectedDivision.id);
      const el = document.getElementById('solutions');
      if (isFullPageShowcase) {
        const timer = setTimeout(() => {
          window.scrollTo({ top: 0, behavior: scrollBehavior() });
        }, 350);
        return () => clearTimeout(timer);
      }
      if (el) {
        const y = el.getBoundingClientRect().top + window.pageYOffset - 80;
        window.scrollTo({ top: y, behavior: scrollBehavior() });
      }
    }
  }, [selectedDivision]);

  const divisionProducts = useMemo(() => {
    if (!selectedDivision) return [];
    if (specificProductId) {
      const product = products.find(p => p.id === specificProductId);
      if (product) return [product];
    }
    return products.filter(p => p.category === selectedDivision.title);
  }, [selectedDivision, specificProductId]);

  const isFintechSelected = selectedDivision?.id === 'fintech';
  const isMedicalSelected = selectedDivision?.id === 'medical';
  const isNeuroSelected = selectedDivision?.id === 'neuro';
  const isIoTSelected = selectedDivision?.id === 'iot';
  const isAutomotiveSelected = selectedDivision?.id === 'automotive';
  const isSpecialDivision = isFintechSelected || isMedicalSelected || isNeuroSelected || isIoTSelected || isAutomotiveSelected;
  const showHero = isSectionVisible('solutions', 'hero');
  const showDivisions = isSectionVisible('solutions', 'divisions');
  const showFeatures = isSectionVisible('solutions', 'features');
  const showCta = isSectionVisible('solutions', 'cta');
  const showMainSection = selectedDivision || showHero || showDivisions || showFeatures;

  return (
    <>
    {showMainSection && (
    <section id="solutions" className={`relative ${isSpecialDivision ? 'p-0 m-0' : 'bg-white py-16 md:py-24'}`}>
      <div ref={ref} className={`${isSpecialDivision ? 'p-0 m-0 w-full' : 'mx-auto px-4 sm:px-6 lg:px-8'}`}>

        <AnimatePresence mode="wait">
          {!selectedDivision ? (
            <motion.div
              key="main"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Hero Banner */}
              <HeroBanner onSelect={setSelectedDivision} />

              {showDivisions && (
                <>
                  {/* Centered Title */}
                  <div id="categories" className="text-center mb-12 mt-12 scroll-mt-20">
                    <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider mb-3">OUR PRODUCTS</p>
                    <h2 className="text-3xl md:text-4xl font-black font-display text-slate-900 mb-3 leading-tight">
                      End-to-End Solutions for Global Brands
                    </h2>
                    <p className="text-sm text-slate-500 max-w-md mx-auto">
                      Explore our comprehensive range of electronics and manufacturing solutions across 5 verticals.
                    </p>
                  </div>

                  {/* Category Cards - Full Images with Details Below */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5 mb-12">
                    {divisions.map((division, index) => (
                      <motion.div
                        key={division.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={isInView ? { opacity: 1, y: 0 } : {}}
                        transition={{ duration: 0.4, delay: 0.1 + index * 0.08 }}
                        className="h-full"
                      >
                        <div
                          onClick={() => setSelectedDivision(division)}
                          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setSelectedDivision(division); } }}
                          tabIndex={0}
                          role="button"
                          aria-label={`View ${division.title} solutions`}
                          className="group h-full flex flex-col rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-blue-200 hover:shadow-xl transition-all duration-500 cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                          {/* Full Image */}
                          <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-slate-50 to-slate-100">
                            <Picture sizes="(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 20vw"
                              src={division.products[0]?.image}
                              alt={division.title}
                              loading="lazy"
                              className="w-full h-full object-cover object-center"
                            />
                          </div>

                          {/* Details Below Image */}
                          <div className="p-4 border-t border-slate-100 flex-1">
                            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider block mb-1">{division.category || 'Division'}</span>
                            <h4 className="text-sm font-bold text-slate-900 mb-1 leading-tight">{division.title}</h4>
                            <p className="text-[11px] text-slate-500 leading-snug">{division.subtitle}</p>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </>
              )}

              {/* Features Section */}
              <FeaturesSection />
            </motion.div>
          ) : selectedDivision?.id === 'fintech' ? (
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <ProductShowcase
                key="fintech-showcase"
                onBack={handleBack}
              />
            </Suspense>
          ) : selectedDivision?.id === 'medical' ? (
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <MedicalShowcase
                key="medical-showcase"
                onBack={handleBack}
              />
            </Suspense>
          ) : selectedDivision?.id === 'neuro' ? (
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <NeuroShowcase
                key="neuro-showcase"
                onBack={handleBack}
              />
            </Suspense>
          ) : selectedDivision?.id === 'iot' ? (
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <IoTShowcase
                key="iot-showcase"
                onBack={handleBack}
              />
            </Suspense>
          ) : selectedDivision?.id === 'automotive' ? (
            <Suspense fallback={<div className="flex items-center justify-center py-20"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>}>
              <AutomotiveShowcase
                key="automotive-showcase"
                onBack={handleBack}
              />
            </Suspense>
          ) : (
            <motion.div
              key="products"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {/* Back */}
            <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  onClick={handleBack}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-600 bg-white border border-slate-200 rounded-full hover:border-slate-300 hover:text-slate-900 transition-all shadow-sm hover:shadow-md"
                >
                  <FiArrowLeft className="w-4 h-4" />
                  {t('solutions.allDivisions')}
                </button>
                <div className="h-px flex-1 bg-gradient-to-r from-slate-200 to-transparent" />
              </div>

              {/* Division Info */}
              <div className="mb-8 p-5 md:p-6 rounded-2xl bg-slate-100/60 border border-slate-200/60">
                <div className="flex items-center gap-4">
                  <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${divisionColors[selectedDivision.id]?.gradient || 'from-slate-400 to-slate-500'} flex items-center justify-center shadow-lg`}>
                    {(() => {
                      const DivIcon = divisionIcons[selectedDivision.id];
                      return DivIcon ? <DivIcon className="w-5 h-5 text-white" /> : null;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold font-display text-slate-900">{selectedDivision.title}</h3>
                    <p className="text-xs text-slate-500">{selectedDivision.subtitle}</p>
                  </div>
                </div>
              </div>

              {/* Products */}
              {divisionProducts.length === 0 ? (
                <div role="status" className="col-span-full text-center py-10 bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-sm text-slate-500">Products for this division are being updated. Contact us for details.</p>
                </div>
              ) : (
                <div className="grid gap-5 grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                  {divisionProducts.map((product, index) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      index={index}
                    />
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
    )}
    {showCta && (
    <CtaSection
      eyebrow="Build With Us"
      title="Found the Right Division?"
      description="Share your requirements and our engineering team will respond with a detailed quote within 24 hours."
    />
    )}
    </>
  );
}
