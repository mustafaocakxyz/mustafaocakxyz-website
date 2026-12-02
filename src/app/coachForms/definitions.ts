import type { CoachFormDefinition } from './types';

/** Fallback if the database definition cannot be loaded. Keep in sync with 040_coach_forms.sql. */
export const KORAY_KALFA_DEFINITION: CoachFormDefinition = {
  collectName: false,
  defaultRespondentName: 'Koray Kalfa',
  submitLabel: 'Gönder',
  steps: [
    {
      id: 'onceki-donem',
      title: 'Önceki döneme dair sorularım',
      description: 'Kısa ya da uzun, aklına gelen her şeyi yazabilirsin.',
      questions: [
        {
          id: 'prev_ayt_geo',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'AYT Geometri nasıldı? Yerleşmeyen veya çok yanlış çıkardığımız konular var mı, yoksa genel olarak iyi miydi?',
        },
        {
          id: 'prev_twins_sb',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'AYT Matematik Twins SB ilerletme rutini verimli mi? Ne sıklıkta yanlışlarımız çıkıyor? Kaçıncı sayfadayız?',
        },
        {
          id: 'prev_tyt_mat_deneme',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'Kaç tane TYT Matematik denemesi çözdük ve net(ler)imiz kaç geldi?',
        },
        {
          id: 'prev_serbest',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'Serbest konu + soru çalışmaları verimli oluyor mu?',
        },
        {
          id: 'prev_paragraf',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'Paragraf rutinimiz verimli mi? Sürekliliği koruyabiliyor muyuz? Doğru oranımız nasıl, kaç soruda kaç doğru yapıyoruz?',
        },
      ],
    },
    {
      id: 'yeni-donem',
      title: 'Yeni döneme dair sorularım',
      description: 'Tercihin yoksa boş bırakma; “bilmiyorum” veya “sen seç” yazman yeterli.',
      questions: [
        {
          id: 'next_ayt_fen',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'AYT Fen derslerinden bir tanesini çalışmaya başlayacağız. Ana programımızda AYT Fizik olarak konuşmuştuk, böyle kalsın mı yoksa Kimya veya Biyoloji ile mi başlamak istersin?',
        },
        {
          id: 'next_youtube_vs_kurs',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'Çalışacağımız fen dersinin konularını YouTube’dan mı çalışmak istersin, yoksa X Akademi kursundan mı? X Akademi kursundan çalışacağın senaryoda YouTube ve Yapay Zeka’dan destek alabileceksin.',
          hint: 'Not: Biyoloji için bu soru geçersiz çünkü kurs yok :)',
        },
        {
          id: 'next_hoca',
          type: 'textarea',
          required: false,
          rows: 8,
          label:
            'Eğer YouTube seçeneğini seçtiysen hoca tercihin nedir? Hoca tercihin yoksa ben de önerebilirim.',
          hint: 'Kursu seçtiysen burayı boş bırakabilirsin.',
        },
        {
          id: 'next_soru_bankasi',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'Çalışacağımız fen dersi için çözmek istediğin soru bankaları var mı?',
          hint: 'Tercihin varsa bunları önceleyeceğim, yoksa ben belirleyeceğim.',
        },
      ],
    },
  ],
};

export const NUR_OKUMUS_DEFINITION: CoachFormDefinition = {
  collectName: false,
  defaultRespondentName: 'Nur Okumuş',
  submitLabel: 'Gönder',
  steps: [
    {
      id: 'onceki-donem',
      title: 'Önceki döneme dair sorularım',
      description: 'Kısa ya da uzun, aklına gelen her şeyi yazabilirsin.',
      questions: [
        {
          id: 'prev_ayt_geo',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'AYT Geometri nasıldı? Yerleşmeyen veya çok yanlış çıkardığımız konular var mı, yoksa genel olarak iyi miydi?',
        },
        {
          id: 'prev_rutin_eksik_kapama',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'RUTİN EKSİK KAPAMA çalışmaları verimli oluyor mu?',
        },
        {
          id: 'prev_tyt_mat_deneme',
          type: 'textarea',
          required: false,
          rows: 8,
          label:
            'TYT Matematik deneme neti ortalamamız 32+, bu çok çok iyi bir değer. Bu neti daha da yükseltebilmek için ne yapabileceğinden görüşmede bahsedeceğim.',
          hint: 'Bunun haricinde senin denemelerle alakalı paylaşmak istediğin bir durum varsa yazabilirsin.',
        },
        {
          id: 'prev_serbest',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'Serbest konu + soru çalışmaları verimli oluyor mu?',
        },
        {
          id: 'prev_paragraf',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'Paragraf rutinimiz verimli mi? Sürekliliği koruyabiliyor muyuz? Doğru oranımız nasıl, kaç soruda kaç doğru yapıyoruz?',
        },
      ],
    },
    {
      id: 'yeni-donem',
      title: 'Yeni döneme dair sorularım',
      description: 'Tercihin yoksa boş bırakma; “bilmiyorum” veya “sen seç” yazman yeterli.',
      questions: [
        {
          id: 'next_ayt_fen',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'AYT Fen derslerinden bir tanesini çalışmaya başlayacağız. Ana programımızda AYT Fizik olarak konuşmuştuk, böyle kalsın mı yoksa Kimya veya Biyoloji ile mi başlamak istersin?',
        },
        {
          id: 'next_youtube_vs_kurs',
          type: 'textarea',
          required: true,
          rows: 8,
          label:
            'Çalışacağımız fen dersinin konularını YouTube’dan mı çalışmak istersin, yoksa X Akademi kursundan mı? X Akademi kursundan çalışacağın senaryoda YouTube ve Yapay Zeka’dan destek alabileceksin.',
          hint: 'Not: Biyoloji için bu soru geçersiz çünkü kurs yok :)',
        },
        {
          id: 'next_hoca',
          type: 'textarea',
          required: false,
          rows: 8,
          label:
            'Eğer YouTube seçeneğini seçtiysen hoca tercihin nedir? Hoca tercihin yoksa ben de önerebilirim.',
          hint: 'Kursu seçtiysen burayı boş bırakabilirsin.',
        },
        {
          id: 'next_soru_bankasi',
          type: 'textarea',
          required: true,
          rows: 8,
          label: 'Çalışacağımız fen dersi için çözmek istediğin soru bankaları var mı?',
          hint: 'Tercihin varsa bunları önceleyeceğim, yoksa ben belirleyeceğim.',
        },
      ],
    },
  ],
};

export const COACH_FORM_FALLBACKS: Record<string, { title: string; subtitle: string; definition: CoachFormDefinition }> =
  {
    'koray-kalfa': {
      title: 'Koray Kalfa',
      subtitle: 'Dönem değerlendirmesi',
      definition: KORAY_KALFA_DEFINITION,
    },
    'nur-okumus': {
      title: 'Nur Okumuş',
      subtitle: 'Dönem değerlendirmesi',
      definition: NUR_OKUMUS_DEFINITION,
    },
  };
