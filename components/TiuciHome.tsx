"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import { Menu, Search, ShoppingBag, X } from "lucide-react";

type Locale = "en" | "fr" | "ar";

const ShowroomCanvas = dynamic(() => import("./ShowroomCanvas"), {
  ssr: false,
  loading: () => null,
});

const copy = {
  en: {
    dir: "ltr",
    nav: ["New arrivals", "Collections", "The world"],
    eyebrow: "THE FIRST TIUCI BOUTIQUE",
    title: "Wear Your Presence.",
    body: "An architectural world shaped for a new expression of feminine confidence.",
    shop: "Enter the boutique",
    discover: "Discover TIUCI",
    showroom: "Main showroom",
    language: "Language",
  },
  fr: {
    dir: "ltr",
    nav: ["Nouveautés", "Collections", "L'univers"],
    eyebrow: "LA PREMIÈRE BOUTIQUE TIUCI",
    title: "Affirmez Votre Présence.",
    body: "Un univers architectural conçu pour une nouvelle expression de confiance féminine.",
    shop: "Entrer dans la boutique",
    discover: "Découvrir TIUCI",
    showroom: "Showroom principal",
    language: "Langue",
  },
  ar: {
    dir: "rtl",
    nav: ["وصل حديثاً", "المجموعات", "عالم تييوسي"],
    eyebrow: "أول بوتيك لتيوسي",
    title: "ارتدي حضورك.",
    body: "عالم معماري صُمم لإطلالة تعبر عن ثقة المرأة الحديثة.",
    shop: "ادخلي البوتيك",
    discover: "اكتشفي تييوسي",
    showroom: "قاعة العرض الرئيسية",
    language: "اللغة",
  },
};

export function TiuciHome({ locale }: { locale: Locale }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [activeZone, setActiveZone] = useState<string | null>(null);
  const text = copy[locale];

  return (
    <div className="tiuci-app" dir={text.dir}>
      <header className="site-header">
        <button
          className="icon-button menu-button"
          type="button"
          aria-label="Open menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(true)}
        >
          <Menu size={20} strokeWidth={1.5} />
        </button>

        <nav className="desktop-nav" aria-label="Primary navigation">
          {text.nav.map((item) => (
            <a key={item} href="#collections">{item}</a>
          ))}
        </nav>

        <Link className="wordmark" href={`/${locale}`} aria-label="TIUCI home">
          TIUCI
        </Link>

        <div className="header-actions">
          <button className="icon-button" type="button" aria-label="Search" onClick={() => setSearchOpen(true)}>
            <Search size={19} strokeWidth={1.5} />
          </button>
          <button
            className="bag-button"
            type="button"
            aria-label="Open shopping bag"
            onClick={() => setBagOpen(true)}
          >
            <ShoppingBag size={19} strokeWidth={1.5} />
            <span>0</span>
          </button>
        </div>
      </header>

      {menuOpen && (
        <div className="menu-panel" role="dialog" aria-modal="true" aria-label="Navigation">
          <button
            className="icon-button menu-close"
            type="button"
            aria-label="Close menu"
            onClick={() => setMenuOpen(false)}
          >
            <X size={22} strokeWidth={1.5} />
          </button>
          <nav>
            {text.nav.map((item) => (
              <a key={item} href="#collections" onClick={() => setMenuOpen(false)}>{item}</a>
            ))}
          </nav>
        </div>
      )}

      {bagOpen && (
        <div className="bag-panel" role="dialog" aria-modal="true" aria-label="Shopping bag">
          <div className="bag-header">
            <span>Shopping bag</span>
            <button className="icon-button" type="button" aria-label="Close bag" onClick={() => setBagOpen(false)}>
              <X size={20} strokeWidth={1.5} />
            </button>
          </div>
          <div className="bag-empty">
            <p>Your bag is waiting.</p>
            <Link href={`/${locale}/bag`} onClick={() => setBagOpen(false)}>View shopping bag</Link>
          </div>
        </div>
      )}

      {searchOpen && (
        <div className="search-panel" role="dialog" aria-modal="true" aria-label="Search">
          <form className="search-bar" action={`/${locale}/search`}>
            <Search size={18} strokeWidth={1.5} />
            <input name="q" autoFocus type="search" placeholder="Search collections" aria-label="Search collections" />
            <button className="icon-button" type="button" aria-label="Close search" onClick={() => setSearchOpen(false)}>
              <X size={20} strokeWidth={1.5} />
            </button>
          </form>
        </div>
      )}

      <main>
        <section className="hero" aria-labelledby="hero-title">
          <div className="architecture" aria-label="Interactive architectural showroom preview">
            <ShowroomCanvas />
            <div className="sun-glow" />
            <div className="arch arch-left" />
            <div className="arch arch-right" />
            <div className="back-wall" />
            <div className="floor-plane" />
            <div className="pedestal pedestal-one" />
            <div className="pedestal pedestal-two" />
            <div className="silhouette silhouette-one">
              <span className="head" />
              <span className="neck" />
              <span className="dress" />
            </div>
            <div className="silhouette silhouette-two">
              <span className="head" />
              <span className="neck" />
              <span className="dress" />
            </div>
            <button
              className="hotspot hotspot-one"
              type="button"
              aria-label="Explore collection zone one"
              onClick={() => setActiveZone("Opening collection")}
            >
              <span>01</span>
            </button>
            <button
              className="hotspot hotspot-two"
              type="button"
              aria-label="Explore collection zone two"
              onClick={() => setActiveZone("Evening forms")}
            >
              <span>02</span>
            </button>
            {activeZone && (
              <button className="zone-card" type="button" onClick={() => setActiveZone(null)}>
                <span>Collection zone</span>
                <strong>{activeZone}</strong>
              </button>
            )}
          </div>

          <motion.div
            className="hero-copy"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.25 }}
          >
            <p className="eyebrow">{text.eyebrow}</p>
            <h1 id="hero-title" className="editorial">{text.title}</h1>
            <p className="hero-body">{text.body}</p>
            <Link className="primary-action" href={`/${locale}/shop`}>
              <span>{text.shop}</span>
              <span aria-hidden="true">→</span>
            </Link>
          </motion.div>

          <div className="scene-label" aria-hidden="true">
            <span>37.28° N</span>
            <span>{text.showroom}</span>
          </div>
        </section>

        <section className="world-section" id="collections" aria-labelledby="world-title">
          <div className="section-heading">
            <p className="eyebrow">THE TIUCI WORLD</p>
            <h2 id="world-title" className="editorial">A study in presence</h2>
          </div>
          <div className="collection-grid">
            <article>
              <div className="collection-art art-sculpture"><span>01</span></div>
              <div className="collection-meta">
                <h3 className="editorial">The opening collection</h3>
                <p>Designed to make an entrance.</p>
              </div>
            </article>
            <article>
              <div className="collection-art art-silk"><span>02</span></div>
              <div className="collection-meta">
                <h3 className="editorial">Evening forms</h3>
                <p>Shape, movement, quiet confidence.</p>
              </div>
            </article>
          </div>
        </section>

        <section className="brand-section">
          <p className="eyebrow">OUR POINT OF VIEW</p>
          <h2 className="editorial">Elegance is not decoration.<br />It is a way of arriving.</h2>
          <a href="#collections">{text.discover}</a>
        </section>
      </main>

      <footer>
        <Link className="wordmark footer-mark" href={`/${locale}`}>TIUCI</Link>
        <nav aria-label="Language selection">
          <Link href="/en" aria-current={locale === "en" ? "page" : undefined}>EN</Link>
          <Link href="/fr" aria-current={locale === "fr" ? "page" : undefined}>FR</Link>
          <Link href="/ar" aria-current={locale === "ar" ? "page" : undefined}>AR</Link>
        </nav>
      </footer>
    </div>
  );
}
