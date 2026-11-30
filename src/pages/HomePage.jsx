import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import worldMapUrl from '@svg-maps/world/world.svg?url';
import { NavBar, CompanyFooter } from '../components/company';
import { REGULATORY_LOGOS } from '../data/regulatoryLogosData';
import { PRESENCE_CAPABILITIES, PRESENCE_NETWORK_LOCATIONS } from '../data/presenceMapData';
import { getAssetUrl } from '../lib/pdf';
import '../components/company/company.css';

const A = '/assets/';

const heroSlides = [
  {
    image: 'Home/home-banner.png',
    title: 'Growing Portfolio of Complex Molecules \n to Address Evolving Healthcare needs',
    cta: 'Know More',
    link: '/business/api#complex-molecules',
  },
  {
    image: 'Home/generics.jpg',
    title: 'Expanding Healthcare Access,\nEnabling Patient Care',
    cta: 'Generics',
    link: '/business/generics',
  },
  {
    image: 'Home/2.jpg',
    title: 'Advancing the Future of TIDES',
    cta: 'Peptide CDMO',
    link: '/business/peptides',
  },
  {
    image: 'Home/3.jpg',
    title: 'Setting Global Standards in Quality, Safety, and Compliance',
    cta: 'Quality & compliance',
    link: '/business/quality-compliance',
  },
  {
    image: 'Home/rd.jpg',
    title: 'Accelerating Innovation Through Integrated R&D Platform',
    cta: 'Research & Development',
    link: '/business/rd',
  },
  {
    image: 'Home/sustainability.jpg',
    title: 'Innovating for Health. \nCommitted to the Planet',
    cta: 'Sustainability',
    link: '/sustainability',
  },
];

const products = [
  {
    image: 'fd/fd-card.jpg',
    title: 'Finished Dosages (FDs)',
    eyebrow: 'FD',
    body: 'Comprehensive oral solid dosage solutions engineered for affordability, patient safety, and global compliance.',
    href: '/business/fd',
  },
  {
    image: 'pfi.webp',
    title: 'Pharmaceutical Formulations Intermediates (PFIs)',
    eyebrow: 'PFI',
    body: 'Custom solutions optimized for efficiency and flexibility with proprietary "Drum to Hopper" direct compression blends that eliminate manufacturing complexity.',
    href: '/business/pfi',
  },
  {
    image: 'api.jpg',
    title: 'Active Pharmaceutical Ingredients (APIs)',
    eyebrow: 'API',
    body: 'Backward integration operations, flexible scale, global compliance, and deep process chemistry.',
    href: '/business/api',
  },
];

const news = [
  {
    image: 'media/Home-page-media/2.png',
    title: 'Granules India shares gain after US unit gets EIR from USFDA.',
    body: 'Granules India shares gain after US unit gets EIR from USFDA.',
    href: 'https://www.cnbctv18.com/market/granules-india-shares-gain-after-us-unit-gets-eir-from-usfda-ws-l-19918451.htm',
    external: true,
  },
  {
    image: 'media/Home-page-media/1.png',
    title: 'Granules India net profit soars 33% to ₹201 cr in Q4 FY26.',
    body: 'Granules India net profit soars 33% to ₹201 cr in Q4 FY26.',
    href: 'https://pharma.economictimes.indiatimes.com/news/financial-performance/granules-india-net-profit-soars-33-to-201-cr-in-q4-fy26/130621446',
    external: true,
  },
  {
    image: 'media/Home-page-media/3.png',
    title: 'Innovation Led Transformation.',
    body: 'As Indian pharma pivots toward innovation and sustainability, Granules India charts strong growth, R&D and global ambitions amid shifting supply chains.',
    href: 'https://www.businessworld.in/article/innovation-led-transformation-586835',
    external: true,
  },
];

const certs = ['cert-1.webp', 'cert-2.webp', 'cert-3.webp', 'cert-4.webp', 'cert-5.webp', 'cert-6.webp', 'cert-7.webp'];

function Arrow({ reverse = false }) {
  return <img className={`arrow-icon ${reverse ? 'reverse' : ''}`} src={`${A}hero-arrow.svg`} alt="" loading="eager" decoding="async" />;
}

function Button({ children, href = '#', className = '', onClick, target, rel }) {
  const isExternal = typeof href === 'string' && (href.startsWith('http://') || href.startsWith('https://'));
  const finalTarget = target || (isExternal ? '_blank' : undefined);
  const finalRel = rel || (finalTarget === '_blank' ? 'noopener noreferrer' : undefined);

  const handleClick = (e) => {
    if (href && href.startsWith('#')) {
      e.preventDefault();
      const targetEl = document.querySelector(href);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
    if (onClick) onClick(e);
  };

  if (href && href.startsWith('/') && !finalTarget) {
    return (
      <Link className={`button ${className}`} to={href} onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      className={`button ${className}`}
      href={href}
      target={finalTarget}
      rel={finalRel}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}

function Hero() {
  const [slide, setSlide] = useState(0);
  const [previousSlide, setPreviousSlide] = useState(null);
  useEffect(() => {
    heroSlides.forEach((item, index) => {
      const preload = new Image();
      preload.decoding = 'async';
      if (index === 0 || item.image === 'Home/home-banner-1.jpg') {
        preload.fetchPriority = 'high';
      }
      preload.src = `${A}${item.image}`;
    });
  }, []);
  useEffect(() => {
    const timer = setInterval(() => setSlide((current) => {
      setPreviousSlide(current);
      return (current + 1) % heroSlides.length;
    }), 9000);
    return () => clearInterval(timer);
  }, []);
  const current = heroSlides[slide];
  const goToSlide = (nextSlide) => {
    setPreviousSlide(slide);
    setSlide(nextSlide);
  };
  const change = (step) => goToSlide((slide + step + heroSlides.length) % heroSlides.length);

  return (
    <section className="hero" id="top">
      {heroSlides.map((item, index) => (
        <img
          key={item.image}
          src={`${A}${item.image}`}
          alt=""
          className={
            index === slide
              ? `hero-image hero-image-current${previousSlide !== null ? ' is-transitioning' : ''}`
              : index === previousSlide
                ? 'hero-image hero-image-previous'
                : 'hero-image hero-image-idle'
          }
          fetchPriority={index === 0 || item.image === 'Home/home-banner-1.jpg' ? 'high' : 'auto'}
          decoding="async"
          onError={() => {
            if (index === slide) {
              setSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
            }
          }}
          onAnimationEnd={() => {
            if (index === slide) setPreviousSlide(null);
          }}
        />
      ))}
      <div className="hero-shade" />
      <div className="hero-content shell">
        <h1>{current.title}</h1>
        <Button
          href={current.link || '#business'}
          target={current.target || (current.link?.startsWith('http') ? '_blank' : undefined)}
          rel={current.link?.startsWith('http') ? 'noopener noreferrer' : undefined}
        >
          {current.cta}
        </Button>
      </div>
      <div className="hero-controls shell">
        <div className="progress" aria-label="Hero slides">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              className={index === slide ? 'active' : ''}
              onClick={() => goToSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
        <div className="arrow-controls">
          <button onClick={() => change(-1)} aria-label="Previous slide"><Arrow reverse /></button>
          <button onClick={() => change(1)} aria-label="Next slide"><Arrow /></button>
        </div>
      </div>
    </section>
  );
}

function Tag({ children }) { return <span className="tag">{children}</span>; }

function CountUp({ to, suffix = '' }) {
  const ref = useRef(null);
  const [value, setValue] = useState(0);
  useEffect(() => {
    const node = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      const started = performance.now();
      const tick = (now) => {
        const progress = Math.min(1, (now - started) / 1100);
        setValue(Math.round(to * (1 - Math.pow(1 - progress, 3))));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
      observer.disconnect();
    }, { threshold: .6 });
    observer.observe(node);
    return () => observer.disconnect();
  }, [to]);
  return <strong ref={ref}>{value}{suffix}</strong>;
}

function Modal({ item, onClose, label = 'Details' }) {
  useEffect(() => {
    if (!item) return undefined;
    const close = (event) => event.key === 'Escape' && onClose();
    document.addEventListener('keydown', close);
    document.body.classList.add('modal-open');
    return () => { document.removeEventListener('keydown', close); document.body.classList.remove('modal-open'); };
  }, [item, onClose]);
  if (!item) return null;
  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section className="content-modal" role="dialog" aria-modal="true" aria-label={item.title} onMouseDown={(event) => event.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Close details">×</button>
        {item.image && <img src={`${A}${item.image}`} alt="" loading="lazy" decoding="async" />}
        <div>
          <Tag>{item.eyebrow || item.category || label}</Tag>
          <h2>{item.title}</h2>
          <p>{item.body}</p>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginTop: '20px' }}>
            <Button href={item.href || '/media'} className="modal-cta">
              Read Full Story in Newsroom &rarr;
            </Button>
            <Button href="/contact" className="modal-cta">
              Contact Team
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

function About() {
  return (
    <section className="section shell about" id="about">
      <div className="about-copy">
        <h2>Global Healthcare through Integrated Excellence</h2>
        <h4>
          With over four decades of industry leadership, Granules India is committed to delivering
          high-quality, affordable medicines globally, through an integrated manufacturing platform.
          We offer end-to-end solutions for global healthcare needs, built on compliance,
          innovation, and operational scale, across Active Pharmaceutical Ingredients (APIs),
          Pharmaceutical Formulation Intermediates (PFIs), Finished Dosage Forms (FDFs), and Peptide CDMO.
        </h4>
        <div className="about-cta-wrap">
          <Button href="/company">ABOUT GRANULES &rarr;</Button>
        </div>
      </div>
      <div className="about-stats-wrap">
        <div className="stats">
          <article className="stat"><CountUp to={100} suffix="+" /><span>COUNTRIES SERVED</span></article>
          <article className="stat"><CountUp to={40} suffix="+" /><span>YEARS OF EXCELLENCE</span></article>
          <article className="stat"><CountUp to={10} /><span>MANUFACTURING FACILITIES<br />ACROSS INDIA, US &amp; EUROPE</span></article>
          <article className="stat"><CountUp to={5} /><span>R&amp;D CENTERS OF EXCELLENCE</span></article>
          <article className="stat"><CountUp to={150} suffix="+" /><span>DOSSIERS</span></article>
          <article className="stat"><CountUp to={100} suffix="+" /><span className="stat-small-s">DMF<span className="lowercase-s">s</span></span></article>
        </div>
      </div>
    </section>
  );
}

function Business() {
  const [openProduct, setOpenProduct] = useState(-1);
  const navigate = useNavigate();

  return (
    <section className="section shell" id="business">
      <Tag>Business Verticals</Tag>
      <div className="section-heading split-heading">
        <div>
          <h2>Delivering Impact Across Pharmaceutical Value Chain</h2>
          <h4>
            We serve patients and our partners across the globe with a vertically integrated model that brings together innovation, manufacturing excellence, and compliance at scale. With established capabilities across APIs, PFIs, Finished Dosages and Peptide CDMO, we are also strengthening our portfolio complexity with high-barrier, early to market opportunities in controlled substances, CNS/ADHD, oncology and advanced dosage forms
          </h4>
        </div>
        <Button href="/business">Generics &rarr;</Button>
      </div>

      <div className="product-grid">
        {products.map((product, index) => {
          const isOpen = openProduct === index;
          return (
            <article
              className={`product-card${isOpen ? ' is-open' : ''}`}
              key={product.title}
              onMouseEnter={() => setOpenProduct(index)}
              onMouseLeave={() => setOpenProduct(-1)}
            >
              <button
                className="product-toggle"
                type="button"
                onClick={() => {
                  if (isOpen) {
                    navigate(product.href);
                  } else {
                    setOpenProduct(index);
                  }
                }}
                aria-expanded={isOpen}
                aria-label={`${isOpen ? 'Close' : 'Explore'} ${product.title}`}
              >
                {/* Background product image */}
                <div className="product-img-wrap">
                  <img src={`${A}${product.image}`} alt={product.title} loading="lazy" decoding="async" />
                </div>

                {/* Sliding blue drawer sheet */}
                <div className="product-sheet">
                  <div className="product-sheet-head">
                    <span className="product-sheet-title">{product.title}</span>
                    <span className="product-symbol" aria-hidden="true">
                      {isOpen ? '−' : '+'}
                    </span>
                  </div>

                  <div className="product-sheet-body">
                    <p className="product-description">{product.body}</p>
                    <Link
                      to={product.href}
                      className="product-learn"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <span>LEARN MORE</span>
                      <span aria-hidden="true" style={{ marginLeft: '6px' }}>&rarr;</span>
                    </Link>
                  </div>
                </div>
              </button>
            </article>
          );
        })}
      </div>
    </section>
  );
}

function CapIcon({ capId, className = '' }) {
  if (capId === 'API') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="2.8" fill="currentColor" />
        <line x1="12" y1="9.2" x2="12" y2="4.8" />
        <circle cx="12" cy="3.6" r="1.8" fill="currentColor" />
        <line x1="9.6" y1="13.4" x2="5.8" y2="15.6" />
        <circle cx="4.5" cy="16.5" r="1.8" fill="currentColor" />
        <line x1="14.4" y1="13.4" x2="18.2" y2="15.6" />
        <circle cx="19.5" cy="16.5" r="1.8" fill="currentColor" />
      </svg>
    );
  }
  if (capId === 'PFI') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9.5 2.5h5" />
        <path d="M10.5 2.5v4.5l-4.7 8.2a2 2 0 0 0 1.7 3H16.5a2 2 0 0 0 1.7-3l-4.7-8.2V2.5" />
        <line x1="8.5" y1="14.5" x2="15.5" y2="14.5" strokeWidth="1.6" />
      </svg>
    );
  }
  if (capId === 'FD') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <g transform="rotate(-45 12 12)">
          <path d="M9 8h2v8H9a4 4 0 0 1-4-4 4 4 0 0 1 4-4z" />
          <path d="M13 8h2a4 4 0 0 1 4 4 4 4 0 0 1-4 4h-2V8z" opacity="0.82" />
        </g>
      </svg>
    );
  }
  if (capId === 'Peptide' || capId === 'PEPTIDE' || capId === 'PEPTIDES') {
    return (
      <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" aria-hidden="true">
        <path d="M7.5 3.5c1.8 3 7.2 5.5 9 9-1.8 3.5-7.2 6-9 9" />
        <path d="M16.5 3.5c-1.8 3-7.2 5.5-9 9 1.8 3.5 7.2 6 9 9" />
        <line x1="8.8" y1="6.8" x2="15.2" y2="6.8" strokeWidth="1.8" />
        <line x1="7.5" y1="12.5" x2="16.5" y2="12.5" strokeWidth="2" />
        <line x1="8.8" y1="18.2" x2="15.2" y2="18.2" strokeWidth="1.8" />
      </svg>
    );
  }
  return null;
}

function Presence() {
  const tabs = ['Our Global Subsidiaries (4)', 'Our Manufacturing Facilities (10)', 'Our R&D Facilities (5)'];
  const [active, setActive] = useState(0);
  const [selectedCityId, setSelectedCityId] = useState(null);
  const [selectedCapFilter, setSelectedCapFilter] = useState(null);
  const [hoveredCityId, setHoveredCityId] = useState(null);

  const isNetworkTab = active === 1 || active === 2;
  const isSubsidiarySelected = active === 0 && selectedCityId === 'gpi-us';
  const networkKey = active === 1 ? 'manufacturing' : active === 2 ? 'rd' : null;
  const networkLocations = networkKey ? PRESENCE_NETWORK_LOCATIONS[networkKey] : [];

  const activeCityMeta = networkLocations.find((loc) => loc.id === selectedCityId) || null;

  // Extract unique capabilities present in the selected city
  const cityCapabilities = useMemo(() => {
    if (!activeCityMeta) return [];
    const capSet = new Set();
    activeCityMeta.units.forEach((unit) => {
      unit.capabilities.forEach((c) => capSet.add(c));
    });
    return PRESENCE_CAPABILITIES.filter((cap) => capSet.has(cap.id));
  }, [activeCityMeta]);

  // Filter facilities in the selected city if a capability chip is clicked
  const displayedUnits = useMemo(() => {
    if (!activeCityMeta) return [];
    if (!selectedCapFilter) return activeCityMeta.units;
    return activeCityMeta.units.filter((unit) => unit.capabilities.includes(selectedCapFilter));
  }, [activeCityMeta, selectedCapFilter]);

  const handleSelectTab = (index) => {
    setActive(index);
    setSelectedCityId(null);
    setSelectedCapFilter(null);
    setHoveredCityId(null);
  };

  const handleToggleCity = (cityId) => {
    if (!isNetworkTab && active !== 0) return;
    if (selectedCityId === cityId) {
      setSelectedCityId(null);
      setSelectedCapFilter(null);
    } else {
      setSelectedCityId(cityId);
      setSelectedCapFilter(null);
    }
  };

  const renderNetworkLayer = (layerKey, layerTabIndex) => {
    const isLayerActive = active === layerTabIndex;
    const locations = PRESENCE_NETWORK_LOCATIONS[layerKey];

    return (
      <g
        key={layerKey}
        className={`presence-layer presence-layer-${layerKey}${isLayerActive ? ' is-active' : ''}`}
        style={{
          opacity: isLayerActive ? 1 : 0,
          pointerEvents: isLayerActive ? 'auto' : 'none',
          transition: 'opacity 0.35s ease',
        }}
      >
        {locations.map((loc) => {
          const isSelected = isLayerActive && selectedCityId === loc.id;
          const isHovered = isLayerActive && hoveredCityId === loc.id;
          const isOtherCitySelected = isLayerActive && selectedCityId !== null && !isSelected;

          const pillLabel = `${loc.label} (${loc.units.length})`;

          return (
            <g
              key={loc.id}
              className={`map-location-node${isSelected ? ' is-selected' : ''}${isHovered ? ' is-hovered' : ''}${isOtherCitySelected ? ' is-dimmed-subtle' : ''}`}
              role={isLayerActive ? 'button' : undefined}
              tabIndex={isLayerActive ? 0 : -1}
              aria-label={`${pillLabel} — click to view facilities`}
              onClick={(e) => {
                e.stopPropagation();
                if (isLayerActive) handleToggleCity(loc.id);
              }}
              onKeyDown={(e) => {
                if (isLayerActive && (e.key === 'Enter' || e.key === ' ')) {
                  e.preventDefault();
                  handleToggleCity(loc.id);
                }
              }}
              onMouseEnter={() => {
                if (isLayerActive) setHoveredCityId(loc.id);
              }}
              onMouseLeave={() => {
                if (isLayerActive) setHoveredCityId(null);
              }}
            >
              <line
                x1={loc.line.x1}
                y1={loc.line.y1}
                x2={loc.line.x2}
                y2={loc.line.y2}
                stroke={isSelected ? '#0061f8' : 'rgba(0, 97, 248, 0.45)'}
                strokeWidth={isSelected ? '1.8' : '1.2'}
                strokeLinecap="round"
              />
              <g className="map-pill-group" filter="url(#map-pill-shadow)">
                <rect
                  x={loc.pill.x}
                  y={loc.pill.y}
                  width={loc.pill.width}
                  height={loc.pill.height}
                  rx={loc.pill.height / 2}
                  fill={isSelected ? '#eff6ff' : '#ffffff'}
                  stroke={isSelected ? '#0061f8' : '#d0e2ff'}
                  strokeWidth={isSelected ? '1.6' : '1'}
                />
                <text
                  x={loc.pill.textX}
                  y={loc.pill.textY}
                  fill={isSelected ? '#004ecc' : '#0061f8'}
                  fontSize={loc.pill.fontSize}
                  fontWeight="700"
                  fontFamily="'Manrope', sans-serif"
                  letterSpacing="0.3px"
                  textAnchor="middle"
                  dominantBaseline="central"
                >
                  {pillLabel}
                </text>
              </g>
              {isSelected && (
                <circle
                  className="map-pin-pulse"
                  cx={loc.pin.cx}
                  cy={loc.pin.cy}
                  r={loc.pin.r + 6}
                />
              )}
              <circle
                className="map-pin-dot"
                cx={loc.pin.cx}
                cy={loc.pin.cy}
                r={loc.pin.r}
                fill="url(#map-pin-3d)"
                filter="url(#map-pin-shadow)"
              />
            </g>
          );
        })}
      </g>
    );
  };

  return (
    <section className={`presence presence-state-${active}`} id="presence">
      <div className="presence-copy">
        <Tag>Our Presence</Tag>
        <h2>Global Footprint Across Three Continents</h2>
      </div>

      <div className="map-wrap" onClick={() => setSelectedCityId(null)}>
        <div className="map-stage">
          <div className="map-plane">
            {/* Base World Map Image */}
            <img
              className="map"
              src={worldMapUrl}
              alt="Granules India Global Presence Map"
              loading="lazy"
              decoding="async"
            />

            {/* SVG Vector Pin Layer - shares exact 1010x666 coordinate space with the map */}
            <svg
              className="map-pins-svg"
              viewBox="0 0 1010 666"
              preserveAspectRatio="xMidYMid meet"
            >
              <defs>
                {/* Glossy 3D Blue Sphere Pin Gradient */}
                <radialGradient id="map-pin-3d" cx="35%" cy="30%" r="65%">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="22%" stopColor="#60a5fa" />
                  <stop offset="55%" stopColor="#0061f8" />
                  <stop offset="85%" stopColor="#003db3" />
                  <stop offset="100%" stopColor="#001d66" />
                </radialGradient>

                {/* Pin Drop Shadow */}
                <filter id="map-pin-shadow" x="-50%" y="-50%" width="200%" height="200%">
                  <feDropShadow dx="0" dy="2.5" stdDeviation="3" floodColor="#0047cc" floodOpacity="0.4" />
                </filter>

                {/* Pill Badge Shadow */}
                <filter id="map-pill-shadow" x="-20%" y="-20%" width="140%" height="140%">
                  <feDropShadow dx="0" dy="2" stdDeviation="2.5" floodColor="#001a4d" floodOpacity="0.08" />
                </filter>
              </defs>

              {/* ============================================================
                TAB 0: OUR GLOBAL SUBSIDIARIES
                - Granules Pharmaceuticals Inc, US (Interactive)
                - Granules Life Sciences Private Limited, India
                - Granules CZRO Private Limited, India
                - Senn Tides Private Limited, India
                ============================================================ */}
              <g
                className={`presence-layer presence-layer-subsidiaries${active === 0 ? ' is-active' : ''}`}
                style={{
                  opacity: active === 0 ? 1 : 0,
                  pointerEvents: active === 0 ? 'auto' : 'none',
                  transition: 'opacity 0.35s ease'
                }}
              >
                {/* 1. US Subsidiary: Granules Pharmaceuticals Inc, US (Interactive) */}
                <g
                  className={`map-location-node${isSubsidiarySelected ? ' is-selected' : ''}${active === 0 && hoveredCityId === 'gpi-us' ? ' is-hovered' : ''}`}
                  role={active === 0 ? 'button' : undefined}
                  tabIndex={active === 0 ? 0 : -1}
                  aria-label="Granules Pharmaceuticals Inc, US — click to view details"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (active === 0) handleToggleCity('gpi-us');
                  }}
                  onKeyDown={(e) => {
                    if (active === 0 && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      handleToggleCity('gpi-us');
                    }
                  }}
                  onMouseEnter={() => {
                    if (active === 0) setHoveredCityId('gpi-us');
                  }}
                  onMouseLeave={() => {
                    if (active === 0) setHoveredCityId(null);
                  }}
                >
                  <line
                    x1="261"
                    y1="327"
                    x2="245"
                    y2="252"
                    stroke={isSubsidiarySelected ? '#0061f8' : 'rgba(0, 97, 248, 0.45)'}
                    strokeWidth={isSubsidiarySelected ? '1.8' : '1.2'}
                    strokeLinecap="round"
                  />
                  <g className="map-pill-group" filter="url(#map-pill-shadow)">
                    <rect
                      x="150"
                      y="226"
                      width="190"
                      height="26"
                      rx="13"
                      fill={isSubsidiarySelected ? '#eff6ff' : '#ffffff'}
                      stroke={isSubsidiarySelected ? '#0061f8' : '#d0e2ff'}
                      strokeWidth={isSubsidiarySelected ? '1.6' : '1'}
                    />
                    <text
                      x="245"
                      y="239.5"
                      fill={isSubsidiarySelected ? '#004ecc' : '#0061f8'}
                      fontSize="9.5"
                      fontWeight="700"
                      fontFamily="'Manrope', sans-serif"
                      letterSpacing="0.2px"
                      textAnchor="middle"
                      dominantBaseline="central"
                    >
                      GRANULES PHARMACEUTICALS INC, US
                    </text>
                  </g>
                  {isSubsidiarySelected && (
                    <circle className="map-pin-pulse" cx="261" cy="327" r="13.5" />
                  )}
                  <circle className="map-pin-dot" cx="261" cy="327" r="7.5" fill="url(#map-pin-3d)" filter="url(#map-pin-shadow)" />
                </g>

                {/* 2. India Subsidiaries: Leader lines from Hyderabad (698, 413) to stacked pills */}
                <g style={{ pointerEvents: 'none' }}>
                  <line x1="698" y1="413" x2="725" y2="360" stroke="rgba(0, 97, 248, 0.45)" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="698" y1="413" x2="725" y2="394" stroke="rgba(0, 97, 248, 0.45)" strokeWidth="1.2" strokeLinecap="round" />
                  <line x1="698" y1="413" x2="725" y2="428" stroke="rgba(0, 97, 248, 0.45)" strokeWidth="1.2" strokeLinecap="round" />

                  {/* Stacked Pills for Indian Subsidiaries */}
                  <g className="map-pill-static" filter="url(#map-pill-shadow)">
                    {/* Granules Life Sciences Private Limited, India */}
                    <rect x="725" y="347" width="264" height="24" rx="12" fill="#ffffff" stroke="#d0e2ff" strokeWidth="1" />
                    <text x="857" y="359.5" fill="#0061f8" fontSize="8.9" fontWeight="700" fontFamily="'Manrope', sans-serif" letterSpacing="0.2px" textAnchor="middle" dominantBaseline="central">
                      GRANULES LIFE SCIENCES PRIVATE LIMITED, INDIA
                    </text>

                    {/* Granules CZRO Private Limited, India */}
                    <rect x="725" y="381" width="224" height="24" rx="12" fill="#ffffff" stroke="#d0e2ff" strokeWidth="1" />
                    <text x="837" y="393.5" fill="#0061f8" fontSize="9.2" fontWeight="700" fontFamily="'Manrope', sans-serif" letterSpacing="0.2px" textAnchor="middle" dominantBaseline="central">
                      GRANULES CZRO PRIVATE LIMITED, INDIA
                    </text>

                    {/* Senn Tides Private Limited, India */}
                    <rect x="725" y="415" width="208" height="24" rx="12" fill="#ffffff" stroke="#d0e2ff" strokeWidth="1" />
                    <text x="829" y="427.5" fill="#0061f8" fontSize="9.2" fontWeight="700" fontFamily="'Manrope', sans-serif" letterSpacing="0.2px" textAnchor="middle" dominantBaseline="central">
                      SENN TIDES PRIVATE LIMITED, INDIA
                    </text>
                  </g>

                  {/* Dot at Hyderabad */}
                  <circle className="map-pin-static" cx="698" cy="413" r="6.5" fill="url(#map-pin-3d)" filter="url(#map-pin-shadow)" />
                </g>
              </g>

              {/* TAB 1: OUR MANUFACTURING FACILITIES */}
              {renderNetworkLayer('manufacturing', 1)}

              {/* TAB 2: OUR R&D FACILITIES */}
              {renderNetworkLayer('rd', 2)}
            </svg>
          </div>
        </div>

        {/* Subsidiary Details Box on the right side of the map (Tab 0: GPI US) */}
        {isSubsidiarySelected && (
          <div
            key="gpi-us"
            className="city-popover-box"
            role="dialog"
            aria-modal="false"
            aria-label="Granules Pharmaceuticals Inc. details"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="city-popover-head">
              <div className="city-popover-title-wrap">
                <span className="city-popover-pin-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-6-5.4-6-10.5a6 6 0 1 1 12 0C18 15.6 12 21 12 21z" />
                    <circle cx="12" cy="10.5" r="2.2" />
                  </svg>
                </span>
                <div>
                  <div className="city-popover-title">Granules Pharmaceuticals Inc.</div>
                  <div className="city-popover-sub">Chantilly, Virginia, USA</div>
                </div>
              </div>
              <button
                type="button"
                className="city-popover-close"
                onClick={() => setSelectedCityId(null)}
                aria-label="Close"
                title="Close details"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="city-popover-desc-wrap">
              <p className="city-popover-desc">
                Strengthening patient access in North America through direct commercial presence and manufacturing base.
              </p>
            </div>

            <div className="city-popover-foot">
              <Link to="/company/global-subsidiaries" className="city-popover-explore">
                <span>Explore global subsidiaries</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        )}

        {/* City Details Box on the right side of the map */}
        {activeCityMeta && (
          <div
            key={activeCityMeta.id}
            className="city-popover-box"
            role="dialog"
            aria-modal="false"
            aria-label={`${activeCityMeta.label} facilities`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="city-popover-head">
              <div className="city-popover-title-wrap">
                <span className="city-popover-pin-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21s-6-5.4-6-10.5a6 6 0 1 1 12 0C18 15.6 12 21 12 21z" />
                    <circle cx="12" cy="10.5" r="2.2" />
                  </svg>
                </span>
                <div>
                  <div className="city-popover-title">{activeCityMeta.label}</div>
                  <div className="city-popover-sub">
                    {activeCityMeta.units.length === 1
                      ? (active === 1 ? 'Manufacturing Facility' : 'R&D Center')
                      : (active === 1 ? 'Manufacturing Facilities' : 'R&D Centers')}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="city-popover-close"
                onClick={() => {
                  setSelectedCityId(null);
                  setSelectedCapFilter(null);
                }}
                aria-label="Close"
                title="Close details"
              >
                <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* City Capability Filter Chips */}
            {cityCapabilities.length > 0 && (
              <div className="city-popover-chips" role="group" aria-label="Filter by capability">
                {cityCapabilities.map((cap) => {
                  const isActive = selectedCapFilter === cap.id;
                  const isOtherActive = selectedCapFilter !== null && !isActive;
                  return (
                    <button
                      key={cap.id}
                      type="button"
                      className={`city-cap-chip city-cap-chip--${cap.colorKey}${isActive ? ' is-active' : ''}${isOtherActive ? ' is-inactive' : ''}`}
                      onClick={() => setSelectedCapFilter((prev) => (prev === cap.id ? null : cap.id))}
                      aria-pressed={isActive}
                      title={isActive ? `Clear ${cap.label} filter` : `Filter by ${cap.label}`}
                    >
                      <span className="city-cap-chip-icon" aria-hidden="true">
                        <CapIcon capId={cap.id} />
                      </span>
                      <span>{cap.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Facility List */}
            <div className="city-popover-list">
              {displayedUnits.map((unit) => (
                <div className="city-popover-unit" key={unit.name}>
                  <span className="city-popover-unit-name">{unit.name}</span>
                  <div className="city-popover-unit-caps">
                    {unit.capabilities.map((capId) => {
                      const capMeta = PRESENCE_CAPABILITIES.find((c) => c.id === capId);
                      return (
                        <span
                          key={capId}
                          className={`cap-badge cap-badge--${capMeta?.colorKey || 'api'}`}
                        >
                          <span className="cap-badge-icon" aria-hidden="true">
                            <CapIcon capId={capId} />
                          </span>
                          <span>{capId}</span>
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="city-popover-foot">
              <Link
                to={active === 1 ? '/business/facilities' : '/business/rd'}
                className="city-popover-explore"
              >
                <span>{active === 1 ? 'Explore all facilities' : 'Explore R&D platform'}</span>
                <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      <div className="presence-tabs shell">
        {tabs.map((tab, index) => (
          <button
            className={active === index ? 'active' : ''}
            onClick={() => handleSelectTab(index)}
            key={tab}
          >
            <span>{tab}</span>
            <span className="tab-arrow" aria-hidden="true">↗</span>
          </button>
        ))}
      </div>
    </section>
  );
}

function Credentials() {
  const certsGroup = [...REGULATORY_LOGOS, ...REGULATORY_LOGOS];

  return (
    <section className="credentials" id="credentials">
      <div className="credentials-head shell">
        <h2>
          Our facilities are approved by key global regulatory authorities, reflecting our commitment
          to quality systems, operational transparency, and market readiness.
        </h2>
      </div>
      <div className="cert-row" aria-label="Regulatory certifications">
        <div className="cert-track">
          <div className="cert-group">
            {certsGroup.map((item, index) => (
              <img
                src={item.image}
                alt={`${item.name} (${item.country})`}
                title={`${item.name} — ${item.fullName}`}
                key={`primary-${item.id}-${index}`}
                loading="eager"
                decoding="async"
              />
            ))}
          </div>

          <div className="cert-group" aria-hidden="true">
            {certsGroup.map((item, index) => (
              <img
                src={item.image}
                alt=""
                title={`${item.name} — ${item.fullName}`}
                key={`clone-${item.id}-${index}`}
                loading="eager"
                decoding="async"
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Sustainability({ open = 0, setOpen }) {
  const [isPaused, setIsPaused] = useState(false);

  const items = [
    {
      title: open === 0 ? 'Target to achieve Net Zero by 2050' : 'Sustainability',
      tag: 'Sustainability',
      heading: 'Where science acts responsibly',
      heroBody: 'We are committed to science-based decarbonization, with SBTi-validated targets guiding our journey toward Net Zero emissions..',
      href: '/sustainability',
      icon: 'icon-recycle-leaf.svg',
      iconType: 'plain',
      linkHref: '/sustainability',
      cta: 'Learn More',
      bg: `${A}sustainability-net-zero.jpg`,
    },
    {
      title: 'Corporate Social Responsibility',
      tag: 'Corporate Social Responsibility',
      heading: 'Purpose Beyond Business ',
      heroBody: 'Guided by our responsibility to society, we support initiatives that improve access to healthcare, enable education, enhance employability, and promote environmental awareness, helping create stronger and more resilient communities.',
      goal: 'Our Goal is to positively impact 1 million lives by 2030.',
      href: '/community',
      icon: 'icon-windmill-sustain.svg',
      iconType: 'circle',
      linkHref: '/community',
      cta: 'Learn More',
      bg: `${A}csr/homepage.jpeg`,
    },
  ];

  // Auto-shift between Sustainability and Community every 5 seconds (pauses on hover)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setOpen?.((prev) => (prev === 0 ? 1 : 0));
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, setOpen]);

  const activeIndex = open >= 0 && open < items.length ? open : 0;
  const currentItem = items[activeIndex];
  const currentBg = currentItem.bg;
  const isCommunity = activeIndex === 1;

  return (
    <section
      className={`sustainability ${isCommunity ? 'theme-community' : ''}`}
      id="sustainability"
      style={{ backgroundImage: `url(${currentBg})` }}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      <div className="sustainability-overlay" />
      <div className="sustainability-copy" key={currentItem.tag}>
        <Tag className={isCommunity ? 'tag-teal' : ''}>{currentItem.tag}</Tag>
        <h2>{currentItem.heading}</h2>
        <h4>{currentItem.heroBody}</h4>
        {currentItem.goal && (
          <p className="sustainability-goal">{currentItem.goal}</p>
        )}
        <Button href={currentItem.href} className={isCommunity ? 'teal' : 'green'}>Learn More &rarr;</Button>
      </div>
      {/* Bottom Corner Icon Toggles */}
      <div className="sustainability-toggles" role="tablist" aria-label="Select sustainability topic">
        {items.map((item, index) => {
          const isActive = open === index;
          return (
            <button
              key={item.tag}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={`Switch to ${item.tag}`}
              title={item.tag}
              className={`sustain-toggle-btn ${isActive ? 'active' : ''} sustain-toggle-${item.tag.toLowerCase()}`}
              onClick={() => setOpen && setOpen(index)}
            >
              <i className={`accordion-icon accordion-icon-${item.iconType}`}>
                <img src={`${A}${item.icon}`} alt="" loading="lazy" decoding="async" />
              </i>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function Investor() {
  const docs = [
    {
      title: 'Quarterly Results (Q2 FY27)',
      href: getAssetUrl('pdfs/2026/11/Result-Q2FY27.pdf'),
      download: 'Granules_Q2_FY27_Results.pdf',
    },
    {
      title: 'Earnings Call Transcript (Q2 FY27)',
      href: getAssetUrl('investors/investor-resources/earnings-call-transcripts/2026/MUFG-GranulesIndia-Nov02-2026 _Updated.pdf'),
      download: 'Granules_Earnings_Call_Transcript_Q2_FY27.pdf',
    },
    {
      title: 'Investor Presentation (Q2 FY27)',
      href: getAssetUrl('pdfs/2026/11/Earnings-Presentation-Q2FY27.pdf'),
      download: 'Granules_Investor_Presentation_Q2_FY27.pdf',
    },
    {
      title: 'Integrated Annual Report (FY25-26)',
      href: getAssetUrl('pdfs/2026/07/Granules_Annual-Report-FY26-1.pdf'),
      download: 'Granules_Annual_Report_FY26.pdf',
    },
  ];
  return (
    <section className="section shell investor" id="investor">
      <div className="investor-copy">
        <Tag>Investor Relations</Tag>
        <h2>Transparent. Trusted. Future focused.</h2>
        <p>
          Driven by operational excellence and responsible growth, we remain focused on creating
          sustainable value for our investors.
        </p>
        <Button href="/investors">INVESTOR &rarr;</Button>
      </div>
      <div className="investor-panel">
        <a
          href={getAssetUrl('pdfs/2026/07/Granules_Annual-Report-FY26-1.pdf')}
          target="_blank"
          rel="noopener noreferrer"
          className="investor-cover"
          aria-label="View Annual Reports"
        >
          <img
            src={`${A}investor-report-cover.webp?v=clean`}
            alt="Granules India Integrated Annual Report FY 2025-26: Where Strategy Meets Evolving Healthcare Needs, Science & Sustainability"
            loading="lazy"
            decoding="async"
          />
        </a>
        <div className="investor-side">
          <div className="investor-docs">
            {docs.map((doc) => (
              <div className="investor-doc" key={doc.title}>
                <a
                  className="investor-doc-title"
                  href={doc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Open ${doc.title} in a new tab`}
                >
                  {doc.title}
                </a>
                <div className="investor-doc-actions">
                  <a
                    className="investor-action-link"
                    href={doc.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`View ${doc.title} in a new tab`}
                  >
                    View
                  </a>
                  <span className="investor-action-slash">/</span>
                  <a
                    className="investor-action-link"
                    href={doc.href}
                    download={doc.download}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Download ${doc.title}`}
                  >
                    Download
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Media() {
  return (
    <section className="section shell media" id="media">
      <div className="split-heading">
        <div>
          <Tag>Media</Tag>
          <h2>What’s New at Granules</h2>
        </div>
        <Button href="/media">View all &rarr;</Button>
      </div>
      <div className="news-grid">
        {news.map((item) => (
          <article className="news-card" key={item.title}>
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Read ${item.title}`}
            >
              <img
                src={`${A}${item.image}`}
                alt={item.title}
                className="news-img-framed"
                loading="lazy"
                decoding="async"
              />
            </a>
          </article>
        ))}
      </div>
    </section>
  );
}

function Careers() {
  return (
    <section className="careers shell" id="careers">
      <div>
        <h2>Shape Healthcare with Granules</h2>
        <p>Every role here strengthens access to affordable healthcare for millions.</p>
        <Button href="/careers">Careers &rarr;</Button>
      </div>
    </section>
  );
}

function Footer() {
  const productLinks = [
    ['Active Pharmaceutical Ingredients', '/business/api'],
    ['Pharmaceutical Formulation Intermediates', '/business/pfi'],
    ['Finished Dosages', '/business/fd'],
    ['Peptides', '/business/peptides'],
  ];
  const companyLinks = [
    ['Company', '/company'],
    ['Sustainability', '/sustainability'],
    ['Investors', '/investor'],
    ['Media', '/media'],
    ['Careers', '/careers'],
    ['Contact Us', '/contact'],
  ];
  const socials = [
    { icon: 'linkedin.svg', name: 'LinkedIn', href: 'https://www.linkedin.com/company/granules-india-limited/' },
    { icon: 'instagram.svg', name: 'Instagram', href: 'https://www.instagram.com/granulesindialimited_official/followers/' },
    { icon: 'x.svg', name: 'X', href: 'https://x.com/GranulesIndia' },
    { icon: 'facebook.svg', name: 'Facebook', href: 'https://www.facebook.com/share/1BSgd7PiTC/?mibextid=wwXIfr' },
    { icon: 'youtube.svg', name: 'YouTube', href: 'https://www.youtube.com/@Granules-IndiaLimited/featured' },
  ];
  return (
    <footer id="footer" style={{ backgroundImage: `url(${A}footer-bg.webp)` }}>
      <div className="footer-main shell">
        <div className="footer-intro">
          <img src={`${A}footer-logo.webp`} alt="Granules" loading="eager" decoding="async" />
          <p>
            Granules India, headquartered in Hyderabad, is a vertically integrated pharma
            manufacturer delivering APIs, PFIs, and FDs globally with regulatory-compliant
            operations in India, US and Europe ensuring quality, scale, and sustainability.
          </p>
        </div>
        <div className="footer-links">
          <div>
            <strong>Products</strong>
            {productLinks.map(([label, href]) => (
              <Link to={href} key={label}>{label}</Link>
            ))}
          </div>
          <div className="footer-col-caps">
            {companyLinks.map(([label, href]) => (
              <Link to={href} key={label}>{label}</Link>
            ))}
          </div>
        </div>
      </div>
      <div className="footer-bottom shell">
        <div>
          <span>Copyright © 2026 Granules. All rights reserved.</span>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/cookie-policy">Cookies Policy</Link>
          <Link to="/disclaimer">Disclaimer</Link>
          <Link to="/data-protection-notice">Data Protection Notice</Link>
          <Link to="/terms-of-use">Terms of Use</Link>
        </div>
        <div className="socials">
          {socials.map((item) => (
            <a href={item.href} target="_blank" rel="noreferrer" key={item.icon} aria-label={item.name}>
              <img src={`${A}${item.icon}`} alt={item.name} loading="lazy" decoding="async" />
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}

export default function HomePage() {
  const [sustainabilityTab, setSustainabilityTab] = useState(0);

  const activeNavSection = sustainabilityTab === 1 ? 'CSR' : 'Sustainability';

  useEffect(() => {
    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }
    const sections = [...document.querySelectorAll('main > section:not(.hero), footer')];
    sections.forEach((section) => section.classList.add('reveal-ready'));
    const reveal = new IntersectionObserver((entries) => entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('revealed')), { threshold: .08 });
    sections.forEach((section) => reveal.observe(section));

    return () => { reveal.disconnect(); };
  }, []);

  return (
    <>
      <NavBar activeSectionOverride={activeNavSection} />
      <main>
        <Hero />
        <About />
        <Business />
        <Presence />
        <Credentials />
        <Sustainability open={sustainabilityTab} setOpen={setSustainabilityTab} />
        <Investor />
        <Media />
        <Careers />
      </main>
      <div className="cp">
        <CompanyFooter />
      </div>
    </>
  );
}
