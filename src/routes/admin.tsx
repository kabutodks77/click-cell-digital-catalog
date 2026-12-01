import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Plus, LogOut, Upload } from "lucide-react";
import {
  getAdminStatus, setupPassword, login, logout, listAllProducts, saveProduct,
  deleteProduct, uploadImage, saveSettings, changePassword,
} from "@/lib/admin.functions";
import { catalogQuery } from "@/lib/catalog.queries";
import { CATEGORY_LABEL, formatPrice, type Category, type Product } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Painel Click Cell" },
      { name: "description", content: "Painel administrativo do catálogo Click Cell." },
      { name: "robots", content: "noindex" },
      { property: "og:title", content: "Painel Click Cell" },
      { property: "og:description", content: "Painel administrativo." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const status = useServerFn(getAdminStatus);
  const q = useQuery({ queryKey: ["admin-status"], queryFn: () => status() });
  if (!q.data) return <div className="grid min-h-screen place-items-center text-muted-foreground">Carregando...</div>;
  if (!q.data.loggedIn) return <LoginForm firstTime={!q.data.hasPassword} />;
  return <Dashboard />;
}

function LoginForm({ firstTime }: { firstTime: boolean }) {
  const qc = useQueryClient();
  const doSetup = useServerFn(setupPassword);
  const doLogin = useServerFn(login);
  const [pw, setPw] = useState("");
  const m = useMutation({
    mutationFn: async () => {
      if (firstTime) return doSetup({ data: { password: pw } });
      return doLogin({ data: { password: pw } });
    },
    onSuccess: (r) => {
      if (!r.ok) { toast.error("Senha incorreta"); return; }
      qc.invalidateQueries({ queryKey: ["admin-status"] });
    },
    onError: () => toast.error("A senha precisa ter pelo menos 6 caracteres"),
  });
  return (
    <div className="grid min-h-screen place-items-center px-4">
      <form
        onSubmit={(e) => { e.preventDefault(); m.mutate(); }}
        className="w-full max-w-sm space-y-4 rounded-2xl border border-border bg-card p-6"
      >
        <h1 className="font-display text-2xl font-black italic">CLICK <span className="text-gradient-brand">CELL</span></h1>
        <p className="text-sm text-muted-foreground">
          {firstTime ? "Primeiro acesso: crie a senha do painel." : "Digite a senha do painel."}
        </p>
        <div className="space-y-2">
          <Label htmlFor="pw">Senha</Label>
          <Input id="pw" type="password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
        </div>
        <Button type="submit" className="w-full" disabled={m.isPending}>
          {firstTime ? "Criar senha e entrar" : "Entrar"}
        </Button>
      </form>
    </div>
  );
}

const EMPTY: Omit<Product, "id"> & { id?: string } = {
  name: "", category: "assistencia", description: "", price: null, image_url: null, active: true, sort_order: 0,
};

function Dashboard() {
  const qc = useQueryClient();
  const list = useServerFn(listAllProducts);
  const save = useServerFn(saveProduct);
  const del = useServerFn(deleteProduct);
  const out = useServerFn(logout);
  const products = useQuery({ queryKey: ["admin-products"], queryFn: () => list() });
  const [editing, setEditing] = useState<typeof EMPTY | null>(null);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["admin-products"] });
    qc.invalidateQueries({ queryKey: catalogQuery.queryKey });
  };
  const toggle = useMutation({
    mutationFn: (p: Product) => save({ data: { ...p, active: !p.active } }),
    onSuccess: refresh,
  });
  const remove = useMutation({
    mutationFn: (id: string) => del({ data: { id } }),
    onSuccess: () => { toast.success("Item excluído"); refresh(); },
  });
  const logoutM = useMutation({ mutationFn: () => out(), onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-status"] }) });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-black">Painel <span className="text-gradient-brand">Click Cell</span></h1>
        <Button variant="outline" size="sm" onClick={() => logoutM.mutate()}><LogOut /> Sair</Button>
      </div>

      <Settings />

      <div className="mt-8 flex items-center justify-between">
        <h2 className="font-display text-xl font-bold">Produtos e serviços</h2>
        <Button onClick={() => setEditing({ ...EMPTY, sort_order: (products.data?.length ?? 0) + 1 })}><Plus /> Novo item</Button>
      </div>

      <ul className="mt-4 space-y-3">
        {products.data?.map((p) => (
          <li key={p.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-border bg-card p-3">
            <div className="size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
              {p.image_url && <img src={p.image_url} alt="" className="size-full object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="truncate font-semibold">{p.name}</p>
              <p className="truncate text-xs text-muted-foreground">{CATEGORY_LABEL[p.category as Category]} · {formatPrice(p.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <Switch checked={p.active} onCheckedChange={() => toggle.mutate(p as Product)} aria-label="Ativo" />
              <Button size="icon" variant="ghost" onClick={() => setEditing(p as Product)} aria-label="Editar"><Pencil /></Button>
              <Button size="icon" variant="ghost" aria-label="Excluir"
                onClick={() => confirm(`Excluir "${p.name}"?`) && remove.mutate(p.id)}><Trash2 /></Button>
            </div>
          </li>
        ))}
      </ul>

      {editing && <EditDialog item={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); refresh(); }} />}
    </div>
  );
}

function Settings() {
  const catalog = useQuery(catalogQuery);
  const saveS = useServerFn(saveSettings);
  const changePw = useServerFn(changePassword);
  const [phone, setPhone] = useState<string | null>(null);
  const [newPw, setNewPw] = useState("");
  const value = phone ?? catalog.data?.whatsapp ?? "";
  const m = useMutation({
    mutationFn: () => saveS({ data: { whatsapp: value.replace(/\D/g, "") } }),
    onSuccess: () => { toast.success("WhatsApp salvo"); catalog.refetch(); },
    onError: () => toast.error("Use só números com DDI e DDD, ex: 5511999999999"),
  });
  const pwM = useMutation({
    mutationFn: () => changePw({ data: { password: newPw } }),
    onSuccess: () => { toast.success("Senha alterada"); setNewPw(""); },
    onError: () => toast.error("A senha precisa ter pelo menos 6 caracteres"),
  });
  return (
    <div className="mt-6 grid gap-4 rounded-2xl border border-border bg-card p-4 sm:grid-cols-2">
      <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-2">
        <Label htmlFor="wa">WhatsApp da loja (com DDI e DDD)</Label>
        <div className="flex gap-2">
          <Input id="wa" value={value} onChange={(e) => setPhone(e.target.value)} placeholder="5511999999999" />
          <Button type="submit" disabled={m.isPending}>Salvar</Button>
        </div>
      </form>
      <form onSubmit={(e) => { e.preventDefault(); pwM.mutate(); }} className="space-y-2">
        <Label htmlFor="npw">Nova senha do painel</Label>
        <div className="flex gap-2">
          <Input id="npw" type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} />
          <Button type="submit" variant="outline" disabled={pwM.isPending}>Alterar</Button>
        </div>
      </form>
    </div>
  );
}

function EditDialog({ item, onClose, onSaved }: { item: typeof EMPTY; onClose: () => void; onSaved: () => void }) {
  const save = useServerFn(saveProduct);
  const upload = useServerFn(uploadImage);
  const [f, setF] = useState(item);
  const [priceText, setPriceText] = useState(item.price == null ? "" : String(item.price).replace(".", ","));
  const [uploading, setUploading] = useState(false);

  const m = useMutation({
    mutationFn: () => {
      const t = priceText.trim().replace(/\./g, "").replace(",", ".");
      const price = t === "" ? null : Number(t);
      if (price != null && Number.isNaN(price)) throw new Error("Preço inválido");
      return save({ data: { ...f, price } });
    },
    onSuccess: () => { toast.success("Item salvo"); onSaved(); },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Erro ao salvar"),
  });

  async function onFile(file: File) {
    if (file.size > 5 * 1024 * 1024) { toast.error("Foto muito grande (máx. 5 MB)"); return; }
    setUploading(true);
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      let bin = "";
      for (let i = 0; i < buf.length; i += 0x8000) bin += String.fromCharCode(...buf.subarray(i, i + 0x8000));
      const ext = (file.name.split(".").pop() ?? "jpg").toLowerCase();
      const r = await upload({ data: { base64: btoa(bin), contentType: file.type || "image/jpeg", ext } });
      setF((x) => ({ ...x, image_url: r.url }));
    } catch {
      toast.error("Não foi possível enviar a foto");
    } finally {
      setUploading(false);
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{f.id ? "Editar item" : "Novo item"}</DialogTitle></DialogHeader>
        <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="space-y-4">
          <div className="space-y-2">
            <Label>Foto</Label>
            <div className="flex items-center gap-3">
              <div className="size-20 overflow-hidden rounded-lg bg-muted">
                {f.image_url && <img src={f.image_url} alt="" className="size-full object-cover" />}
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input px-3 py-2 text-sm hover:bg-accent">
                <Upload className="size-4" /> {uploading ? "Enviando..." : "Escolher foto"}
                <input type="file" accept="image/*" className="hidden" onChange={(e) => e.target.files?.[0] && onFile(e.target.files[0])} />
              </label>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="n">Nome</Label>
            <Input id="n" required value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="c">Categoria</Label>
            <select id="c" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Category })}
              className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">
              {Object.entries(CATEGORY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="d">Descrição curta</Label>
            <Textarea id="d" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p">Preço (R$) — deixe vazio para "Sob consulta"</Label>
            <Input id="p" inputMode="decimal" value={priceText} onChange={(e) => setPriceText(e.target.value)} placeholder="Ex: 49,90" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="o">Ordem de exibição</Label>
            <Input id="o" type="number" value={f.sort_order} onChange={(e) => setF({ ...f, sort_order: Number(e.target.value) || 0 })} />
          </div>
          <label className="flex items-center gap-3 text-sm">
            <Switch checked={f.active} onCheckedChange={(v) => setF({ ...f, active: v })} /> Visível no catálogo
          </label>
          <Button type="submit" className="w-full" disabled={m.isPending || uploading}>Salvar</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
