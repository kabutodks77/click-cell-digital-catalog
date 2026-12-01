import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Product } from "./catalog";

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: async () => {
    const [p, s] = await Promise.all([
      supabase.from("products").select("*").eq("active", true).order("sort_order").order("created_at"),
      supabase.from("store_settings").select("whatsapp").eq("id", 1).maybeSingle(),
    ]);
    if (p.error) throw new Error(p.error.message);
    const products = p.data.map((x) => ({ ...x, price: x.price == null ? null : Number(x.price) })) as Product[];
    return { products, whatsapp: s.data?.whatsapp ?? "" };
  },
});
