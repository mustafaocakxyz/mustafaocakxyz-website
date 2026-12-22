import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { claimMyPayment, fetchMyPayment, type MyPayment } from '../api/payments';
import { istanbulToday, paymentBannerCopy } from '../utils/payments';

const Line = styled.div<{ $done?: boolean }>`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 56px;
  box-sizing: border-box;
  padding: 6px 6px 6px 16px;
  border-radius: 18px;
  border: 1px solid ${({ $done }) => ($done ? 'rgba(52, 211, 153, 0.28)' : 'rgba(255, 255, 255, 0.12)')};
  background: ${({ $done }) => ($done ? 'rgba(52, 211, 153, 0.08)' : 'rgba(255, 255, 255, 0.05)')};
  color: #dce4ee;
  font-size: 0.9rem;
  font-weight: 600;

  span {
    flex: 1;
    min-width: 0;
  }

  > svg {
    flex: none;
    color: #34d399;
  }
`;

const Card = styled.section`
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border-radius: 24px;
  border: 1px solid rgba(251, 191, 36, 0.34);
  background: rgba(251, 191, 36, 0.08);

  h2 {
    margin: 0 0 4px;
    font-size: 1.08rem;
    font-weight: 800;
    letter-spacing: -0.02em;
    color: #f4f7fb;
  }

  p {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.45;
    color: #d3dbe6;
  }
`;

const Actions = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
`;

const Button = styled.button<{ $look: 'main' | 'soft' | 'line' | 'text' }>`
  min-height: 44px;
  padding: 0 18px;
  border-radius: 15px;
  font: inherit;
  font-size: 0.94rem;
  font-weight: 700;
  cursor: pointer;
  color: ${({ $look }) => ($look === 'main' ? '#221803' : $look === 'text' ? '#aebaca' : '#f4f7fb')};
  border: 1px solid ${({ $look }) => ($look === 'soft' ? 'rgba(255, 255, 255, 0.2)' : 'transparent')};
  background: ${({ $look }) =>
    $look === 'main'
      ? '#fbbf24'
      : $look === 'soft'
        ? 'rgba(255, 255, 255, 0.06)'
        : $look === 'line'
          ? 'rgba(255, 255, 255, 0.12)'
          : 'transparent'};
  ${({ $look }) => ($look === 'text' ? 'font-size: 0.84rem; margin: -6px 0 -10px;' : '')}

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

const DismissButton = styled.button`
  display: grid;
  place-items: center;
  width: 40px;
  height: 44px;
  flex: none;
  margin-left: -6px;
  padding: 0;
  border: 0;
  background: transparent;
  color: #aebaca;
  cursor: pointer;
`;

const minimizedKey = (id: string) => `payment-minimized:${id}`;

function readMinimized(id: string): boolean {
  try {
    return localStorage.getItem(minimizedKey(id)) === istanbulToday();
  } catch {
    return false;
  }
}

/** Holds the due date it was cleared for, so a postponed payment shows again. */
const dismissedKey = (id: string) => `payment-dismissed:${id}`;

function readDismissed(payment: MyPayment): boolean {
  try {
    return localStorage.getItem(dismissedKey(payment.id)) === payment.dueDate;
  } catch {
    return false;
  }
}

/** Payment reminder on the student home. Renders nothing when nothing is due. */
export function PaymentBanner() {
  const navigate = useNavigate();
  const [payment, setPayment] = useState<MyPayment | null>(null);
  const [minimized, setMinimized] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.visibilityState === 'hidden') return;
      fetchMyPayment()
        .then((next) => {
          if (!active) return;
          setPayment(next);
          setMinimized(next ? readMinimized(next.id) : false);
          setDismissed(next ? readDismissed(next) : false);
        })
        // A failed payment check must never get in the way of the tasks.
        .catch(() => {});
    };
    load();
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', load);
    };
  }, []);

  if (!payment) return null;

  const copy = paymentBannerCopy(payment);
  const openPayment = () => navigate('/app/student/odeme');

  if (copy.kind === 'claimed') {
    return (
      <Line $done>
        <Check size={18} strokeWidth={2.6} />
        <span>{copy.line}</span>
      </Line>
    );
  }

  // Before the due date the student may clear it; from the due date on, only shrink.
  const clearable = copy.kind === 'line';
  if (clearable && dismissed) return null;

  const handleDismiss = () => {
    try {
      localStorage.setItem(dismissedKey(payment.id), payment.dueDate);
    } catch {
      // Private mode: it just comes back on the next visit.
    }
    setDismissed(true);
  };

  if (clearable || minimized) {
    return (
      <Line>
        <span>{copy.line}</span>
        <Button type="button" $look="line" onClick={openPayment}>
          Öde
        </Button>
        {clearable ? (
          <DismissButton type="button" aria-label="Ödeme günüme kadar gizle" onClick={handleDismiss}>
            <X size={18} />
          </DismissButton>
        ) : null}
      </Line>
    );
  }

  const handleClaim = async () => {
    setBusy(true);
    setError('');
    try {
      setPayment(await claimMyPayment(payment.id));
    } catch {
      setError('Kaydedilemedi, tekrar dener misin?');
    } finally {
      setBusy(false);
    }
  };

  const handleMinimize = () => {
    try {
      localStorage.setItem(minimizedKey(payment.id), istanbulToday());
    } catch {
      // Private mode: it just comes back on the next visit.
    }
    setMinimized(true);
  };

  return (
    <Card>
      <div>
        <h2>{copy.title}</h2>
        <p>{copy.text}</p>
        {error ? <p role="alert">{error}</p> : null}
      </div>
      <Actions>
        <Button type="button" $look="main" onClick={openPayment}>
          Öde
        </Button>
        <Button type="button" $look="soft" disabled={busy} onClick={() => void handleClaim()}>
          Ödedim
        </Button>
      </Actions>
      <Button type="button" $look="text" onClick={handleMinimize}>
        Bugünlük küçült
      </Button>
    </Card>
  );
}
