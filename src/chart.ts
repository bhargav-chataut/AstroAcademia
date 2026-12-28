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
    d = x % 30,
    even = s % 2 === 1,
    k = Math.floor((d * n) / 30);
  if (n === 1) return x;
  if (n === 9) return (x * 9) % 360;
  if (n === 30) {
    const lengths = even ? [5, 7, 8, 5, 5] : [5, 5, 8, 7, 5],
      dest = even ? [1, 5, 11, 9, 7] : [0, 10, 8, 2, 6];
    let left = 0;
    for (let j = 0; j < 5; j++) {
      if (d < left + lengths[j])
        return dest[j] * 30 + ((d - left) * 30) / lengths[j];
      left += lengths[j];
    }
  }
  const start: Record<number, number> = {
    3: s + 4 * k,
    4: s + 3 * k,
    7: s + (even ? 6 : 0) + k,
    10: s + (even ? 8 : 0) + k,
    12: s + k,
    24: (even ? 3 : 4) + k,
    60: s + k,
  };
  if (!(n in start)) throw Error("Unknown division");
  return (start[n] % 12) * 30 + ((d * n) % 30);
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
