import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPaymentAttentionCount } from '../api/payments';
import { ChatUnreadBadge, TopBarButton } from '../preview/AdminPreviewUi';
import { istanbulToday } from '../utils/payments';

/** Ödemeler entry; the number is claims to check plus overdue payments. */
export function PaymentsTopBarLink() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.visibilityState === 'hidden') return;
      fetchPaymentAttentionCount(istanbulToday())
        .then((next) => {
          if (active) setCount(next);
        })
        .catch(() => {});
    };
    load();
    document.addEventListener('visibilitychange', load);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', load);
    };
  }, []);

  return (
    <TopBarButton as={Link} to="/app/admin/odemeler" style={{ gap: 8 }}>
      Ödemeler
      {count > 0 ? (
        <ChatUnreadBadge aria-label={`${count} ödeme ilgi bekliyor`}>{count}</ChatUnreadBadge>
      ) : null}
    </TopBarButton>
  );
}
