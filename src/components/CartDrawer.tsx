import { useState } from "react";
import { X, Trash2, ShoppingCart, Send, Phone, Check } from "lucide-react";
import { useCart } from "@/components/CartContext";
import { Button } from "@/components/ui/button";
import { ProductImage } from "@/components/ProductImage";
import { PHONE } from "@/lib/whatsapp";
import { nomeEs } from "@/lib/pecas-es";
import { pedirPrecoWhatsapp } from "@/lib/pedir-cadastro";
import { useT } from "@/lib/idioma";
import { linhaAmigo } from "@/components/IndicacaoAmigo";

export function CartDrawer() {
  const { items, isCartOpen, setIsCartOpen, updateQuantity, removeItem, clearCart, marcarEnviado } =
    useCart();
  const { t, idioma } = useT();

  if (!isCartOpen) return null;
  const nome = (i: { name: string; nameEs?: string | null }) =>
    idioma === "pt" ? i.name : i.nameEs || nomeEs(i.name);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  // A cotação vai para o WhatsApp depois do cadastro (sem conta, o pop-up pede o e-mail antes).
  // O nome em português vai entre parênteses para a equipe identificar a peça.
  const handleSendQuote = () => {
    const lines = items.map((i) => {
      const exibido = nome(i);
      return `• ${i.quantity}x ${exibido}${exibido !== i.name ? ` (${i.name})` : ""} — Cód: ${i.codigo || i.sku}`;
    });
    const message = `${t("¡Hola! Quiero cotizar estos repuestos:", "Olá! Quero orçamento destas peças (cliente do Brasil):")}\n\n${lines.join("\n")}${linhaAmigo(idioma === "pt")}`;
    const url = `https://api.whatsapp.com/send?phone=${PHONE}&text=${encodeURIComponent(message)}`;
    // O carrinho só é esvaziado quando o WhatsApp abre de fato
    setIsCartOpen(false);
    pedirPrecoWhatsapp(url, () => {
      marcarEnviado();
      clearCart();
    });
  };

  return (
    <>
      <div
        className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 z-[101] w-full max-w-md bg-white shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
        <div className="flex items-center justify-between border-b px-6 py-4">
          <h2 className="text-xl font-bold flex items-center gap-2">
            <ShoppingCart className="h-6 w-6 text-primary" />
            {t("Mi cotización", "Meu orçamento")}
          </h2>
          <button
            onClick={() => setIsCartOpen(false)}
            aria-label="Cerrar"
            className="p-2 hover:bg-zinc-100 rounded-full transition-colors"
          >
            <X className="h-6 w-6 text-zinc-500" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-zinc-500 space-y-4">
              <ShoppingCart className="h-16 w-16 opacity-20" />
              <p className="text-lg font-medium">
                {t("Todavía no agregaste repuestos", "Você ainda não adicionou peças")}
              </p>
              <p className="max-w-xs text-center text-sm">
                {t(
                  "Sumá las piezas que necesitás y mandanos todo junto por WhatsApp para recibir el precio.",
                  "Adicione as peças que você precisa e mande tudo junto pelo WhatsApp para receber o preço.",
                )}
              </p>
              <Button onClick={() => setIsCartOpen(false)} variant="outline" className="mt-4">
                {t("Seguir buscando", "Continuar buscando")}
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {items.map((item) => (
                <div key={item.sku} className="flex gap-4 border-b border-zinc-100 pb-4">
                  <div className="h-20 w-20 flex-shrink-0 bg-zinc-50 rounded-md border border-zinc-200 p-1">
                    {item.image ? (
                      <ProductImage
                        src={item.image}
                        alt={nome(item)}
                        className="object-contain h-full w-full"
                      />
                    ) : (
                      <div className="h-full w-full bg-zinc-200 rounded" />
                    )}
                  </div>

                  <div className="flex flex-1 flex-col">
                    <h3 className="text-sm font-semibold text-zinc-800 line-clamp-2 leading-tight">
                      {nome(item)}
                    </h3>
                    <p className="text-xs text-zinc-500 mt-1">Cód: {item.codigo || item.sku}</p>

                    <div className="flex items-center justify-between mt-auto pt-2">
                      <div className="flex items-center border rounded-md border-zinc-300 overflow-hidden">
                        <button
                          className="px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 font-medium"
                          onClick={() => updateQuantity(item.sku, item.quantity - 1)}
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-sm font-semibold border-x border-zinc-300 min-w-[2.5rem] text-center">
                          {item.quantity}
                        </span>
                        <button
                          className="px-2.5 py-1 bg-zinc-50 hover:bg-zinc-100 text-zinc-600 font-medium"
                          onClick={() => updateQuantity(item.sku, item.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.sku)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 transition-colors"
                        title="Quitar"
                        aria-label="Quitar"
                      >
                        <Trash2 className="h-5 w-5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t p-6 bg-zinc-50 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-600 font-medium">
                {t("Total de repuestos", "Total de peças")}
              </span>
              <span className="font-bold text-zinc-900">
                {totalItems} {totalItems === 1 ? t("unidad", "unidade") : t("unidades", "unidades")}
              </span>
            </div>

            <div className="pt-2">
              <Button
                onClick={handleSendQuote}
                className="w-full h-14 text-lg font-bold flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#1EBE57] text-white"
              >
                <Send className="h-5 w-5" />
                {t("Pedir precio por WhatsApp", "Pedir preço pelo WhatsApp")}
              </Button>
            </div>
            <p className="text-center text-xs text-zinc-500">
              {t(
                "Te respondemos con precio y disponibilidad.",
                "Respondemos com preço, disponibilidade e frete. Enviamos para todo o Sul do Brasil.",
              )}
            </p>

            <ContatoLead />

            <button
              onClick={clearCart}
              className="w-full text-sm font-semibold text-zinc-500 hover:text-zinc-800 transition-colors py-2"
            >
              {t("Vaciar lista", "Esvaziar lista")}
            </button>
          </div>
        )}
      </div>
    </>
  );
}

// Captura leve: o visitante deixa o WhatsApp sem precisar de cadastro. Assim, mesmo que ele não
// clique em "Pedir preço", a lista já nasce com um contato para a equipe retomar (Admin → Carrinhos).
function ContatoLead() {
  const { contato, salvarContato } = useCart();
  const { t } = useT();
  const [nome, setNome] = useState(contato?.nome ?? "");
  const [wa, setWa] = useState(contato?.wa ?? "");
  const [editando, setEditando] = useState(false);
  const salvo = !!contato?.wa && !editando;

  const podeSalvar = wa.replace(/\D/g, "").length >= 6;
  const guardar = () => {
    if (!podeSalvar) return;
    salvarContato({ nome, wa });
    setEditando(false);
  };

  if (salvo) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-emerald-700">
          <Check className="h-4 w-4 shrink-0" />
          {t("Listo, te escribimos nosotros", "Pronto, a gente te chama no WhatsApp")}
        </span>
        <button
          onClick={() => setEditando(true)}
          className="shrink-0 text-xs font-semibold text-emerald-700 underline"
        >
          {t("Editar", "Editar")}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-lg border border-zinc-200 bg-white p-3">
      <p className="text-xs font-semibold text-zinc-700">
        {t(
          "¿Preferís que te escribamos nosotros? Dejanos tu WhatsApp 👇",
          "Prefere que a gente te chame? Deixe seu WhatsApp 👇",
        )}
      </p>
      <div className="flex gap-2">
        <input
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder={t("Nombre (opcional)", "Nome (opcional)")}
          className="h-10 w-1/2 rounded-md border border-zinc-300 px-2.5 text-sm focus:border-primary focus:outline-none"
        />
        <input
          value={wa}
          onChange={(e) => setWa(e.target.value)}
          inputMode="tel"
          type="tel"
          placeholder={t("Tu WhatsApp", "Seu WhatsApp")}
          className="h-10 w-1/2 rounded-md border border-zinc-300 px-2.5 text-sm focus:border-primary focus:outline-none"
        />
      </div>
      <Button
        onClick={guardar}
        disabled={!podeSalvar}
        variant="outline"
        className="w-full border-primary/40 text-primary hover:bg-primary/5"
      >
        <Phone className="mr-1.5 h-4 w-4" />
        {t("Guardá mi WhatsApp", "Salvar meu WhatsApp")}
      </Button>
    </div>
  );
}
