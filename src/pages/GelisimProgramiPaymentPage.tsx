import { GradientTitle } from '../components/GradientTitle';
import {
  BackLink,
  PaymentActionLink,
  PaymentActionRouterLink,
  PaymentContent,
  PaymentOptionCard,
  PaymentOptionLabel,
  ProductSubtitle,
} from '../components/PaymentUI';
import { DetailLayout } from '../components/PageLayout';
import { GELISIM_SHOPIER_URL } from '../data/paymentInfo';

export function GelisimProgramiPaymentPage() {
  return (
    <DetailLayout>
      <GradientTitle $detail>Ödeme</GradientTitle>
      <PaymentContent>
        <ProductSubtitle>6900₺ (aylık)</ProductSubtitle>

        <PaymentOptionCard $delay="0.5s">
          <PaymentOptionLabel>Kart ile Ödeme</PaymentOptionLabel>
          <PaymentActionLink
            href={GELISIM_SHOPIER_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            Shopier'e Git
          </PaymentActionLink>
        </PaymentOptionCard>

        <PaymentOptionCard $delay="0.65s">
          <PaymentOptionLabel>Havale ile Ödeme</PaymentOptionLabel>
          <PaymentActionRouterLink to="/gelisim-programi/odeme/havale">
            Hesap Bilgileri
          </PaymentActionRouterLink>
        </PaymentOptionCard>

        <BackLink to="/gelisim-programi">Geri Dön</BackLink>
      </PaymentContent>
    </DetailLayout>
  );
}
