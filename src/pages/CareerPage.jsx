import { useRef, useState } from 'react';
import { motion, useInView, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import SEO from '../components/SEO';
import { useLanguage } from '../context/LanguageContext';
import {
  FiBriefcase, FiUsers, FiTrendingUp, FiGlobe, FiZap,
  FiArrowRight, FiBookOpen, FiAward, FiSearch,
  FiCpu, FiCode, FiLayers, FiSettings, FiMonitor,
  FiTool, FiCheckSquare, FiUser
} from 'react-icons/fi';
import Picture from '../components/Picture';
import CtaSection from '../components/CtaSection';
import { careerPage, careers } from '../data/content';
import { isSectionVisible } from '../lib/sections';

function AnimatedSection({ children, className = '', delay = 0 }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.7, delay, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export default function CareerPage() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const { t } = useLanguage();
  const [activeDept, setActiveDept] = useState(() => t('careerExtended.departments.all'));
  const [activeLocation, setActiveLocation] = useState(() => t('careerExtended.locations.all'));
  const [activeExperience, setActiveExperience] = useState(() => t('careerExtended.experiences.all'));
  const [searchQuery, setSearchQuery] = useState('');

  // Job openings are maintained in the admin panel (Careers > Job Openings).
  // Only jobs marked "Open" are listed, and a job hides itself automatically
  // once its closing date passes. Icons are not editable - they cycle by
  // position.
  const JOB_ICONS = [FiCode, FiCpu, FiLayers, FiSettings, FiTool, FiCheckSquare];
  const today = new Date().toISOString().slice(0, 10);
  const jobOpenings = careers
    .filter((job) => (job.status || 'Open') === 'Open' && (!job.closesOn || job.closesOn >= today))
    .map((job, i) => ({ ...job, icon: JOB_ICONS[i % JOB_ICONS.length] }));

  // The filter lists are derived from the openings themselves, so a
  // department or location added in the admin becomes filterable with no
  // code change.
  const uniq = (xs) => [...new Set(xs.filter(Boolean))];
  const departments = [t('careerExtended.departments.all'), ...uniq(jobOpenings.map((j) => j.department))];
  const locations = [t('careerExtended.locations.all'), ...uniq(jobOpenings.map((j) => j.location))];
  const experiences = [t('careerExtended.experiences.all'), ...uniq(jobOpenings.map((j) => j.experience))];

  const BENEFIT_ICONS = [FiZap, FiUsers, FiTrendingUp, FiUser, FiBookOpen, FiAward];
  const benefits = careerPage?.benefits?.length
    ? careerPage.benefits.map((b, i) => ({
        icon: BENEFIT_ICONS[i % BENEFIT_ICONS.length],
        title: b.title,
        desc: b.description,
      }))
    : [
        { icon: FiZap, title: t('careerExtended.benefits.realWorldImpact.title'), desc: t('careerExtended.benefits.realWorldImpact.desc') },
        { icon: FiUsers, title: t('careerExtended.benefits.collaborativeTeams.title'), desc: t('careerExtended.benefits.collaborativeTeams.desc') },
        { icon: FiTrendingUp, title: t('careerExtended.benefits.innovationDriven.title'), desc: t('careerExtended.benefits.innovationDriven.desc') },
        { icon: FiUser, title: t('careerExtended.benefits.ownership.title'), desc: t('careerExtended.benefits.ownership.desc') },
        { icon: FiBookOpen, title: t('careerExtended.benefits.learnAndGrow.title'), desc: t('careerExtended.benefits.learnAndGrow.desc') },
        { icon: FiAward, title: t('careerExtended.benefits.careerGrowth.title'), desc: t('careerExtended.benefits.careerGrowth.desc') },
      ];

  const teams = [
    { name: t('careerExtended.teams.rnd'), icon: FiCpu, image: '/images/process/design-and-engineering.webp' },
    { name: t('careerExtended.teams.software'), icon: FiCode, image: '/images/process/iot-software-development.webp' },
    { name: t('careerExtended.teams.electronics'), icon: FiMonitor, image: '/images/process/it-electronics.webp' },
    { name: t('careerExtended.teams.embedded'), icon: FiCpu, image: '/images/process/embedded-electronics-and-iot.webp' },
    { name: t('careerExtended.teams.mechanical'), icon: FiSettings, image: '/images/process/research-and-market-analysis.webp' },
    { name: t('careerExtended.teams.manufacturing'), icon: FiTool, image: '/images/process/contract-manufacturing.webp' },
    { name: t('careerExtended.teams.quality'), icon: FiCheckSquare, image: '/images/process/quality-assurance.webp' },
    { name: t('careerExtended.teams.business'), icon: FiBriefcase, image: '/images/process/ip-oriented-product.webp' },
  ];

  const hiringSteps = careerPage?.hiringSteps?.length
    ? careerPage.hiringSteps.map((s, i) => ({
        step: s.step || String(i + 1).padStart(2, '0'),
        title: s.title,
        desc: s.description,
      }))
    : [
        { step: '01', title: t('careerExtended.hiringSteps.apply.title'), desc: t('careerExtended.hiringSteps.apply.desc') },
        { step: '02', title: t('careerExtended.hiringSteps.screening.title'), desc: t('careerExtended.hiringSteps.screening.desc') },
        { step: '03', title: t('careerExtended.hiringSteps.technicalRound.title'), desc: t('careerExtended.hiringSteps.technicalRound.desc') },
        { step: '04', title: t('careerExtended.hiringSteps.interview.title'), desc: t('careerExtended.hiringSteps.interview.desc') },
        { step: '05', title: t('careerExtended.hiringSteps.welcome.title'), desc: t('careerExtended.hiringSteps.welcome.desc') },
      ];

  const hiringStepCols = hiringSteps.length <= 3
    ? 'lg:grid-cols-3'
    : hiringSteps.length === 4
      ? 'lg:grid-cols-4'
      : 'lg:grid-cols-5';

  const statsData = [
    { icon: FiBriefcase, stat: '2016', label: t('careerExtended.stats.yearFounded') },
    { icon: FiGlobe, stat: '150,000+', label: t('careerExtended.stats.manufacturingFacility') },
    { icon: FiTrendingUp, stat: '500K+', label: t('careerExtended.stats.devicesCapacity') },
    { icon: FiUsers, stat: '600+', label: t('careerExtended.stats.teamMembers') },
  ];

  const cultureImages = [
    { src: careerPage?.cultureImage || '/images/about/life-at-walnut.webp', alt: careerPage?.cultureTitle || 'Life at Walnut' },
  ];

  const filteredJobs = jobOpenings.filter(job => {
    const matchesDept = activeDept === t('careerExtended.departments.all') || job.department === activeDept;
    const matchesLocation = activeLocation === t('careerExtended.locations.all') || job.location === activeLocation;
    const matchesExperience = activeExperience === t('careerExtended.experiences.all') || job.experience === activeExperience;
    const matchesSearch = searchQuery === '' || 
      job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesDept && matchesLocation && matchesExperience && matchesSearch;
  });

  // Admin > Content > Section Visibility flips any of these blocks to Hidden;
  // the section then drops out of the page (and out of the JobPosting
  // structured data) on the next publish.
  // With no job switched on, the openings block goes too rather than showing
  // an empty list.
  const show = (name) => isSectionVisible('career', name) && (name !== 'openings' || jobOpenings.length > 0);

  return (
    <div className="bg-white">
      <SEO
        title="Walnut Careers in Mohali"
        description="Walnut Technologies careers in Mohali - electronics, embedded systems, IoT, medical device and software jobs in Punjab, India. See openings and apply."
        path="/career"
        keywords="walnut career, walnut careers, walnut technologies jobs, electronics jobs mohali, embedded systems jobs india, IoT jobs india, medical device careers, software jobs mohali"
      />
      
      {/* JobPosting Structured Data */}
      <Helmet>
        {show('openings') && jobOpenings.map((job, idx) => (
          <script key={`${job.title}-${idx}`} type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "JobPosting",
              "title": job.title,
              "description": job.requirements ? `${job.description}\n\nRequirements: ${job.requirements}` : job.description,
              "datePosted": new Date().toISOString().split('T')[0],
              "validThrough": job.closesOn || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
              "employmentType": (job.type || 'Full-time').toUpperCase().replace('-', '_'),
              "hiringOrganization": {
                "@type": "Organization",
                "name": "Walnut Technologies Pvt. Ltd.",
                "sameAs": "https://www.walnutai.tech",
                "logo": "https://www.walnutai.tech/images/brand/Walnut_Technologies_logo_transparent.webp"
              },
              "jobLocation": {
                "@type": "Place",
                "address": {
                  "@type": "PostalAddress",
                  "streetAddress": "Plot No. 132, JLPL Industrial Park, Sector 82",
                  "addressLocality": "Mohali",
                  "addressRegion": "Punjab",
                  "postalCode": "160055",
                  "addressCountry": "IN"
                }
              },
              "baseSalary": {
                "@type": "MonetaryAmount",
                "currency": "INR",
                "value": {
                  "@type": "QuantitativeValue",
                  "minValue": parseInt((job.salary || '').match(/[\d]+/g)?.[0] || "5") * 100000,
                  "maxValue": parseInt((job.salary || '').match(/[\d]+/g)?.[1] || "15") * 100000,
                  "unitText": "YEAR"
                }
              }
            })}
          </script>
        ))}
      </Helmet>

      {/* Hero Section */}
      {show('hero') && (
      <section className="relative overflow-hidden bg-slate-50">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-10 md:pt-20 md:pb-14 lg:pt-24">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div ref={ref}>
              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.5 }}
                className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-3"
              >
                {careerPage?.eyebrow || t('career.title')}
              </motion.p>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="text-3xl md:text-4xl lg:text-5xl font-bold font-display text-slate-900 mb-4 leading-tight"
              >
                {careerPage?.title || t('career.subtitle')}
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="text-sm text-slate-500 mb-6 max-w-lg leading-relaxed"
              >
                {careerPage?.intro || t('career.intro')}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-wrap gap-3 mb-6"
              >
                {show('openings') && (
                <a href="#openings" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors duration-300">
                  {t('careerExtended.explorePositions')}
                  <FiArrowRight className="w-4 h-4" />
                </a>
                )}
                {show('culture') && (
                <a href="#culture" className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg font-semibold text-sm transition-colors duration-300">
                  {t('careerExtended.lifeAtWalnut')}
                </a>
                )}
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative"
            >
              <div className="relative flex items-center justify-center rounded-2xl overflow-hidden shadow-2xl">
                <Picture sizes="(max-width: 1023px) 100vw, 50vw"
                  src={careerPage?.heroImage || '/images/backgrounds/career.webp'}
                  alt="Walnut Technologies Team"
                  className="block h-auto w-full object-contain object-center"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>
      )}

      {/* Why Walnut + Benefits */}
      {show('why') && (
      <section className="py-10 md:py-14">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <div className="text-center mb-8">
              <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-3">{careerPage?.whyWalnutEyebrow || t('careerExtended.whyWalnut')}</p>
              <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 mb-2">
                {t('careerExtended.moreThanJob')}{' '}
                <span className="text-blue-600">{t('careerExtended.buildSomethingReal')}</span>
              </h2>
              <p className="text-sm text-slate-500 max-w-2xl mx-auto">{careerPage?.whyWalnutDescription || t('careerExtended.whyWalnutDesc')}</p>
            </div>
          </AnimatedSection>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {benefits.map((benefit, i) => (
              <AnimatedSection key={benefit.title} delay={i * 0.06}>
                <div className="p-4 rounded-xl border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center mb-3">
                    <benefit.icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-sm font-bold font-display text-slate-900 mb-1">{benefit.title}</h3>
                  <p className="text-slate-500 text-xs leading-relaxed">{benefit.desc}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Life at Walnut - Full width image */}
      {show('culture') && (
      <section id="culture" className="py-10 md:py-14 bg-slate-50">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-8 items-center">
            <AnimatedSection className="lg:col-span-2">
              <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold font-display text-slate-900 mb-4">
                {careerPage?.cultureTitle || t('careerExtended.lifeAtWalnutTitle')}
              </h2>
              <p className="text-sm text-slate-500 mb-6 leading-relaxed">
                {careerPage?.cultureDescription || t('careerExtended.cultureDesc')}
              </p>
              <Link to="/about" className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold text-sm transition-colors">
                {t('careerExtended.exploreOurCulture')}
                <FiArrowRight className="w-4 h-4" />
              </Link>
            </AnimatedSection>

            <AnimatedSection delay={0.2} className="lg:col-span-3">
              <div className="rounded-2xl overflow-hidden shadow-lg">
                <Picture sizes="(max-width: 640px) 100vw, (max-width: 1024px) 66vw, 60vw"
                  src={cultureImages[0].src}
                  alt={cultureImages[0].alt}
                  preferWebp
                  className="block h-auto w-full object-contain"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </AnimatedSection>
          </div>
        </div>
      </section>
      )}

      {/* Teams + Hiring Process */}
      {(show('teams') || show('hiring')) && (
      <section className="py-10 md:py-14">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          {/* Teams */}
          {show('teams') && (
          <>
          <AnimatedSection>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-3">{t('careerExtended.teamsYouCanJoin')}</p>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 mb-6">
              {t('careerExtended.findYourPlace')}
            </h2>
          </AnimatedSection>

          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-8 gap-3 mb-12">
            {teams.map((team, i) => (
              <AnimatedSection key={team.name} delay={i * 0.04}>
                <div className="group text-center">
                  <div className="w-full aspect-square rounded-lg overflow-hidden mb-2 relative bg-slate-50">
                    <Picture sizes="(max-width: 639px) 34vw, (max-width: 1023px) 25vw, 13vw"
                      src={team.image}
                      alt={team.name}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300" />
                  </div>
                   <p className="text-xs md:text-xs font-semibold text-slate-700 break-words">{team.name}</p>
                </div>
              </AnimatedSection>
            ))}
          </div>
          </>
          )}

          {/* Hiring Process */}
          {show('hiring') && (
          <>
          <AnimatedSection>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-3">{careerPage?.hiringProcessEyebrow || t('careerExtended.hiringProcess')}</p>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 mb-6">
              {careerPage?.hiringProcessTitle || t('careerExtended.simpleSteps')}
            </h2>
          </AnimatedSection>

          <div className={`grid sm:grid-cols-2 ${hiringStepCols} gap-4`}>
            {hiringSteps.map((step, i) => (
              <AnimatedSection key={`${step.step}-${step.title}`} delay={i * 0.08}>
                <div className="relative">
                  {i < hiringSteps.length - 1 && (
                    <div className="hidden lg:block absolute top-6 left-1/2 ml-6 w-[calc(100%-2rem)] h-0.5 bg-blue-200" />
                  )}
                  <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-3">
                      <span className="text-blue-600 font-bold text-sm">{step.step}</span>
                    </div>
                    <h3 className="text-sm font-bold font-display text-slate-900 mb-1">{step.title}</h3>
                    <p className="text-slate-500 text-xs leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              </AnimatedSection>
            ))}
          </div>

          {careerPage?.hiringProcessNote && (
            <AnimatedSection delay={0.1}>
              <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 px-5 py-4 text-xs text-slate-700 leading-relaxed whitespace-pre-line">
                {careerPage.hiringProcessNote}
              </div>
            </AnimatedSection>
          )}
          </>
          )}
        </div>
      </section>
      )}

      {/* Open Positions */}
      {show('openings') && (
      <section id="openings" className="py-10 md:py-14 bg-slate-50">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
          <AnimatedSection>
            <p className="text-blue-600 font-semibold text-sm tracking-wider uppercase mb-3">{careerPage?.openingsEyebrow || t('careerExtended.findNextChallenge')}</p>
            <h2 className="text-2xl md:text-3xl font-bold font-display text-slate-900 mb-6">
              {careerPage?.openingsTitle || t('careerExtended.exploreOpportunities')}
            </h2>
          </AnimatedSection>

          {/* Filters - pointless for a single job */}
          {jobOpenings.length > 1 && (
          <AnimatedSection delay={0.1}>
            <div className="flex flex-wrap gap-3 mb-6">
              <select
                value={activeDept}
                onChange={(e) => setActiveDept(e.target.value)}
                aria-label="Filter jobs by department"
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              
              <select
                value={activeLocation}
                onChange={(e) => setActiveLocation(e.target.value)}
                aria-label="Filter jobs by location"
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {locations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
              </select>
              
              <select
                value={activeExperience}
                onChange={(e) => setActiveExperience(e.target.value)}
                aria-label="Filter jobs by experience level"
                className="px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {experiences.map(exp => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>
              
              <div className="relative flex-1 min-w-[180px]">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder={t('careerExtended.searchPlaceholder')}
                  aria-label="Search jobs"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 font-medium text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </AnimatedSection>
          )}

          {/* Job Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="popLayout">
              {filteredJobs.map((job, i) => (
                <motion.div
                  key={job.title}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                >
                  <Link
                    to={`/apply?title=${encodeURIComponent(job.title)}&dept=${encodeURIComponent(job.department)}&exp=${encodeURIComponent(job.experience || '')}&salary=${encodeURIComponent(job.salary || '')}`}
                    className="group block bg-white rounded-xl p-4 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all duration-300 h-full"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                        <job.icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="text-blue-600 font-semibold text-xs flex items-center gap-1 group-hover:gap-2 transition-all">
                        {t('careerExtended.applyNow')} <FiArrowRight className="w-3 h-3" />
                      </span>
                    </div>
                    
                    <h3 className="text-base font-bold font-display text-slate-900 mb-1.5 group-hover:text-blue-600 transition-colors">
                      {job.title}
                    </h3>
                    
                    <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 mb-2">
                      <span>{job.department}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span>{job.location}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300" />
                      <span>{job.type}</span>
                      {job.experience && (
                        <>
                          <span className="w-1 h-1 rounded-full bg-slate-300" />
                          <span>{job.experience}</span>
                        </>
                      )}
                    </div>
                    
                    <p className="text-slate-500 text-xs leading-relaxed">
                      {job.description}
                    </p>

                    {job.requirements && (
                      <p className="mt-2 text-xs text-slate-600 leading-relaxed line-clamp-2">
                        <span className="font-semibold text-slate-700">Requirements:</span> {job.requirements}
                      </p>
                    )}

                    {job.tags?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {job.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </Link>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {filteredJobs.length === 0 && (
            <div role="status" className="text-center py-8">
              <p className="text-slate-500 text-base">{t('careerExtended.noJobsMatch')}</p>
            </div>
          )}
        </div>
      </section>
      )}

      {show('cta') && (
      <CtaSection
        eyebrow={careerPage?.ctaEyebrow || 'Join the Team'}
        title={careerPage?.ctaTitle || "Don't See Your Role?"}
        description={careerPage?.ctaDescription || "We're always looking for talented engineers and designers. Tell us about yourself - we'd love to talk."}
        showQuote={false}
      />
      )}
    </div>
  );
}
