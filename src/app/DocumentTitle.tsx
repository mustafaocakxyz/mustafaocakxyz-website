import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const DEFAULT_TITLE = 'mustafaocak.xyz';

const TITLES: Record<string, string> = {
  '/app': 'Giriş',
  '/app/admin': 'Ana Sayfa',
  '/app/admin/chat': 'Sohbet',
  '/app/admin/settings': 'Ayarlar',
  '/app/admin/library': 'Kütüphane',
  '/app/admin/tea': 'Görev Analizi',
  '/app/admin/yca': 'Dün Tamamlama',
  '/app/admin/showcase': 'Kayda değer',
  '/app/admin/form-sonuclari': 'Form Sonuçları',
  '/app/admin/odemeler': 'Ödemeler',
  '/app/student': 'Ana Sayfa',
  '/app/student/chat': 'Sohbet',
  '/app/student/denemeler': 'Denemeler',
  '/app/student/konu': 'Konu & Materyal',
  '/app/student/odeme': 'Ödeme',
  '/app/assistant-test': 'Asistan Değerlendirmesi',
};

export function DocumentTitle() {
  const { pathname } = useLocation();

  useEffect(() => {
    const path = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;
    document.title = TITLES[path] ?? DEFAULT_TITLE;
  }, [pathname]);

  return null;
}
