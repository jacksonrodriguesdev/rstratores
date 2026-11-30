import { useEffect, useRef, useState } from "react";
import { createFileRoute, redirect, Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Camera,
  ImagePlus,
  Store,
  Save,
  ExternalLink,
  Loader2,
  BadgeCheck,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";
import {
  minhaEmpresaFn,
  atualizarEmpresaFn,
  uploadFotoMaquina,
  solicitarVerificacaoFn,
  estadoVerificacionFn,
  DEPARTAMENTOS_UY,
} from "@/lib/marketplace";
import { ciudadesDeDepto } from "@/lib/marketplace-datos";

const urlFoto = (p: string | null) =>
  !p ? null : p.startsWith("http") || p.startsWith("/") ? p : `/uploads/${p}`;

export const Route = createFileRoute("/panel/perfil")({
  loader: async () => {
    const r = await minhaEmpresaFn();
    if (!r.logado) throw redirect({ to: "/login", search: { redirect: "/panel/perfil" } as never });
    if (!r.empresa) throw redirect({ to: "/panel" });
    return r.empresa;
  },
  head: () => ({ meta: [{ title: "Editar mi vidriera | AGRO PARTS Marketplace" }] }),
  component: Pagina,
});

function Pagina() {
  const e = Route.useLoaderData();
  const { idioma } = useT();
  const es = idioma !== "pt";
  const navigate = useNavigate();

  const [nome, setNome] = useState(e.nome ?? "");
  const [bio, setBio] = useState(e.bio ?? "");
  const [telefone, setTelefone] = useState(e.telefone_wa ?? "");
  const [ciudad, setCiudad] = useState(e.ubicacion ?? "");
  const [departamento, setDepartamento] = useState(e.departamento ?? "");
  const [web, setWeb] = useState(e.web ?? "");
  const [maps, setMaps] = useState(e.maps_url ?? "");
  const [cor, setCor] = useState(e.cor_tema || "#0b7a3b");
  const [logo, setLogo] = useState<string | null>(e.logo_url);
  const [capa, setCapa] = useState<string | null>(e.capa_url);

  const [subindoLogo, setSubindoLogo] = useState(false);
  const [subindoCapa, setSubindoCapa] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [ok, setOk] = useState(false);

  const logoInput = useRef<HTMLInputElement>(null);
  const capaInput = useRef<HTMLInputElement>(null);

  const trocarImagem = async (
    file: File | undefined,
    setBusy: (b: boolean) => void,
    setVal: (v: string) => void,
  ) => {
    if (!file) return;
    setErro("");
    setBusy(true);
    try {
      const path = await uploadFotoMaquina(file);
      setVal(path);
    } catch (err: any) {
      setErro(err?.message || (es ? "No se pudo subir la imagen." : "Falha ao enviar a imagem."));
    } finally {
      setBusy(false);
    }
  };

  const salvar = async () => {
    setErro("");
    setOk(false);
    setSalvando(true);
    try {
      const r = await atualizarEmpresaFn({
        data: {
          nome,
          bio,
          telefone_wa: telefone,
          ubicacion: ciudad,
          departamento,
          web,
          maps_url: maps,
          cor_tema: cor,
          logo_url: logo ?? undefined,
          capa_url: capa ?? undefined,
        },
      });
      if ("needLogin" in r && r.needLogin) {
        navigate({ to: "/login", search: { redirect: "/panel/perfil" } as never });
        return;
      }
      if ("erro" in r && r.erro) {
        setErro(r.erro);
        return;
      }
      setOk(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setErro(es ? "No se pudo guardar." : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-4 py-6">
        {/* Topo */}
        <div className="mb-4 flex items-center justify-between gap-3">
          <Link
            to="/panel"
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" /> {es ? "Volver al panel" : "Voltar ao painel"}
          </Link>
          <Link
            to="/m/$handle"
            params={{ handle: e.handle }}
            className="flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:underline"
          >
            {es ? "Ver mi vidriera" : "Ver minha vitrine"} <ExternalLink className="h-4 w-4" />
          </Link>
        </div>

        <h1 className="mb-1 flex items-center gap-2 text-xl font-extrabold text-slate-800">
          <Store className="h-5 w-5 text-emerald-700" />
          {es ? "Editar mi vidriera" : "Editar minha vitrine"}
        </h1>
        <p className="mb-4 text-sm text-slate-500">
          agropartsuy.com/m/@{e.handle}
          {e.verificada && (
            <span className="ml-1 inline-flex items-center gap-0.5 text-sky-500">
              <BadgeCheck className="h-4 w-4" />
            </span>
          )}
        </p>

        {ok && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            {es ? "¡Cambios guardados!" : "Alterações salvas!"}
          </div>
        )}

        {/* Capa + logo */}
        <div className="overflow-hidden rounded-2xl border bg-white">
          <div
            className="relative h-36 w-full md:h-48"
            style={{
              background: capa ? undefined : `linear-gradient(135deg, ${cor}, #082f49)`,
            }}
          >
            {capa && <img src={urlFoto(capa)!} alt="" className="h-full w-full object-cover" />}
            <button
              onClick={() => capaInput.current?.click()}
              disabled={subindoCapa}
              className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-black/55 px-3 py-1.5 text-xs font-bold text-white backdrop-blur hover:bg-black/70 disabled:opacity-60"
            >
              {subindoCapa ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {es ? "Cambiar portada" : "Trocar capa"}
            </button>
            <input
              ref={capaInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(ev) => trocarImagem(ev.target.files?.[0], setSubindoCapa, setCapa)}
            />

            {/* Logo sobreposto */}
            <div className="absolute -bottom-10 left-5">
              <div className="relative h-20 w-20">
                <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-emerald-100 text-emerald-700 shadow">
                  {logo ? (
                    <img src={urlFoto(logo)!} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <Store className="h-8 w-8" />
                  )}
                </div>
                <button
                  onClick={() => logoInput.current?.click()}
                  disabled={subindoLogo}
                  title={es ? "Cambiar logo" : "Trocar logo"}
                  className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-emerald-700 text-white shadow hover:bg-emerald-800 disabled:opacity-60"
                >
                  {subindoLogo ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </button>
                <input
                  ref={logoInput}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(ev) => trocarImagem(ev.target.files?.[0], setSubindoLogo, setLogo)}
                />
              </div>
            </div>
          </div>

          <div className="px-5 pb-5 pt-12 md:pt-14">
            <Campo label={es ? "Nombre de la empresa" : "Nome da empresa"}>
              <input className="input" value={nome} onChange={(e) => setNome(e.target.value)} />
            </Campo>

            <Campo
              label={es ? "Biografía / descripción" : "Biografia / descrição"}
              hint={`${bio.length}/2000`}
            >
              <textarea
                className="input min-h-[90px] resize-y"
                value={bio}
                maxLength={2000}
                onChange={(e) => setBio(e.target.value)}
                placeholder={
                  es
                    ? "Contá qué vendés, años de experiencia, zonas de entrega…"
                    : "Conte o que vende, anos de experiência, zonas de entrega…"
                }
              />
            </Campo>

            <Campo label="WhatsApp">
              <input
                className="input"
                value={telefone}
                onChange={(e) => setTelefone(e.target.value)}
                placeholder="598 99 123 456"
              />
            </Campo>

            <div className="grid grid-cols-2 gap-3">
              <Campo label="Departamento">
                <select
                  className="input"
                  value={departamento}
                  onChange={(e) => {
                    setDepartamento(e.target.value);
                    setCiudad("");
                  }}
                >
                  <option value="">—</option>
                  {DEPARTAMENTOS_UY.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </Campo>
              <Campo label={es ? "Ciudad" : "Cidade"}>
                <input
                  className="input"
                  list="ciudades-perfil"
                  value={ciudad}
                  disabled={!departamento}
                  onChange={(e) => setCiudad(e.target.value)}
                  placeholder={
                    departamento ? (es ? "Elegí o escribí…" : "Escolha ou digite…") : "—"
                  }
                />
                <datalist id="ciudades-perfil">
                  {ciudadesDeDepto(departamento).map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Campo>
            </div>

            <Campo label={es ? "Sitio web (opcional)" : "Site (opcional)"}>
              <input
                className="input"
                value={web}
                onChange={(e) => setWeb(e.target.value)}
                placeholder="https://…"
              />
            </Campo>

            <Campo
              label={es ? "Enlace de Google Maps (opcional)" : "Link do Google Maps (opcional)"}
            >
              <input
                className="input"
                value={maps}
                onChange={(e) => setMaps(e.target.value)}
                placeholder="https://maps.google.com/…"
              />
            </Campo>

            <Campo label={es ? "Color de la tienda" : "Cor da loja"}>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={cor}
                  onChange={(e) => setCor(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded border bg-white"
                />
                <span className="text-sm text-slate-500">{cor}</span>
              </div>
            </Campo>

            {erro && <p className="mt-2 text-sm font-semibold text-red-600">{erro}</p>}

            <button
              onClick={salvar}
              disabled={salvando || subindoLogo || subindoCapa}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-emerald-700 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
            >
              {salvando ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Save className="h-5 w-5" />
              )}
              {es ? "Guardar cambios" : "Salvar alterações"}
            </button>
          </div>
        </div>

        <Verificacion es={es} verificada={!!e.verificada} />
      </main>
      <style>{`.input{width:100%;border:1px solid #cbd5e1;border-radius:8px;padding:8px 10px;font-size:14px;background:#fff}`}</style>
    </div>
  );
}

function Campo({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <div className="mb-1 flex items-center justify-between">
        <label className="block text-xs font-semibold uppercase tracking-wide text-slate-500">
          {label}
        </label>
        {hint && <span className="text-[11px] text-slate-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

// Verificação do selo: status + pedido (RUT/documento).
function Verificacion({ es, verificada }: { es: boolean; verificada: boolean }) {
  const [status, setStatus] = useState<string | null>(verificada ? "APROBADO" : null);
  const [documento, setDocumento] = useState("");
  const [nombre, setNombre] = useState("");
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (verificada) return;
    estadoVerificacionFn()
      .then((r) => setStatus(r?.status ?? null))
      .catch(() => {});
  }, [verificada]);

  const solicitar = async () => {
    setEnviando(true);
    try {
      const r = await solicitarVerificacaoFn({ data: { documento, nombre } });
      if (!("erro" in r) || !r.erro) setStatus("PENDIENTE");
    } finally {
      setEnviando(false);
    }
  };

  const Card = ({ children }: { children: React.ReactNode }) => (
    <div className="mt-4 rounded-2xl border bg-white p-5 shadow-sm">
      <h2 className="mb-1 flex items-center gap-2 text-base font-bold text-slate-800">
        <BadgeCheck className="h-5 w-5 text-sky-500" />
        {es ? "Verificación de la tienda" : "Verificação da loja"}
      </h2>
      {children}
    </div>
  );

  if (status === "APROBADO")
    return (
      <Card>
        <p className="text-sm font-semibold text-sky-600">
          {es ? "¡Tu tienda está verificada! ✔" : "Sua loja está verificada! ✔"}
        </p>
      </Card>
    );
  if (status === "PENDIENTE")
    return (
      <Card>
        <p className="text-sm text-slate-600">
          {es
            ? "Tu solicitud está en revisión. Te avisaremos cuando se apruebe."
            : "Seu pedido está em análise. Avisaremos quando for aprovado."}
        </p>
      </Card>
    );

  return (
    <Card>
      <p className="mb-3 text-sm text-slate-500">
        {es
          ? "Pedí el sello de verificado para dar más confianza. Ingresá tu RUT/documento y el nombre de la empresa; el equipo revisa y aprueba."
          : "Peça o selo de verificado para passar mais confiança. Informe o RUT/documento e o nome da empresa; a equipe revisa e aprova."}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <input
          className="input"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder={es ? "Razón social / nombre" : "Razão social / nome"}
        />
        <input
          className="input"
          value={documento}
          onChange={(e) => setDocumento(e.target.value)}
          placeholder="RUT / CI / CNPJ"
        />
      </div>
      <button
        onClick={solicitar}
        disabled={enviando || (!documento && !nombre)}
        className="mt-3 rounded-full bg-sky-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-sky-600 disabled:opacity-60"
      >
        {es ? "Solicitar verificación" : "Solicitar verificação"}
      </button>
    </Card>
  );
}
