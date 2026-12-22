import { GradientTitle } from '../components/GradientTitle';
import {
  BackLink,
  InfoBlock,
  InfoLabel,
  InfoRow,
  InfoValue,
  PaymentContent,
  SurfaceCard,
  WarningText,
} from '../components/PaymentUI';
import { DetailLayout } from '../components/PageLayout';
import { PAYMENT_ACCOUNT_NAME, PAYMENT_IBAN } from '../data/paymentInfo';

export function GelisimProgramiHavalePage() {
  return (
    <DetailLayout>
      <GradientTitle $detail>Hesap Bilgileri</GradientTitle>
      <PaymentContent>
        <SurfaceCard $delay="0.4s">
          <InfoBlock>
            <InfoRow>
              <InfoLabel>İsim Soyisim</InfoLabel>
              <InfoValue>{PAYMENT_ACCOUNT_NAME}</InfoValue>
            </InfoRow>
            <InfoRow>
              <InfoLabel>IBAN</InfoLabel>
              <InfoValue>{PAYMENT_IBAN}</InfoValue>
            </InfoRow>
          </InfoBlock>
        </SurfaceCard>

        <SurfaceCard $delay="0.55s">
          <WarningText>
            Lütfen açıklamaya isim soyisim ve telefon numarası yazdığınızdan
            emin olun. En geç 24 saat içerisinde sizinle iletişime geçeceğiz.
          </WarningText>
        </SurfaceCard>

        <SurfaceCard $delay="0.7s">
          <WarningText>
            Havale yapacağınız hesap bilgileri kişisel bir hesap değil, İçerik
            Üreticilerine Yönelik Vergi Muafiyeti kapsamında bulunan bir İstisna
            Hesabı'na aittir ve otomatik olarak vergilendirilmektedir.
          </WarningText>
        </SurfaceCard>

        <BackLink to="/gelisim-programi/odeme">Geri Dön</BackLink>
      </PaymentContent>
    </DetailLayout>
  );
}
