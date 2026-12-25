const price = new Intl.NumberFormat('ar-EG-u-nu-latn', { maximumFractionDigits: 0 });

export function formatNumber(n: number): string {
  return price.format(n);
}

export function formatPrice(n: number): string {
  return `${formatNumber(n)} جنيه`;
}

/** العدد مع الاسم بصيغته الصحيحة: غرفة، غرفتان، 3 غرف، 11 غرفة. */
export function formatCount(n: number, one: string, two: string, few: string): string {
  if (n === 1) return one;
  if (n === 2) return two;
  const rest = n % 100;
  return `${formatNumber(n)} ${rest >= 3 && rest <= 10 ? few : one}`;
}
