import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import type { ContactFormData } from '@/types/github';
import { GITHUB_CONFIG, CONTACT_CONFIG, getProfile } from '@/data/profile';

const schema = z.object({
  senderName: z.string().trim().min(2).max(100),
  subject: z.string().trim().min(5).max(150),
  message: z.string().trim().min(20).max(2000),
});

type FormErrors = Partial<Record<keyof ContactFormData, true>>;

const FIELDS = ['senderName', 'subject', 'message'] as const;
const FOCUSABLE = 'a[href], button:not(:disabled), input, textarea, summary';

interface ContactModalProps {
  readonly isOpen: boolean;
  readonly onClose: () => void;
}

type Status = 'idle' | 'ready';

function inferLabels(form: ContactFormData): string[] {
  const combined = (form.subject + ' ' + form.message).toLowerCase();
  const labels: string[] = [];
  if (/freelance|mission|prestation|contrat/.test(combined)) labels.push('freelance');
  if (/cdi|emploi|poste|recrutement|recruteur|opportunit/.test(combined)) labels.push('job-offer');
  if (/collaboration|partenariat|partner/.test(combined)) labels.push('collaboration');
  if (/bug|erreur|probl[eè]me|issue/.test(combined)) labels.push('bug');
  if (/question|info|renseignement/.test(combined)) labels.push('question');
  return labels.length > 0 ? labels : ['contact'];
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function keepFocusInside(event: KeyboardEvent, box: HTMLElement | null): void {
  const targets = [...(box?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
    (element) => !element.closest('details:not([open]) > :not(summary)')
  );
  const first = targets[0];
  const last = targets[targets.length - 1];
  const active = document.activeElement;
  const outside = !box?.contains(active);
  if (event.shiftKey && (outside || active === first || active === box)) {
    event.preventDefault();
    last?.focus();
  } else if (!event.shiftKey && (outside || active === last)) {
    event.preventDefault();
    first?.focus();
  }
}

interface SuccessViewProps {
  readonly issueUrl: string;
  readonly onClose: () => void;
}

function SuccessView({ issueUrl, onClose }: SuccessViewProps) {
  const { t } = useTranslation();
  return (
    <motion.div className="modal__success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
      <div className="modal__success-icon" aria-hidden="true">
        <i className="bi bi-box-arrow-up-right" />
      </div>
      <h2 id="modal-title" role="status">
        {t('modal.success.title')}
      </h2>
      <p>{t('modal.success.body')}</p>
      <a href={issueUrl} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--lg">
        <i className="bi bi-github" />
        {t('modal.success.open')}
      </a>
      <button className="modal__success-back" onClick={onClose}>
        {t('modal.success.back')}
      </button>
    </motion.div>
  );
}

function PrivateContact({ lang }: { readonly lang: 'fr' | 'en' }) {
  const { t } = useTranslation();
  const whatsapp = CONTACT_CONFIG.whatsapp.replace(/\D/g, '');
  return (
    <div className="modal__private">
      <a
        href={getProfile(lang).profileUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="btn btn--primary"
        aria-label={`${t('modal.linkedin')} — ${t('hero.newTab')}`}
      >
        <i className="bi bi-linkedin" aria-hidden="true" /> {t('modal.linkedin')}
      </a>
      {whatsapp && (
        <a
          href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(CONTACT_CONFIG.whatsappPrefill(lang))}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn--whatsapp"
        >
          <i className="bi bi-whatsapp" aria-hidden="true" /> {t('modal.whatsappCta')}
        </a>
      )}
    </div>
  );
}

function FieldError({ field, errors }: { readonly field: keyof ContactFormData; readonly errors: FormErrors }) {
  const { t } = useTranslation();
  if (!errors[field]) return null;
  return (
    <span id={`${field}-error`} className="form-field__error">
      {t(`modal.errors.${field}`)}
    </span>
  );
}

function errorProps(field: keyof ContactFormData, errors: FormErrors) {
  return errors[field] ? { 'aria-invalid': true, 'aria-describedby': `${field}-error` } : {};
}

interface GithubFormProps {
  readonly form: ContactFormData;
  readonly errors: FormErrors;
  readonly onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  readonly onSubmit: (e: React.FormEvent) => void;
}

function GithubForm({ form, errors, onChange, onSubmit }: GithubFormProps) {
  const { t } = useTranslation();
  return (
    <form className="modal__form" onSubmit={onSubmit} noValidate>
      <div className="form-field">
        <label className="form-field__label" htmlFor="senderName">
          {t('modal.name.label')}
        </label>
        <input
          id="senderName"
          {...errorProps('senderName', errors)}
          name="senderName"
          type="text"
          className={'form-field__input' + (errors.senderName ? ' form-field__input--error' : '')}
          placeholder={t('modal.name.placeholder')}
          value={form.senderName}
          onChange={onChange}
          autoComplete="name"
        />
        <FieldError field="senderName" errors={errors} />
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="subject">
          {t('modal.subject.label')}
        </label>
        <input
          id="subject"
          {...errorProps('subject', errors)}
          name="subject"
          type="text"
          className={'form-field__input' + (errors.subject ? ' form-field__input--error' : '')}
          placeholder={t('modal.subject.placeholder')}
          value={form.subject}
          onChange={onChange}
        />
        <FieldError field="subject" errors={errors} />
      </div>

      <div className="form-field">
        <label className="form-field__label" htmlFor="message">
          {t('modal.message.label')}
        </label>
        <textarea
          id="message"
          {...errorProps('message', errors)}
          name="message"
          rows={5}
          maxLength={2000}
          className={'form-field__input form-field__textarea' + (errors.message ? ' form-field__input--error' : '')}
          placeholder={t('modal.message.placeholder')}
          value={form.message}
          onChange={onChange}
        />
        <div className="form-field__footer">
          <FieldError field="message" errors={errors} />
          <span className="form-field__count">{form.message.length}/2000</span>
        </div>
      </div>

      <button type="submit" className="btn btn--primary btn--full">
        <i className="bi bi-github" aria-hidden="true" />
        {t('modal.submit')}
      </button>
    </form>
  );
}

// ─── Main component ────────────────────────────────────────────────────────────

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language.startsWith('en') ? 'en' : 'fr';
  const [form, setForm] = useState<ContactFormData>({
    senderName: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [issueUrl, setIssueUrl] = useState<string | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // The keyboard stays in the dialog, then goes back to the button that opened it.
  useEffect(() => {
    if (!isOpen) return;
    const opener = document.activeElement as HTMLElement | null;
    boxRef.current?.focus();
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key === 'Tab') keepFocusInside(e, boxRef.current);
    };
    document.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
      opener?.focus?.();
    };
  }, [isOpen]);

  const validate = (): boolean => {
    const result = schema.safeParse(form);
    if (result.success) {
      setErrors({});
      return true;
    }
    const errs: FormErrors = {};
    result.error.issues.forEach((issue) => {
      errs[issue.path[0] as keyof ContactFormData] = true;
    });
    setErrors(errs);
    const firstWrong = FIELDS.find((field) => errs[field]);
    if (firstWrong) document.getElementById(firstWrong)?.focus();
    return false;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof ContactFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const labels = inferLabels(form);
    const title = encodeURIComponent('[Contact] ' + form.subject);
    const body = encodeURIComponent('**De :** ' + form.senderName + '\n\n' + form.message + '\n\n---\n*CV en ligne*');
    const url =
      'https://github.com/' +
      GITHUB_CONFIG.owner +
      '/' +
      GITHUB_CONFIG.repo +
      '/issues/new?title=' +
      title +
      '&body=' +
      body +
      '&labels=' +
      encodeURIComponent(labels.join(','));

    setIssueUrl(url);
    setStatus('ready');
  };

  const handleClose = () => {
    onClose();
    // An unfinished message is kept for the next opening; one handed over to GitHub is cleared.
    if (status !== 'ready') return;
    setTimeout(() => {
      setForm({ senderName: '', subject: '', message: '' });
      setStatus('idle');
      setIssueUrl(null);
    }, 300);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            className="modal-backdrop"
            data-testid="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
          />

          {/* Modal wrapper (full-screen flex container) */}
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className="modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Animated box */}
            <motion.div
              ref={boxRef}
              tabIndex={-1}
              className="modal__box"
              initial={{ y: 40, scale: 0.97 }}
              animate={{ y: 0, scale: 1 }}
              exit={{ y: 40, scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
            >
              <button className="modal__close" onClick={handleClose} aria-label={t('a11y.close')}>
                <i className="bi bi-x-lg" aria-hidden="true" />
              </button>

              {status === 'ready' && issueUrl ? (
                <SuccessView issueUrl={issueUrl} onClose={handleClose} />
              ) : (
                <>
                  <div className="modal__header">
                    <h2 id="modal-title" className="modal__title">
                      <span className="gradient-text">{t('modal.title')}</span>
                    </h2>
                    <p className="modal__subtitle">{t('modal.subtitle')}</p>
                  </div>

                  <PrivateContact lang={lang} />

                  <details className="modal__public">
                    <summary>{t('modal.publicTitle')}</summary>
                    <p>{t('modal.publicNote')}</p>
                    <GithubForm form={form} errors={errors} onChange={handleChange} onSubmit={handleSubmit} />
                  </details>
                </>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
