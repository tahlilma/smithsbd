export const taka = (n: number) => "৳" + n.toLocaleString("en-US", { maximumFractionDigits: 0 });

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export const fmtDateTime = (iso: string) =>
  new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

/** Bangladesh mobile: 01XXXXXXXXX or +8801XXXXXXXXX (spaces/dashes ignored). */
export const isBDPhone = (v: string) => /^(\+?88)?01[3-9]\d{8}$/.test(v.replace(/[\s-]/g, ""));
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export const whatsappHref = (number: string, text: string) => `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
