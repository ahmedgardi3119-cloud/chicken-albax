/** Is the shop open at this hour (0-23)? close may be 24 (midnight) or earlier than open (past midnight). */
export function isOpenAt(hour: number, open: number, close: number): boolean {
  return open < close ? hour >= open && hour < close : hour >= open || hour < close;
}

export function hourLabel(h: number): string {
  const x = h % 24;
  return `${x % 12 || 12} ${x >= 12 ? "PM" : "AM"}`;
}

export function istHour(now: Date = new Date()): number {
  return (
    Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: "Asia/Kolkata",
      }).format(now),
    ) % 24
  );
}
