export const signs =
  "Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces".split(
    " ",
  );
export const bodies =
  "Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu Ascendant".split(" ");
export const stars =
  "Ashwini|Bharani|Krittika|Rohini|Mrigashira|Ardra|Punarvasu|Pushya|Ashlesha|Magha|Purva Phalguni|Uttara Phalguni|Hasta|Chitra|Swati|Vishakha|Anuradha|Jyeshtha|Mula|Purva Ashadha|Uttara Ashadha|Shravana|Dhanishta|Shatabhisha|Purva Bhadrapada|Uttara Bhadrapada|Revati".split(
    "|",
  );
export function division(x: number, n: number) {
  const s = Math.floor(x / 30),
    d = x % 30;
  if (n === 9) return (x * 9) % 360;
  if (n === 10) return ((s + (s % 2 ? 8 : 0)) * 30 + d * 10) % 360;
  return x;
}
export const sign = (x: number) => Math.floor(x / 30);
export const mansion = (x: number) => stars[Math.floor((x * 27) / 360)];
export const angle = (x: number) =>
  Math.floor(x % 30) +
  "° " +
  String(Math.floor((x % 1) * 60)).padStart(2, "0") +
  "′";
export const normalize = (v: string) =>
  v
    .normalize("NFD")
    .replace(/[\u0300-\u036F]/g, "")
    .toLowerCase();
