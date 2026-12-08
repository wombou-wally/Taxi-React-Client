const money = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

export function formatMoney(amount: number): string {
  return money.format(amount);
}
