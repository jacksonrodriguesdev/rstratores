import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, ChevronLeft, Scale } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { useT } from "@/lib/idioma";

export const Route = createFileRoute("/marketplace/terminos")({
  head: () => ({
    meta: [
      { title: "Términos del Marketplace | AGRO PARTS" },
      {
        name: "description",
        content:
          "Términos y condiciones del Marketplace de AGRO PARTS: plataforma intermediaria que conecta compradores y vendedores de maquinaria agrícola en Uruguay.",
      },
    ],
  }),
  component: Pagina,
});

type Sec = { t: string; p: string[] };

function Pagina() {
  const { idioma } = useT();
  const es = idioma !== "pt";

  const actualizado = es
    ? "Última actualización: noviembre de 2026"
    : "Última atualização: novembro de 2026";

  const secciones: Sec[] = es
    ? [
        {
          t: "1. Qué es el Marketplace de AGRO PARTS",
          p: [
            "El Marketplace de AGRO PARTS (“la Plataforma”) es un servicio tecnológico que permite a empresas y productores publicar maquinaria agrícola, camiones e implementos, y ponerse en contacto con posibles interesados.",
            "AGRO PARTS actúa únicamente como intermediario que facilita el contacto entre el vendedor (el anunciante) y el comprador. AGRO PARTS no es el dueño de las máquinas publicadas, no las vende, no las compra ni participa en la negociación ni en el pago.",
          ],
        },
        {
          t: "2. AGRO PARTS no es parte de la operación",
          p: [
            "Toda operación de compra, venta, permuta, pago, entrega o financiación se realiza directa y exclusivamente entre el vendedor y el comprador, bajo su propia responsabilidad.",
            "AGRO PARTS no garantiza la existencia, calidad, estado, año, horas de uso, legitimidad, titularidad, documentación ni el funcionamiento de las máquinas anunciadas, ni la veracidad de la información publicada por los vendedores.",
            "En consecuencia, AGRO PARTS no asume ninguna responsabilidad por daños, pérdidas, estafas, incumplimientos, vicios ocultos o cualquier perjuicio derivado de las operaciones realizadas entre usuarios. Cualquier reclamo deberá dirigirse directamente a la otra parte de la operación.",
          ],
        },
        {
          t: "3. Obligaciones del vendedor",
          p: [
            "Publicar información veraz, actual y precisa sobre cada máquina (estado, año, uso, precio, ubicación y fotos reales del bien ofrecido).",
            "Ser el titular o estar debidamente autorizado para ofrecer el bien, y contar con la documentación que acredite su procedencia.",
            "Cumplir con las obligaciones tributarias, aduaneras y legales que correspondan a su actividad.",
            "No publicar bienes de origen ilícito, robados, falsificados o cuya venta esté prohibida.",
          ],
        },
        {
          t: "4. Recomendaciones para el comprador",
          p: [
            "Inspeccioná la máquina personalmente antes de pagar y verificá su documentación y titularidad.",
            "Nunca transfieras dinero por adelantado sin haber visto el equipo. AGRO PARTS nunca solicita pagos por las máquinas publicadas.",
            "Ante cualquier señal de fraude, no concretes la operación y reportá el anuncio.",
          ],
        },
        {
          t: "5. Moderación y contenido",
          p: [
            "AGRO PARTS puede revisar, pausar, rechazar o eliminar anuncios y suspender cuentas que incumplan estos términos o la ley, sin que ello genere derecho a indemnización.",
            "La moderación no implica que AGRO PARTS verifique ni avale cada anuncio; es una medida de orden de la Plataforma.",
          ],
        },
        {
          t: "6. Datos personales",
          p: [
            "Los datos de los usuarios se tratan conforme a la Ley N° 18.331 de Protección de Datos Personales del Uruguay. Los datos de contacto que el vendedor publica (por ejemplo, WhatsApp) quedan visibles para que los interesados puedan comunicarse.",
          ],
        },
        {
          t: "7. Ley aplicable y jurisdicción",
          p: [
            "Estos términos se rigen por las leyes de la República Oriental del Uruguay, incluida la Ley N° 17.250 de Relaciones de Consumo en lo que resulte aplicable al servicio de intermediación.",
            "Para cualquier controversia relativa a la Plataforma serán competentes los tribunales de la ciudad de Montevideo, Uruguay.",
          ],
        },
        {
          t: "8. Contacto",
          p: [
            "Por consultas sobre estos términos o para reportar un anuncio, escribinos por los canales de atención de AGRO PARTS.",
          ],
        },
      ]
    : [
        {
          t: "1. O que é o Marketplace da AGRO PARTS",
          p: [
            "O Marketplace da AGRO PARTS (“a Plataforma”) é um serviço tecnológico que permite a empresas e produtores anunciar maquinário agrícola, caminhões e implementos e entrar em contato com possíveis interessados.",
            "A AGRO PARTS atua apenas como intermediária que facilita o contato entre o vendedor (o anunciante) e o comprador. A AGRO PARTS não é dona das máquinas anunciadas, não as vende, não as compra nem participa da negociação ou do pagamento.",
          ],
        },
        {
          t: "2. A AGRO PARTS não é parte da operação",
          p: [
            "Toda operação de compra, venda, troca, pagamento, entrega ou financiamento ocorre direta e exclusivamente entre o vendedor e o comprador, sob sua própria responsabilidade.",
            "A AGRO PARTS não garante a existência, qualidade, estado, ano, horas de uso, legitimidade, titularidade, documentação nem o funcionamento das máquinas anunciadas, nem a veracidade das informações publicadas pelos vendedores.",
            "Portanto, a AGRO PARTS não assume nenhuma responsabilidade por danos, perdas, golpes, descumprimentos, vícios ocultos ou qualquer prejuízo decorrente das operações entre usuários. Qualquer reclamação deve ser dirigida diretamente à outra parte da operação.",
          ],
        },
        {
          t: "3. Obrigações do vendedor",
          p: [
            "Publicar informações verdadeiras, atuais e precisas de cada máquina (estado, ano, uso, preço, localização e fotos reais do bem).",
            "Ser o titular ou estar devidamente autorizado a oferecer o bem, com a documentação que comprove sua procedência.",
            "Cumprir as obrigações tributárias, aduaneiras e legais da sua atividade.",
            "Não anunciar bens de origem ilícita, roubados, falsificados ou de venda proibida.",
          ],
        },
        {
          t: "4. Recomendações para o comprador",
          p: [
            "Inspecione a máquina pessoalmente antes de pagar e verifique a documentação e a titularidade.",
            "Nunca transfira dinheiro adiantado sem ter visto o equipamento. A AGRO PARTS nunca solicita pagamentos pelas máquinas anunciadas.",
            "Diante de qualquer sinal de fraude, não feche a operação e denuncie o anúncio.",
          ],
        },
        {
          t: "5. Moderação e conteúdo",
          p: [
            "A AGRO PARTS pode revisar, pausar, rejeitar ou remover anúncios e suspender contas que descumpram estes termos ou a lei, sem gerar direito a indenização.",
            "A moderação não significa que a AGRO PARTS verifique ou endosse cada anúncio; é apenas uma medida de ordem da Plataforma.",
          ],
        },
        {
          t: "6. Dados pessoais",
          p: [
            "Os dados dos usuários são tratados conforme a Lei nº 18.331 de Proteção de Dados Pessoais do Uruguai. Os dados de contato publicados pelo vendedor (por exemplo, WhatsApp) ficam visíveis para que os interessados possam se comunicar.",
          ],
        },
        {
          t: "7. Lei aplicável e foro",
          p: [
            "Estes termos regem-se pelas leis da República Oriental do Uruguai, incluída a Lei nº 17.250 de Relações de Consumo no que for aplicável ao serviço de intermediação.",
            "Para qualquer controvérsia relativa à Plataforma serão competentes os tribunais da cidade de Montevidéu, Uruguai.",
          ],
        },
        {
          t: "8. Contato",
          p: [
            "Para dúvidas sobre estes termos ou para denunciar um anúncio, fale com a AGRO PARTS pelos canais de atendimento.",
          ],
        },
      ];

  return (
    <div className="min-h-screen bg-slate-50">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-4 py-6">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700 hover:underline"
        >
          <ChevronLeft className="h-4 w-4" />{" "}
          {es ? "Volver al marketplace" : "Voltar ao marketplace"}
        </Link>

        <div className="mt-3 rounded-2xl border bg-white p-6 shadow-sm md:p-8">
          <div className="mb-1 flex items-center gap-2 text-emerald-700">
            <Scale className="h-6 w-6" />
            <h1 className="text-2xl font-extrabold text-slate-900">
              {es ? "Términos del Marketplace" : "Termos do Marketplace"}
            </h1>
          </div>
          <p className="text-xs text-slate-400">{actualizado}</p>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
            <p>
              {es
                ? "AGRO PARTS es solo una plataforma que conecta compradores y vendedores. No vende las máquinas ni es responsable por las operaciones entre usuarios."
                : "A AGRO PARTS é apenas uma plataforma que conecta compradores e vendedores. Não vende as máquinas nem é responsável pelas operações entre usuários."}
            </p>
          </div>

          <div className="mt-6 space-y-6">
            {secciones.map((s) => (
              <section key={s.t}>
                <h2 className="mb-1.5 text-base font-bold text-slate-800">{s.t}</h2>
                <div className="space-y-2">
                  {s.p.map((par, i) => (
                    <p key={i} className="text-sm leading-relaxed text-slate-600">
                      {par}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
