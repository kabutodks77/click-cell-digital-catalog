import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Search, Smartphone, Headphones, PenTool, ShieldCheck } from "lucide-react";
import { catalogQuery } from "@/lib/catalog.queries";
import { CATEGORY_LABEL, formatPrice, isBlue, productMessage, whatsappLink, type Category, type Product } from "@/lib/catalog";
import { WhatsIcon } from "@/components/WhatsIcon";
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
        <div className="pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-primary/25 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 -top-10 size-72 rounded-full bg-secondary/25 blur-3xl" />
        <div className="relative mx-auto max-w-6xl px-4 pb-6 pt-8 sm:pt-12">
          <h1 className="font-display text-5xl font-black italic leading-none tracking-tight sm:text-7xl">
            <span className="text-foreground">CLICK</span> <span className="text-gradient-brand">CELL</span>
          </h1>
          <p className="mt-2 font-display text-sm font-bold uppercase tracking-[0.2em] sm:text-base">
            Assistência Técnica <span className="text-secondary">e Papelaria</span>
          </p>
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground sm:text-base">
            <ShieldCheck className="size-5 shrink-0 text-primary" />
            <span>Serviços de qualidade e com garantia em apenas um <span className="font-bold text-secondary">click</span></span>
          </p>

          <label className="relative mt-6 block">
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

      <main className="mx-auto max-w-6xl px-4 py-8">
        {items.length === 0 ? (
          <p className="py-16 text-center text-muted-foreground">Nenhum item encontrado.</p>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((p, i) => (
              <ProductCard key={p.id} p={p} phone={data.whatsapp} eager={i < 4} />
            ))}
          </div>
        )}
      </main>

      <footer className="mx-auto max-w-6xl px-4 text-center text-xs text-muted-foreground">
        © Click Cell — Assistência Técnica e Papelaria
      </footer>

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

function ProductCard({ p, phone, eager }: { p: Product; phone: string; eager: boolean }) {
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
      </div>
    </article>
  );
}
