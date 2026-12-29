import React from 'react';
import { CheckCircle2, LoaderCircle, MessageSquareText } from 'lucide-react';
import { Button, ModalDialog } from '../../components';

const GOOGLE_FORM_URL = 'https://forms.gle/51Kh22KN6rD6CnP67';
const WEB_APP_URL = import.meta.env.VITE_GOOGLE_FORMS_FEEDBACK_URL?.trim() ?? '';
const SCREENS = [
  'Home',
  'Lessons',
  'Guide (Grammar Guide)',
  'Progress',
  'Story Introduction',
  'Learn',
  'Guided Practice',
  'Independent Practice',
  'Test',
  'Lesson Completion',
];

interface SubmissionPayload {
  requestId: string;
  name: string;
  email: string;
  screens: string[];
  comments: string;
  website: string;
}

interface FeedbackFormModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FeedbackFormModal: React.FC<FeedbackFormModalProps> = ({ isOpen, onClose }) => {
  const [payload, setPayload] = React.useState<SubmissionPayload | null>(null);
  const [status, setStatus] = React.useState<'idle' | 'submitting' | 'submitted' | 'error'>('idle');
  const [error, setError] = React.useState('');
  const frameRef = React.useRef<HTMLIFrameElement | null>(null);
  const submitFormRef = React.useRef<HTMLFormElement | null>(null);
  const visibleFormRef = React.useRef<HTMLFormElement | null>(null);
  const pendingRequestIdRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    if (status === 'submitting') submitFormRef.current?.submit();
  }, [payload, status]);

  React.useEffect(() => {
    if (status !== 'submitting' || !payload) return;

    const timeout = window.setTimeout(() => {
      if (pendingRequestIdRef.current !== payload.requestId) return;
      pendingRequestIdRef.current = null;
      setStatus('error');
      setError('We could not confirm delivery. Please try again or use the Google Form link below.');
    }, 20000);

    const handleResult = (event: MessageEvent<unknown>) => {
      if (event.source !== frameRef.current?.contentWindow) return;
      if (!event.data || typeof event.data !== 'object') return;
      const result = event.data as { type?: string; requestId?: string; ok?: boolean };
      if (result.type !== 'gq-feedback-result' || result.requestId !== pendingRequestIdRef.current) return;

      window.clearTimeout(timeout);
      pendingRequestIdRef.current = null;
      if (result.ok) {
        setStatus('submitted');
        setError('');
        visibleFormRef.current?.reset();
      } else {
        setStatus('error');
        setError('Your feedback could not be submitted. Please try again or use the Google Form link below.');
      }
    };

    window.addEventListener('message', handleResult);
    return () => {
      window.clearTimeout(timeout);
      window.removeEventListener('message', handleResult);
    };
  }, [payload, status]);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!WEB_APP_URL) return;

    const values = new FormData(event.currentTarget);
    const requestId = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const nextPayload: SubmissionPayload = {
      requestId,
      name: String(values.get('name') ?? '').trim(),
      email: String(values.get('email') ?? '').trim(),
      screens: values.getAll('screens').map(String),
      comments: String(values.get('comments') ?? '').trim(),
      website: String(values.get('website') ?? ''),
    };

    pendingRequestIdRef.current = requestId;
    setPayload(nextPayload);
    setError('');
    setStatus('submitting');
  };

  const handleClose = () => {
    if (status !== 'submitting') {
      setPayload(null);
      setStatus('idle');
      setError('');
    }
    onClose();
  };

  return (
    <ModalDialog
      isOpen={isOpen}
      onClose={handleClose}
      ariaLabelledBy="grammar-quest-feedback-title"
      ariaDescribedBy="grammar-quest-feedback-description"
      placement="center"
      dialogClassName="w-full max-w-xl max-h-[94dvh] overflow-hidden rounded-[20px] bg-white dark:bg-[#1B2238] dark:border dark:border-[#3A466D] shadow-2xl"
    >
      <div className="flex max-h-[94dvh] flex-col">
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-[#E5E2D9] dark:border-[#2E3859] px-4 py-3 sm:px-5">
          <div>
            <h2 id="grammar-quest-feedback-title" className="font-heading text-lg font-bold text-[#263A70] dark:text-[#F3EFE4]">
              Share feedback
            </h2>
            <p id="grammar-quest-feedback-description" className="text-sm text-[#4B5C8A] dark:text-[#B4B9CE]">
              Tell us what you think about Grammar Quest.
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close feedback form"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#263A70] dark:text-[#F3EFE4] hover:bg-[#F5F2EA] dark:hover:bg-[#252E4A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#FFC64B]"
          >
            <span aria-hidden="true" className="text-2xl leading-none">×</span>
          </button>
        </div>

        {!WEB_APP_URL ? (
          <div className="space-y-4 px-4 py-5 sm:px-5">
            <p className="text-sm leading-relaxed text-[#4B5C8A] dark:text-[#B4B9CE]">
              In-app submission needs the Google Apps Script endpoint to be configured. You can still send feedback using the original form.
            </p>
            <a
              href={GOOGLE_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[12px] bg-[#1B2250] dark:bg-[#FFC64B] px-4 py-2 text-sm font-bold text-white dark:text-[#1B2559] hover:bg-[#263A70] dark:hover:bg-[#F7B831] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#FFC64B]"
            >
              Open Google Form
            </a>
          </div>
        ) : status === 'submitted' ? (
          <div className="space-y-3 px-5 py-8 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-[#16845B] dark:text-[#5EEAD4]" aria-hidden="true" />
            <h3 className="font-heading text-lg font-bold text-[#263A70] dark:text-[#F3EFE4]">Thank you for your feedback!</h3>
            <p className="text-sm text-[#4B5C8A] dark:text-[#B4B9CE]">Your response has been added to the Grammar Quest feedback form.</p>
            <Button variant="primary" size="sm" onClick={handleClose}>Done</Button>
          </div>
        ) : (
          <form
            ref={visibleFormRef}
            onSubmit={handleSubmit}
            className="space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1.5 text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">
                <span>Your name <span className="font-normal text-[#6B6557] dark:text-[#B4B9CE]">(optional)</span></span>
                <input name="name" autoComplete="name" maxLength={120} className="min-h-11 w-full rounded-[10px] border border-[#D7D2C5] dark:border-[#3A466D] bg-white dark:bg-[#141A2B] px-3 text-sm font-normal text-[#263A70] dark:text-[#F3EFE4] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#FFC64B]" />
              </label>
              <label className="space-y-1.5 text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">
                <span>Your email <span aria-hidden="true" className="text-[#B42318] dark:text-[#FCA5A5]">*</span></span>
                <input name="email" type="email" autoComplete="email" required maxLength={254} className="min-h-11 w-full rounded-[10px] border border-[#D7D2C5] dark:border-[#3A466D] bg-white dark:bg-[#141A2B] px-3 text-sm font-normal text-[#263A70] dark:text-[#F3EFE4] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#FFC64B]" />
              </label>
            </div>

            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">Which Grammar Quest screens have you used?</legend>
              <div className="grid gap-x-3 gap-y-1 sm:grid-cols-2">
                {SCREENS.map((screen) => (
                  <label key={screen} className="flex min-h-9 items-center gap-2 text-sm text-[#333333] dark:text-[#E5E2D9]">
                    <input type="checkbox" name="screens" value={screen} className="h-4 w-4 accent-[#263A70] dark:accent-[#FFC64B]" />
                    <span>{screen}</span>
                  </label>
                ))}
              </div>
            </fieldset>

            <label className="block space-y-1.5 text-sm font-semibold text-[#263A70] dark:text-[#F3EFE4]">
              <span>Did you experience any bugs, crashes or UI issues? Do you have any suggestions? <span aria-hidden="true" className="text-[#B42318] dark:text-[#FCA5A5]">*</span></span>
              <textarea name="comments" required maxLength={5000} rows={4} className="w-full resize-y rounded-[10px] border border-[#D7D2C5] dark:border-[#3A466D] bg-white dark:bg-[#141A2B] px-3 py-2 text-sm font-normal text-[#263A70] dark:text-[#F3EFE4] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#263A70] dark:focus-visible:outline-[#FFC64B]" />
            </label>

            <label aria-hidden="true" className="pointer-events-none absolute -left-[10000px] top-auto h-px w-px overflow-hidden">
              Website <input name="website" tabIndex={-1} autoComplete="off" />
            </label>

            {error ? (
              <div role="alert" className="space-y-2 rounded-[12px] bg-[#FEE8E7] dark:bg-[#311A1D] px-3 py-2.5 text-sm text-[#8F1D1D] dark:text-[#FCA5A5]">
                <p>{error}</p>
                <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-2">
                  Open the original Google Form
                </a>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E5E2D9] dark:border-[#2E3859] pt-3">
              <p className="max-w-xs text-xs text-[#6B6557] dark:text-[#B4B9CE]">
                Need to attach a file?{' '}
                <a href={GOOGLE_FORM_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#263A70] dark:text-[#FFC64B] underline underline-offset-2">
                  Use the original Google Form
                </a>
                . Google may require sign-in for uploads.
              </p>
              <Button type="submit" variant="primary" disabled={status === 'submitting'}>
                {status === 'submitting' ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Sending…</> : 'Submit feedback'}
              </Button>
            </div>
          </form>
        )}

        {WEB_APP_URL ? (
          <>
            <iframe
              ref={frameRef}
              name="gq-feedback-submit-frame"
              title="Feedback submission status"
              tabIndex={-1}
              aria-hidden="true"
              className="hidden"
            />
            <form
              ref={submitFormRef}
              action={WEB_APP_URL}
              method="post"
              target="gq-feedback-submit-frame"
              className="hidden"
            >
              <input type="hidden" name="requestId" value={payload?.requestId ?? ''} />
              <input type="hidden" name="name" value={payload?.name ?? ''} />
              <input type="hidden" name="email" value={payload?.email ?? ''} />
              {(payload?.screens ?? []).map((screen, index) => (
                <input key={`${screen}-${index}`} type="hidden" name="screens" value={screen} />
              ))}
              <input type="hidden" name="comments" value={payload?.comments ?? ''} />
              <input type="hidden" name="website" value={payload?.website ?? ''} />
            </form>
          </>
        ) : null}
      </div>
    </ModalDialog>
  );
};
