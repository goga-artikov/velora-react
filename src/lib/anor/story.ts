/**
 * ANOR HIKOYASI: scroll hisob-kitobi (Three.js'siz, oddiy matematika)
 *
 * Sahifada 6 ta bo'lim (section) bor. Scroll qilganda har safar so'raymiz:
 *   top[i]  — i-bo'limning tepasi ekranning qayerida (0 = tepada, 1 = pastda)
 *   q[i]    — i-bo'lim ichida qancha yurdik (0 = boshi, 1 = oxiri)
 *   stage   — umumiy bosqich: 0 (hero) ... 5 (xarid), masalan 1.5 = 1 va 2 orasida
 */

// Shu atir bazada ham aynan shunday nomlanadi (velora-backend/seed/perfumes.json)
export const ANOR = { brand: "Velora", name: "Anor" };

// Har bir bo'limning fon rangi: pushti, och pushti, garnet, tungi olxo'ri, za'faron, pushti
export const FIELDS = ["#f5b1ae", "#ffe2da", "#8c0f33", "#280b18", "#eda63c", "#f5b1ae"];
export const LAST = FIELDS.length - 1;

export interface Story {
  top: number[];
  q: number[];
  stage: number;
  vh: number; // ekran balandligi (px)
}

export const clamp = (v: number, min = 0, max = 1): number => Math.min(max, Math.max(min, v));
export const mix = (a: number, b: number, t: number): number => a + (b - a) * t;
export const smooth = (t: number): number => t * t * (3 - 2 * t);
/** x a dan b ga borguncha 0 dan 1 ga yumshoq o'sadi */
export const step = (a: number, b: number, x: number): number => smooth(clamp((x - a) / (b - a)));

export const readStory = (sections: HTMLElement[]): Story => {
  const vh = window.innerHeight;
  const story: Story = { top: [], q: [], stage: 0, vh };

  sections.forEach((section, i) => {
    const rect = section.getBoundingClientRect();
    story.top[i] = rect.top / vh;
    story.q[i] = clamp(-rect.top / Math.max(1, rect.height - vh));
    // bo'lim ekranga kirib bo'lgach stage 1 ga oshadi
    if (i > 0) story.stage += smooth(1 - clamp(rect.top / vh));
  });

  return story;
};

/** Daqiqani soatga o'girish: 135 -> "2:15" */
export const formatClock = (minutes: number): string => {
  const total = Math.round(minutes);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
};
