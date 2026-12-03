import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Smartphone, Headphones, PenTool, ShieldCheck, CreditCard, Zap, MapPin, Plus, Check, Flame, Clock, Instagram, X } from "lucide-react";
import { catalogQuery } from "@/lib/catalog.queries";
import { CATEGORY_LABEL, formatPrice, isBlue, productMessage, quoteMessage, whatsappLink, type Category, type Product } from "@/lib/catalog";
import { WhatsIcon } from "@/components/WhatsIcon";
import { BrandHeader } from "@/components/BrandHeader";
import { TechFooter } from "@/components/TechFooter";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Catálogo Click Cell — Assistência Técnica e Papelaria" },
      { name: "description", content: "Troca de tela, bateria, acessórios e papelaria personalizada. Peça ou orce direto pelo WhatsApp." },
      { property: "og:title", content: "Catálogo Click Cell" },
      { property: "og:description", content: "Serviços de qualidade e com garantia em apenas um click." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  component: Index,
  errorComponent: () => <p className="p-10 text-center">Não foi possível carregar o catálogo.</p>,
  notFoundComponent: () => <p className="p-10 text-center">Não encontrado.</p>,
});

type Tab = "todos" | Category;
const TABS: { id: Tab; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "assistencia", label: "Assistência Técnica" },
  { id: "acessorios", label: "Acessórios" },
  { id: "papelaria", label: "Papelaria Personalizada" },
];

const ICON: Record<Category, typeof Smartphone> = { assistencia: Smartphone, acessorios: Headphones, papelaria: PenTool };

function Index() {
  const { data } = useSuspenseQuery(catalogQuery);
  const [tab, setTab] = useState<Tab>("todos");
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (id: string) => setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));
  const pickedItems = data.products.filter((p) => picked.includes(p.id));
  // The first item of each category (by the owner's ordering) is shown as the most requested one.
  const top = useMemo(() => {
    const seen = new Set<string>(); const ids = new Set<string>();
    for (const p of data.products) if (!seen.has(p.category)) { seen.add(p.category); ids.add(p.id); }
    return ids;
  }, [data.products]);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    return data.products.filter(
      (p) => (tab === "todos" || p.category === tab) && (!term || `${p.name} ${p.description}`.toLowerCase().includes(term)),
    );
  }, [data.products, tab, q]);

  const general = whatsappLink(data.whatsapp, "Olá Click Cell! Gostaria de mais informações.");

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="relative overflow-hidden border-b border-border">
        <BrandHeader />
        <div className="relative mx-auto max-w-6xl px-4 py-5">
          <label className="relative block">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
            <span className="sr-only">Buscar produto ou serviço</span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar produto ou serviço..."
              className="h-12 w-full rounded-full border border-input bg-card pl-12 pr-4 text-base outline-hidden focus:ring-2 focus:ring-ring"
            />
          </label>

          <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1" role="tablist">
            {TABS.map((t) => {
              const active = tab === t.id;
              const pink = t.id === "papelaria";
              return (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={cn(
                    "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                    active
                      ? pink
                        ? "border-secondary bg-secondary text-secondary-foreground"
                        : "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <section aria-label="Por que a Click Cell" className="border-b border-border bg-card/50">
        <ul className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
          {[
            { I: ShieldCheck, t: "Garantia de 90 dias", d: "Em peças e mão de obra" },
            { I: Zap, t: "Conserto no mesmo dia", d: "Maioria pronta em até 2h" },
            { I: CreditCard, t: "Até 12x no cartão", d: "Pix com desconto" },
            { I: MapPin, t: "Loja física", d: "Retire no balcão" },
          ].map(({ I, t, d }) => (
            <li key={t} className="flex min-w-0 items-center gap-3">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><I className="size-5" /></span>
              <span className="min-w-0"><b className="block font-semibold">{t}</b><span className="block text-xs text-muted-foreground">{d}</span></span>
            </li>
          ))}
        </ul>
      </section>

      <main className="mx-auto max-w-6xl px-4 py-8">
        {items.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Nenhum item encontrado.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} p={p} phone={data.whatsapp} eager={i < 4} top={top.has(p.id)} picked={picked.includes(p.id)} onToggle={() => toggle(p.id)} />
            ))}
          </div>
        )}
      </main>

      <section aria-label="Visite a loja" className="mx-auto mt-4 max-w-6xl px-4">
        <div className="grid gap-4 rounded-2xl border border-border bg-card p-5 sm:grid-cols-3">
          <div className="flex gap-3"><MapPin className="size-5 shrink-0 text-primary" /><div><b className="block">Onde estamos</b><span className="text-sm text-muted-foreground">Rua Principal, 120 — Centro</span></div></div>
          <div className="flex gap-3"><Clock className="size-5 shrink-0 text-primary" /><div><b className="block">Horário</b><span className="text-sm text-muted-foreground">Seg a Sex 8h–18h · Sáb 8h–13h</span></div></div>
          <div className="flex gap-3"><Instagram className="size-5 shrink-0 text-secondary" /><div><b className="block">Instagram</b><span className="text-sm text-muted-foreground">@clickcell</span></div></div>
        </div>
      </section>

      <TechFooter contact={general} />

      {pickedItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 pr-22">
            <button onClick={() => setPicked([])} aria-label="Limpar lista" className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-muted-foreground"><X className="size-4" /></button>
            <p className="min-w-0 flex-1 text-sm"><b className="whitespace-nowrap">{pickedItems.length} {pickedItems.length === 1 ? "item" : "itens"}</b></p>
            <a href={whatsappLink(data.whatsapp, quoteMessage(pickedItems))} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 shrink-0 items-center gap-2 rounded-xl bg-whatsapp px-4 text-sm font-bold text-whatsapp-foreground">
              <WhatsIcon className="size-5" />Enviar orçamento
            </a>
          </div>
        </div>
      )}

      <a
        href={general}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Falar no WhatsApp"
        className="fixed bottom-5 right-5 z-50 grid size-14 place-items-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg shadow-whatsapp/30 transition-transform hover:scale-110"
      >
        <WhatsIcon className="size-7" />
      </a>
    </div>
  );
}

function ProductCard({ p, phone, eager, top, picked, onToggle }: { p: Product; phone: string; eager: boolean; top: boolean; picked: boolean; onToggle: () => void }) {
  const blue = isBlue(p.category);
  const Icon = ICON[p.category];
  return (
    <article
      className={cn(
        "flex flex-col overflow-hidden rounded-2xl border bg-card transition-shadow",
        blue ? "border-primary/30 hover:shadow-lg hover:shadow-primary/10" : "border-secondary/30 hover:shadow-lg hover:shadow-secondary/10",
      )}
    >
      <div className="relative aspect-square bg-muted">
        {p.image_url ? (
          <img
            src={p.image_url}
            alt={p.name}
            loading={eager ? "eager" : "lazy"}
            width={600}
            height={600}
            className="size-full object-cover"
          />
        ) : (
          <div className="grid size-full place-items-center">
            <Icon className={cn("size-16", blue ? "text-primary" : "text-secondary")} />
          </div>
        )}
        <span
          className={cn(
            "absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold",
            blue ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
          )}
        >
          {CATEGORY_LABEL[p.category]}
        </span>
        {top && (
          <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-bold text-foreground">
            <Flame className="size-3.5 text-secondary" />Mais pedido
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="font-display text-lg font-bold leading-tight">{p.name}</h2>
        <p className="mt-1 flex-1 text-sm text-muted-foreground">{p.description}</p>
        <p className={cn("mt-3 font-display font-extrabold", p.price == null ? "text-sm text-muted-foreground" : "text-xl", p.price != null && (blue ? "text-primary" : "text-secondary"))}>
          {formatPrice(p.price)}
        </p>
        <a
          href={whatsappLink(phone, productMessage(p))}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-whatsapp px-4 text-sm font-bold text-whatsapp-foreground transition-opacity hover:opacity-90"
        >
          <WhatsIcon className="size-5" />
          Pedir / Orçar no WhatsApp
        </a>
        <button
          onClick={onToggle}
          aria-pressed={picked}
          className={cn("mt-2 inline-flex h-10 items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition-colors", picked ? "border-primary bg-primary/10 text-primary" : "border-border text-muted-foreground hover:text-foreground")}
        >
          {picked ? <><Check className="size-4" />Na lista de orçamento</> : <><Plus className="size-4" />Adicionar à lista</>}
        </button>
      </div>
    </article>
  );
}
