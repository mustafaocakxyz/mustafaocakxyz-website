import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { GELISIM_SHOPIER_URL, PAYMENT_ACCOUNT_NAME, PAYMENT_IBAN } from '../../data/paymentInfo';
import { claimMyPayment, fetchMyPayment, type MyPayment } from '../api/payments';
import { useAppAuth } from '../AppAuthContext';
import { StudentPageBody, StudentPageFrame, StudentShell } from '../components/StudentShell';
import { ErrorText, LoadingText } from '../preview/AdminPreviewUi';
import { formatPaymentDate, formatPrice } from '../utils/payments';

const Back = styled(Link)`
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  box-sizing: border-box;
  padding: 0 16px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.05);
  color: #c5d0dc;
  font-size: 0.88rem;
  font-weight: 700;
  text-decoration: none;
`;

const Head = styled.div`
  padding: 6px 4px;

  h1 {
    margin: 0;
    font-size: 1.6rem;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  strong {
    display: block;
    margin: 4px 0;
    font-size: 2.1rem;
    font-weight: 800;
    letter-spacing: -0.03em;
  }

  p {
    margin: 0;
    font-size: 0.9rem;
    color: #aebaca;
  }
`;

const Card = styled.section<{ $note?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 16px;
  border-radius: 22px;
  border: 1px solid ${({ $note }) => ($note ? 'rgba(124, 179, 255, 0.32)' : 'rgba(255, 255, 255, 0.1)')};
  background: ${({ $note }) => ($note ? 'rgba(124, 179, 255, 0.09)' : 'rgba(255, 255, 255, 0.05)')};

  h2 {
    margin: 0;
    font-size: 1.02rem;
    font-weight: 800;
  }

  p {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.5;
    color: #d3dbe6;
    overflow-wrap: anywhere;
  }

  b {
    color: #f4f7fb;
  }
`;

const CopyRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;

  p {
    flex: 1;
    min-width: 0;
  }
`;

const Ghost = styled.button<{ $wide?: boolean }>`
  min-height: ${({ $wide }) => ($wide ? '50px' : '44px')};
  flex: none;
  padding: 0 16px;
  border-radius: 15px;
  border: 1px solid rgba(255, 255, 255, 0.2);
  background: ${({ $wide }) => ($wide ? 'rgba(255, 255, 255, 0.07)' : 'transparent')};
  color: #f4f7fb;
  font: inherit;
  font-size: ${({ $wide }) => ($wide ? '0.98rem' : '0.86rem')};
  font-weight: 700;
  cursor: pointer;

  &:disabled {
    opacity: 0.6;
    cursor: wait;
  }
`;

const ShopierLink = styled.a`
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 48px;
  border-radius: 16px;
  background: #f4f7fb;
  color: #0b1220;
  font-size: 0.95rem;
  font-weight: 800;
  text-decoration: none;
`;

function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Ghost
      type="button"
      aria-label={label}
      onClick={() => {
        void navigator.clipboard
          .writeText(value)
          .then(() => {
            setCopied(true);
            window.setTimeout(() => setCopied(false), 2000);
          })
          // The value stays on screen, so it can still be selected by hand.
          .catch(() => {});
      }}
    >
      {copied ? 'Kopyalandı' : 'Kopyala'}
    </Ghost>
  );
}

export function StudentPaymentPage() {
  const { user, isLoading } = useAppAuth();
  const navigate = useNavigate();
  const [payment, setPayment] = useState<MyPayment | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'student') return;
    let active = true;
    fetchMyPayment()
      .then((next) => {
        if (!active) return;
        setPayment(next);
        setState('ready');
      })
      .catch(() => {
        if (active) setState('failed');
      });
    return () => {
      active = false;
    };
  }, [user]);

  if (!isLoading && !user) return <Navigate to="/app" replace />;
  if (user && user.role !== 'student') return <Navigate to="/app/admin" replace />;

  const handleClaim = async () => {
    if (!payment) return;
    setBusy(true);
    setError('');
    try {
      await claimMyPayment(payment.id);
      navigate('/app/student', { replace: true });
    } catch {
      setError('Kaydedilemedi, tekrar dener misin?');
      setBusy(false);
    }
  };

  const discount = payment ? payment.listPrice - payment.payAmount : 0;

  return (
    <StudentShell>
      <StudentPageBody>
        <StudentPageFrame $maxWidth="520px">
          <Back to="/app/student">Geri</Back>

          {isLoading || state === 'loading' ? <LoadingText>Yükleniyor...</LoadingText> : null}
          {state === 'failed' ? <ErrorText>Ödeme bilgilerin yüklenemedi.</ErrorText> : null}
          {state === 'ready' && !payment ? (
            <Head>
              <h1>Bekleyen ödemen yok</h1>
              <p>Yenileme günün yaklaşınca burada göreceksin.</p>
            </Head>
          ) : null}

          {payment ? (
            <>
              <Head>
                <h1>Aylık koçluk</h1>
                <strong>{formatPrice(payment.listPrice)}</strong>
                <p>Yenileme günün: {formatPaymentDate(payment.dueDate)}</p>
              </Head>

              {discount > 0 ? (
                <Card $note>
                  <h2>Sana özel {formatPrice(discount)} indirim</h2>
                  <p>
                    Eski öğrencimiz olduğun için ayda {formatPrice(payment.payAmount)} ödüyorsun. Nasıl
                    kullanacağın aşağıda.
                  </p>
                </Card>
              ) : null}

              <Card>
                <h2>Kart ile</h2>
                {payment.discountCode ? (
                  <CopyRow>
                    <p>
                      İndirim kodu: <b>{payment.discountCode}</b>
                    </p>
                    <CopyButton value={payment.discountCode} label="İndirim kodunu kopyala" />
                  </CopyRow>
                ) : null}
                <ShopierLink href={GELISIM_SHOPIER_URL} target="_blank" rel="noopener noreferrer">
                  Shopier'e git
                </ShopierLink>
              </Card>

              <Card>
                <h2>Havale ile</h2>
                <p>
                  <b>{formatPrice(payment.payAmount)}</b> gönder, açıklamaya adını soyadını ve telefon
                  numaranı yaz.
                </p>
                <CopyRow>
                  <p>
                    {PAYMENT_ACCOUNT_NAME}
                    <br />
                    <b>{PAYMENT_IBAN}</b>
                  </p>
                  <CopyButton value={PAYMENT_IBAN.replace(/\s/g, '')} label="IBAN'ı kopyala" />
                </CopyRow>
              </Card>

              {error ? <ErrorText>{error}</ErrorText> : null}
              {payment.status === 'claimed' ? (
                <LoadingText>Teşekkürler, ödemeni kontrol ediyoruz.</LoadingText>
              ) : (
                <Ghost type="button" $wide disabled={busy} onClick={() => void handleClaim()}>
                  Ödedim
                </Ghost>
              )}
            </>
          ) : null}
        </StudentPageFrame>
      </StudentPageBody>
    </StudentShell>
  );
}
