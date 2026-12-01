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
