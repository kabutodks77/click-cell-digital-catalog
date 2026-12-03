export type Category = "assistencia" | "acessorios" | "papelaria";

export type Product = {
  id: string;
  name: string;
  category: Category;
  description: string;
  price: number | null;
  image_url: string | null;
  active: boolean;
  sort_order: number;
};

export const CATEGORY_LABEL: Record<Category, string> = {
  assistencia: "Assistência Técnica",
  acessorios: "Acessórios",
  papelaria: "Papelaria Personalizada",
};

export function isBlue(c: Category) {
  return c !== "papelaria";
}

export function formatPrice(price: number | null): string {
  if (price == null) return "Sob consulta / Orçamento";
  return price.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export function whatsappLink(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function productMessage(p: Pick<Product, "name" | "price">): string {
  return `Olá Click Cell! Tenho interesse em: ${p.name} - ${formatPrice(p.price)}. Gostaria de mais informações.`;
}

/** One WhatsApp message listing every item the customer picked. */
export function quoteMessage(items: Pick<Product, "name" | "price">[]): string {
  const lines = items.map((p, i) => `${i + 1}. ${p.name} - ${formatPrice(p.price)}`);
  const known = items.filter((p) => p.price != null).reduce((s, p) => s + (p.price as number), 0);
  const total = known > 0 ? `\n\nTotal dos itens com preço: ${formatPrice(known)}` : "";
  return `Olá Click Cell! Quero um orçamento destes itens:\n\n${lines.join("\n")}${total}\n\nPode me passar os detalhes?`;
}
