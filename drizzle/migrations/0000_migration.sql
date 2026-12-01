CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text NOT NULL CHECK (category IN ('assistencia','acessorios','papelaria')),
  description text NOT NULL DEFAULT '',
  price numeric(10,2),
  image_url text,
  active boolean NOT NULL DEFAULT true,
  sort_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.products TO anon, authenticated;
GRANT ALL ON public.products TO service_role;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active products" ON public.products FOR SELECT TO anon, authenticated USING (active = true);

CREATE TABLE public.store_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  whatsapp text NOT NULL DEFAULT '5500000000000'
);
GRANT SELECT ON public.store_settings TO anon, authenticated;
GRANT ALL ON public.store_settings TO service_role;
ALTER TABLE public.store_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads settings" ON public.store_settings FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.store_settings (id) VALUES (1);

CREATE TABLE public.admin_credentials (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  password_hash text NOT NULL,
  salt text NOT NULL
);
GRANT ALL ON public.admin_credentials TO service_role;
ALTER TABLE public.admin_credentials ENABLE ROW LEVEL SECURITY;

INSERT INTO public.products (name, category, description, price, sort_order) VALUES
('Troca de Tela', 'assistencia', 'Substituição de tela trincada ou com defeito, com garantia.', NULL, 1),
('Troca de Bateria', 'assistencia', 'Bateria nova para seu celular voltar a durar o dia todo.', NULL, 2),
('Caixa de Som Bluetooth', 'acessorios', 'Som potente e portátil, ideal para qualquer ocasião.', 89.90, 3),
('Fone Bluetooth', 'acessorios', 'Fone sem fio com estojo de carregamento e ótima qualidade.', 59.90, 4),
('Papelaria Personalizada', 'papelaria', 'Adesivos, caixas, sacolas e cartões com a sua marca.', NULL, 5),
('Topo de Bolo Personalizado', 'papelaria', 'Topo de bolo com nome e tema da sua festa.', 25.00, 6),
('Fotos Polaroide', 'papelaria', 'Suas fotos favoritas impressas no estilo polaroide.', 2.50, 7),
('Currículo em PDF', 'papelaria', 'Currículo profissional formatado e entregue em PDF.', 15.00, 8);