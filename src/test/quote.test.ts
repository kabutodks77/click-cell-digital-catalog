import { describe, expect, it } from "vitest";
import { quoteMessage } from "@/lib/catalog";

describe("quoteMessage", () => {
  it("lists every item and sums only priced ones", () => {
    const msg = quoteMessage([{ name: "Fone", price: 50 }, { name: "Topo de Bolo", price: null }, { name: "Caixa", price: 100 }]);
    expect(msg).toContain("1. Fone");
    expect(msg).toContain("2. Topo de Bolo - Sob consulta / Orçamento");
    expect(msg).toMatch(/Total dos itens com preço: R\$\s?150,00/);
  });
  it("omits total when nothing has a price", () => {
    expect(quoteMessage([{ name: "Topo", price: null }])).not.toContain("Total");
  });
});
