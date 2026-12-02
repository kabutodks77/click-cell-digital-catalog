import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gift, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WhatsIcon } from "@/components/WhatsIcon";

export function TechFooter({ contact }: { contact: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let stopped = false;
    let cleanup: (() => void) | undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry?.isIntersecting) return;
      observer.disconnect();
      void import("./tech-scene").then(({ mountTechScene }) => {
        if (!stopped) cleanup = mountTechScene(element, () => setReady(true));
      }).catch(() => { /* The accessible illustrated fallback stays visible without WebGL. */ });
    }, { rootMargin: "300px" });
    observer.observe(element);
    return () => { stopped = true; observer.disconnect(); cleanup?.(); };
  }, []);

  return (
    <footer className="tech-footer relative mt-16 overflow-hidden border-t border-border" aria-label="Click Cell — Assistência Técnica e Papelaria">
      <div className="tech-grid pointer-events-none absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6">
        <div className="flex items-center justify-between gap-4 text-[10px] font-semibold uppercase sm:text-xs">
          <span className="flex items-center gap-2 text-primary"><span className="h-px w-6 bg-primary" />Tecnologia</span>
          <span className="flex items-center gap-2 text-secondary">Criatividade<span className="h-px w-6 bg-secondary" /></span>
        </div>
        <div ref={host} className="tech-scene relative" aria-hidden="true">
          {!ready && <div className="absolute inset-0 flex items-center justify-around"><Smartphone className="size-24 rotate-12 text-primary" /><Gift className="size-24 -rotate-12 text-secondary" /></div>}
        </div>
        <div className="relative mx-auto max-w-xl text-center">
          <h2 className="font-display text-4xl font-extrabold sm:text-5xl">Click <span className="text-gradient-brand">Cell</span></h2>
          <p className="mt-3 font-display text-sm font-medium text-foreground sm:text-base">Assistência Técnica <span className="text-muted-foreground">&</span> Papelaria</p>
          <div className="mx-auto mb-5 mt-5 h-px w-16 bg-primary" />
          <Button asChild size="lg" className="tech-contact h-12 gap-3 bg-whatsapp px-6 font-semibold text-whatsapp-foreground hover:bg-whatsapp/90">
            <a href={contact} target="_blank" rel="noopener noreferrer"><WhatsIcon />Falar com a Click Cell<ArrowUpRight /></a>
          </Button>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-border pt-5 text-center text-xs text-muted-foreground">
          <span>© Click Cell — Assistência Técnica e Papelaria</span>
        </div>
      </div>
    </footer>
  );
}