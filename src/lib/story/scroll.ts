/**
 * HIKOYA: scroll hisob-kitobi (Three.js'siz, oddiy matematika)
 *
 * Har bir atir hikoyasi 6 bo'limdan iborat:
 *   0 hero, 1 birinchi notalar, 2 yurak notalar, 3 asos notalar, 4 bir qarashda, 5 xarid
 * Scroll qilganda har safar so'raymiz:
 *   top[i]  — i-bo'limning tepasi ekranning qayerida (0 = tepada, 1 = pastda)
 *   q[i]    — i-bo'lim ichida qancha yurdik (0 = boshi, 1 = oxiri)
 *   stage   — umumiy bosqich: 0 (hero) ... 5 (xarid), masalan 1.5 = 1 va 2 orasida
 */
export const LAST = 5;

export interface Story {
  top: number[];
  q: number[];
  stage: number;
  room: number[]; // matn tepasida qancha joy bor (0..1): telefonda flakon shu joyga sig'adi
  vh: number; // ekran balandligi (px)
}

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => t * t * (3 - 2 * t);
/** x a dan b ga borguncha 0 dan 1 ga yumshoq o'sadi */
export const step = (a: number, b: number, x: number): number => smooth(clamp((x - a) / (b - a)));

/** Bo'limlarning joyi. Faqat o'lcham o'zgarganda qayta o'lchanadi, har scroll'da emas */
export interface Layout {
  sections: { top: number; height: number; room: number }[];
  bottom: number; // hikoyaning oxiri
  vh: number;
}

export const measureStory = (root: HTMLElement, sections: HTMLElement[]): Layout => {
  const vh = window.innerHeight;
  const y = window.scrollY;
  return {
    vh,
    bottom: root.getBoundingClientRect().bottom + y,
    sections: sections.map((section) => {
      const rect = section.getBoundingClientRect();
      const copy = section.querySelector<HTMLElement>("[data-copy]");
      return { top: rect.top + y, height: rect.height, room: copy ? copy.offsetTop / vh : 0.5 };
    }),
  };
};

export const readStory = ({ sections, vh }: Layout): Story => {
  const y = window.scrollY;
  const story: Story = { top: [], q: [], stage: 0, room: [], vh };

  sections.forEach(({ top, height, room }, i) => {
    story.top[i] = (top - y) / vh;
    story.q[i] = clamp((y - top) / Math.max(1, height - vh));
    story.room[i] = room;
    // bo'lim ekranga kirib bo'lgach stage 1 ga oshadi
    if (i > 0) story.stage += smooth(1 - clamp(story.top[i]));
  });

  return story;
};

/** Daqiqani soatga o'girish: 135 -> "2:15" */
export const formatClock = (minutes: number): string => {
  const total = Math.round(minutes);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};

/** Och fonga to'q yozuv, to'q fonga och yozuv (WCAG yorqinlik formulasi) */
export const isLight = (hex: string): boolean => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.2;
};
