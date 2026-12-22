import { products } from "./products";
export type Line = {
  name: string;
  variant: string;
  format: number;
  qty: number;
};
export const money = (n: number) =>
  (n / 100).toFixed(2).replace(".", ",") + " €";
export const key = (l: Line) => JSON.stringify([l.name, l.variant, l.format]);
export function details(l: Line) {
  const p = products.find((p) => p.name === l.name && p.variant === l.variant)!;
  const f = p.formats[l.format];
  return {
    title: p.title,
    photo: p.photo,
    price: f.price,
    label: f.label,
    sum: f.price * l.qty,
  };
}
export const total = (lines: Line[]) =>
  lines.reduce((s, l) => s + details(l).sum, 0);
export function restore(): Line[] {
  try {
    return JSON.parse(localStorage.getItem("pedido-v1") || "[]")
      .map((l: Line) => {
        const name =
          l.name === "Filete empanado" ||
          l.name === "Cochinito con queso y alioli"
            ? "Bocadillo de " + l.name.toLowerCase()
            : l.name;
        if (
          name === "Pechugas con champiñones / pollo al ajillo" &&
          l.variant === "Pollo al ajillo"
        )
          return { ...l, name: "Pollo", variant: "Al ajillo" };
        return { ...l, name };
      })
      .filter(
        (l: Line) =>
          Number.isSafeInteger(l.qty) &&
          l.qty > 0 &&
          products.some(
            (p) =>
              p.name === l.name &&
              p.formats[l.format] &&
              p.variant === l.variant,
          ),
      )
      .reduce((lines: Line[], line: Line) => {
        const existing = lines.find((item) => key(item) === key(line));
        if (existing) existing.qty += line.qty;
        else lines.push(line);
        return lines;
      }, []);
  } catch {
    return [];
  }
}
export const whatsapp = "https://api.whatsapp.com/send?phone=34681120852";
export function orderUrl(lines: Line[], data: FormData) {
  const items = lines
    .map((l) => {
      const { title, label, sum } = details(l);
      return (
        "- " +
        (label === "unidad"
          ? l.qty + " × "
          : (l.qty > 1 ? l.qty + " × " : "") +
            (label === "litro" ? "1 L" : label) +
            " de ") +
        title +
        ": " +
        money(sum)
      );
    })
    .join("\n");
  return (
    whatsapp +
    "&text=" +
    encodeURIComponent(`Hola, Está Como Te Gusta 👋
Me gustaría realizar el siguiente pedido:

🛍️ MI PEDIDO

${items}

💶 Total estimado: ${money(total(lines))}

👤 Nombre: ${data.get("name")}
📅 Fecha de recogida: ${String(data.get("date")).split("-").reverse().join("/")}
🕐 Hora de recogida: ${data.get("time")}
📝 Observaciones: ${data.get("notes") || "Ninguna."}

¿Podéis confirmarme la disponibilidad?

¡Muchas gracias!`)
  );
}
