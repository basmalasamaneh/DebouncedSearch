import React, { useState, useCallback, useId, useEffect } from 'react';
import { validateEmail, isEmailEmpty } from './emailValidator';
import { subscribe } from './subscribeApi';
import { useDebounce } from './useDebounce';

type FormStatus = 'idle' | 'submitting' | 'success' | 'error';

const SubscribeCard: React.FC = () => {
  const [email, setEmail] = useState('');
  const [touched, setTouched] = useState(false);
  const [status, setStatus] = useState<FormStatus>('idle');
  const [apiError, setApiError] = useState<string | null>(null);
  const [warningDismissed, setWarningDismissed] = useState(false);

  const debouncedEmail = useDebounce(email, 500);

  useEffect(() => {
    setWarningDismissed(false);
  }, [email]);

  const inputId = useId();
  const errorId = useId();
  const warningId = useId();
  const helperTextId = useId();

  const validationLive = validateEmail(touched ? email : debouncedEmail);
  const validationSubmit = validateEmail(email);

  const showError = touched && !validationLive.valid;
  const showWarning =
    touched &&
    validationLive.valid &&
    !!validationLive.warning &&
    !warningDismissed;

  const isDisabled =
    isEmailEmpty(email) || !validationSubmit.valid || status === 'submitting';

  const activeError = showError ? validationLive.error : apiError;

  const describedBy = [
    activeError ? errorId : '',
    showWarning ? warningId : '',
    helperTextId,
  ]
    .filter(Boolean)
    .join(' ');

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setEmail(e.target.value);
      setApiError(null);
      if (status === 'error') setStatus('idle');
    },
    [status]
  );

  const handleBlur = useCallback(() => setTouched(true), []);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setTouched(true);
      if (!validationSubmit.valid) return;

      setStatus('submitting');
      setApiError(null);

      try {
        await subscribe(email.trim());
        setStatus('success');
        setEmail('');
        setTouched(false);
        setWarningDismissed(false);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : 'Something went wrong. Please try again.';
        setApiError(msg);
        setStatus('error');
      }
    },
    [email, validationSubmit.valid]
  );

  const handleReset = useCallback(() => {
    setStatus('idle');
    setEmail('');
    setTouched(false);
    setApiError(null);
    setWarningDismissed(false);
  }, []);

  const isValid = touched && !showError && !apiError && email && validationSubmit.valid;

  return (
    <main className="app-bg">

      <div className="orb orb-a" aria-hidden="true" />
      <div className="orb orb-b" aria-hidden="true" />
      <div className="orb orb-c" aria-hidden="true" />

      <div className="card-wrap">
        <div className={`card ${status === 'success' ? 'card--success' : ''}`}>

          <div className="blob blob-1" aria-hidden="true" />
          <div className="blob blob-2" aria-hidden="true" />

          {status === 'success' ? (
            /* ── SUCCESS STATE ── */
            <div className="success-pane" role="status" aria-live="polite" aria-atomic="true">
              <div className="success-ring">
                <svg className="check-svg" viewBox="0 0 56 56" fill="none" aria-hidden="true">
                  <circle className="check-circle" cx="28" cy="28" r="24" />
                  <path className="check-tick" d="M16 28 L24 36 L40 20" />
                </svg>
              </div>
              <h2 className="success-title">Subscribed successfully</h2>
              <p className="success-sub">
                Welcome aboard — great content is on its way to your inbox.
              </p>
              <button type="button" className="btn-again" onClick={handleReset}>
                Subscribe another address
              </button>
            </div>
          ) : (
            <>
              <div className="card-header">
                <div className="logo-mark" aria-hidden="true">
                  <svg viewBox="0 0 32 32" fill="none">
                    <rect x="3" y="7" width="26" height="18" rx="3" stroke="currentColor" strokeWidth="2.5" />
                    <path d="M4 8 L16 18 L28 8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="logo-dot" />
                </div>
                <h1 className="card-title">Stay Updated</h1>
                <p className="card-sub">
                  Join thousands of readers getting the latest insights delivered straight to their inbox.
                </p>
              </div>

              {/* Form */}
              <form
                className="form"
                onSubmit={handleSubmit}
                noValidate
                aria-label="Email subscription form"
              >
                <div className="field">
                  <label htmlFor={inputId} className="field-label">
                    Email address
                  </label>

                  <div
                    className={[
                      'input-wrap',
                      showError || !!apiError ? 'input-wrap--error' : '',
                      showWarning ? 'input-wrap--warn' : '',
                      isValid ? 'input-wrap--ok' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {/* Email icon */}
                    <span className="input-icon" aria-hidden="true">
                      <svg viewBox="0 0 20 20" fill="none">
                        <rect x="2" y="4.5" width="16" height="11" rx="2" stroke="currentColor" strokeWidth="1.6" />
                        <path d="M2 8 L10 13 L18 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                      </svg>
                    </span>

                    <input
                      id={inputId}
                      type="email"
                      className="email-input"
                      placeholder="you@example.com"
                      value={email}
                      onChange={handleChange}
                      onBlur={handleBlur}
                      disabled={status === 'submitting'}
                      aria-required="true"
                      aria-invalid={showError || !!apiError ? 'true' : 'false'}
                      aria-describedby={describedBy || undefined}
                      autoComplete="email"
                      spellCheck={false}
                    />

                    {isValid && (
                      <span className="input-badge input-badge--ok" aria-hidden="true">
                        <svg viewBox="0 0 16 16" fill="none">
                          <path d="M3 8 L6.5 11.5 L13 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      </span>
                    )}
                    {(showError || !!apiError) && (
                      <span className="input-badge input-badge--error" aria-hidden="true">
                        <svg viewBox="0 0 16 16" fill="none">
                          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.6" />
                          <path d="M8 5 V8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                          <circle cx="8" cy="11.2" r="0.9" fill="currentColor" />
                        </svg>
                      </span>
                    )}
                    {showWarning && !showError && !apiError && (
                      <span className="input-badge input-badge--warn" aria-hidden="true">
                        <svg viewBox="0 0 16 16" fill="none">
                          <path d="M8 2 L14.5 14 H1.5 Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
                          <path d="M8 7 V10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                          <circle cx="8" cy="12" r="0.8" fill="currentColor" />
                        </svg>
                      </span>
                    )}
                  </div>

                  {/* Error feedback */}
                  {activeError && (
                    <p
                      id={errorId}
                      className="feedback feedback--error"
                      role="alert"
                      aria-live="assertive"
                    >
                      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.4" />
                        <path d="M7 4.5 V7.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                        <circle cx="7" cy="9.5" r="0.7" fill="currentColor" />
                      </svg>
                      {activeError}
                    </p>
                  )}

                  {showWarning && !activeError && (
                    <div
                      id={warningId}
                      className="feedback feedback--warn"
                      role="alert"
                      aria-live="polite"
                    >
                      <svg viewBox="0 0 14 14" fill="none" aria-hidden="true" className="feedback-icon">
                        <path d="M7 1.5 L13 12.5 H1 Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
                        <path d="M7 6 V8.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                        <circle cx="7" cy="10.5" r="0.7" fill="currentColor" />
                      </svg>
                      <span>{validationLive.warning}</span>
                      <button
                        type="button"
                        className="warn-close"
                        onClick={() => setWarningDismissed(true)}
                        aria-label="Dismiss warning"
                      >
                        <svg viewBox="0 0 10 10" fill="none" aria-hidden="true">
                          <path d="M1.5 1.5 L8.5 8.5 M8.5 1.5 L1.5 8.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>
                    </div>
                  )}

                  <p id={helperTextId} className="helper-text">
                    No spam, ever. Unsubscribe at any time.
                  </p>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  className={`btn-sub ${status === 'submitting' ? 'btn-sub--busy' : ''}`}
                  disabled={isDisabled}
                  aria-disabled={isDisabled}
                  aria-busy={status === 'submitting'}
                >
                  {status === 'submitting' ? (
                    <>
                      <span className="spinner" aria-hidden="true" />
                      <span>Submitting…</span>
                    </>
                  ) : (
                    <>
                      <span>Subscribe</span>
                      <svg className="btn-arrow" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <path d="M4 10 H16 M11 5.5 L16 10 L11 14.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </>
                  )}
                </button>
              </form>

              <div className="card-footer">
                <div className="badges">
                  <span className="badge">
                    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <path d="M7 1L8.8 5.4H13.5L9.6 8.1L11 12.5L7 9.8L3 12.5L4.4 8.1L0.5 5.4H5.2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
                    </svg>
                    Trusted
                  </span>
                  <span className="badge">
                    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <circle cx="7" cy="5" r="3" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M1 13c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    10k+ Subscribers
                  </span>
                  <span className="badge">
                    <svg viewBox="0 0 14 14" fill="none" aria-hidden="true">
                      <rect x="2" y="6" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2" />
                      <path d="M4.5 6V4.5a2.5 2.5 0 0 1 5 0V6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    100% Private
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
};

export default SubscribeCard;
