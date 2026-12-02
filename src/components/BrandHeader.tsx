import catalogArtwork from "@/assets/click-cell-catalogo.png.asset.json";
import adminArtwork from "@/assets/click-cell-admin.png.asset.json";

export function BrandHeader({ admin = false }: { admin?: boolean }) {
  return (
    <div className="w-full border-b border-border bg-background">
      <h1 className="sr-only">{admin ? "Painel administrativo Click Cell" : "Click Cell — Assistência Técnica e Papelaria"}</h1>
      <img
        src={admin ? adminArtwork.url : catalogArtwork.url}
        alt={admin ? "Click Cell — Painel Administrativo" : "Click Cell — Assistência Técnica e Papelaria"}
        width={admin ? 2048 : 1920}
        height={admin ? 768 : 720}
        fetchPriority="high"
        className="mx-auto block aspect-[8/3] w-full max-w-6xl object-contain"
      />
    </div>
  );
}