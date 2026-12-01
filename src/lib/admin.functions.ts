import { createServerFn } from "@tanstack/react-start";
import { updateSession, clearSession } from "@tanstack/react-start/server";
import { z } from "zod";
import { getSessionConfig, isAdmin, requireAdmin, hashPassword, newSalt } from "./admin.server";

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

export const getAdminStatus = createServerFn({ method: "GET" }).handler(async () => {
  const db = await admin();
  const { data } = await db.from("admin_credentials").select("id").maybeSingle();
  return { hasPassword: !!data, loggedIn: await isAdmin() };
});

const pw = z.object({ password: z.string().min(6).max(100) });

export const setupPassword = createServerFn({ method: "POST" })
  .inputValidator((d) => pw.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: existing } = await db.from("admin_credentials").select("id").maybeSingle();
    if (existing) throw new Error("Senha já configurada");
    const salt = newSalt();
    const { error } = await db.from("admin_credentials").insert({ id: 1, salt, password_hash: await hashPassword(data.password, salt) });
    if (error) throw new Error("Não foi possível salvar a senha");
    await updateSession(getSessionConfig(), { admin: true });
    return { ok: true };
  });

export const login = createServerFn({ method: "POST" })
  .inputValidator((d) => pw.parse(d))
  .handler(async ({ data }) => {
    const db = await admin();
    const { data: cred } = await db.from("admin_credentials").select("salt,password_hash").maybeSingle();
    if (!cred || (await hashPassword(data.password, cred.salt)) !== cred.password_hash) return { ok: false };
    await updateSession(getSessionConfig(), { admin: true });
    return { ok: true };
  });

export const logout = createServerFn({ method: "POST" }).handler(async () => {
  await clearSession(getSessionConfig());
  return { ok: true };
});

export const changePassword = createServerFn({ method: "POST" })
  .inputValidator((d) => pw.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const salt = newSalt();
    const { error } = await db.from("admin_credentials").update({ salt, password_hash: await hashPassword(data.password, salt) }).eq("id", 1);
    if (error) throw new Error("Erro ao alterar senha");
    return { ok: true };
  });

export const listAllProducts = createServerFn({ method: "GET" }).handler(async () => {
  await requireAdmin();
  const db = await admin();
  const { data, error } = await db.from("products").select("*").order("sort_order").order("created_at");
  if (error) throw new Error(error.message);
  return data.map((p) => ({ ...p, price: p.price == null ? null : Number(p.price) }));
});

const productSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().trim().min(1).max(120),
  category: z.enum(["assistencia", "acessorios", "papelaria"]),
  description: z.string().max(500),
  price: z.number().min(0).nullable(),
  image_url: z.string().max(2000).nullable(),
  active: z.boolean(),
  sort_order: z.number().int(),
});

export const saveProduct = createServerFn({ method: "POST" })
  .inputValidator((d) => productSchema.parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const { id, ...rest } = data;
    const { error } = id ? await db.from("products").update(rest).eq("id", id) : await db.from("products").insert(rest);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const deleteProduct = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const { error } = await db.from("products").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const uploadImage = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ base64: z.string().max(7_500_000), contentType: z.string().regex(/^image\//), ext: z.string().regex(/^[a-z0-9]{2,5}$/) }).parse(d),
  )
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const bytes = Uint8Array.from(atob(data.base64), (c) => c.charCodeAt(0));
    const path = `${crypto.randomUUID()}.${data.ext}`;
    const up = await db.storage.from("product-images").upload(path, bytes, { contentType: data.contentType });
    if (up.error) throw new Error(up.error.message);
    const signed = await db.storage.from("product-images").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
    if (signed.error) throw new Error(signed.error.message);
    return { url: signed.data.signedUrl };
  });

export const saveSettings = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ whatsapp: z.string().regex(/^\d{10,15}$/) }).parse(d))
  .handler(async ({ data }) => {
    await requireAdmin();
    const db = await admin();
    const { error } = await db.from("store_settings").update({ whatsapp: data.whatsapp }).eq("id", 1);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
