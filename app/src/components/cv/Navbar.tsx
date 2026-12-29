import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { getProfile } from '@/data/profile';
import { scrollToElement } from '@/utils/motionPreference';

export function Navbar({ onContactClick }: { onContactClick: () => void }) {
  const { t, i18n } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr';
  const profile = getProfile(lang);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 60);
    window.addEventListener('scroll', h, { passive: true });
    return () => window.removeEventListener('scroll', h);
  }, []);

  const navKeys = ['impact', 'experiences', 'stack', 'projects', 'education'] as const;

  const handleAnchor = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToElement(document.getElementById(id));
  };

  const links = navKeys.map((key) => (
    <li key={key}>
      <a href={'#' + key} className="navbar__link" onClick={(e) => handleAnchor(e, key)} data-hover="true">
        {t('nav.' + key)}
      </a>
    </li>
  ));

  const closeMenuOnChoice = (e: React.MouseEvent<HTMLDetailsElement>) => {
    if ((e.target as HTMLElement).closest('a')) e.currentTarget.open = false;
  };

  const closeMenuOnEscape = (e: React.KeyboardEvent<HTMLDetailsElement>) => {
    if (e.key !== 'Escape' || !e.currentTarget.open) return;
    e.currentTarget.open = false;
    e.currentTarget.querySelector('summary')?.focus();
  };

  const switchLang = () => i18n.changeLanguage(lang === 'fr' ? 'en' : 'fr');

  return (
    <AnimatePresence>
      {scrolled && (
        <motion.nav
          className="navbar"
          role="navigation"
          aria-label={t('nav.ariaLabel') as string}
          initial={{ y: -64, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -64, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        >
          <div className="navbar__inner">
            <span className="navbar__logo gradient-text" aria-label={`@${profile.firstName.toLowerCase()} — accueil`}>
              @{profile.firstName.toLowerCase()}
            </span>
            <ul className="navbar__links">{links}</ul>
            <details className="navbar__menu" onClick={closeMenuOnChoice} onKeyDown={closeMenuOnEscape}>
              <summary>{t('nav.sections')}</summary>
              <ul>{links}</ul>
            </details>
            <div className="navbar__controls">
              <button
                className="ctrl-btn"
                onClick={switchLang}
                data-hover="true"
                aria-label={lang === 'fr' ? 'Switch to English' : 'Passer en français'}
                aria-pressed={lang === 'en' || undefined}
                type="button"
              >
                {lang === 'fr' ? 'EN' : 'FR'}
              </button>
              <button
                className="ctrl-btn ctrl-btn--print"
                onClick={() => globalThis.print()}
                data-hover="true"
                aria-label={lang === 'fr' ? 'Télécharger en PDF' : 'Download as PDF'}
                type="button"
                title={lang === 'fr' ? 'Imprimer / PDF' : 'Print / PDF'}
              >
                <i className="bi bi-printer" aria-hidden="true" />
              </button>
              <ThemeToggle />
              <button
                className="btn btn--primary btn--sm"
                onClick={onContactClick}
                data-hover="true"
                type="button"
                aria-label={t('nav.contact') as string}
              >
                {t('nav.contact')}
              </button>
            </div>
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
