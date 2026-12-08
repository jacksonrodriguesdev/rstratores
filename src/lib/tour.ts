// Tour guiado das telas (driver.js): escurece a tela, dá foco na ferramenta e abre
// um balão explicando, passo a passo. Usado pelo botão "?" (BotaoTour) de cada página.
import { driver, type DriveStep } from "driver.js";
import "driver.js/dist/driver.css";

export type PassoTour = {
  // Seletor CSS do que iluminar (ex.: '[data-tour="novo"]'). Sem alvo = balão centralizado
  // (bom para a boas-vindas e o encerramento do tour).
  alvo?: string;
  titulo: string;
  texto: string;
  lado?: "top" | "bottom" | "left" | "right";
  alinhar?: "start" | "center" | "end";
};

export function iniciarTour(passos: PassoTour[]) {
  const steps: DriveStep[] = passos.map((p) => ({
    element: p.alvo,
    popover: {
      title: p.titulo,
      description: p.texto,
      side: p.lado ?? "bottom",
      align: p.alinhar ?? "start",
    },
  }));
  const d = driver({
    showProgress: true,
    allowClose: true,
    overlayColor: "rgba(15, 23, 20, 0.75)",
    stagePadding: 6,
    stageRadius: 10,
    popoverClass: "tour-agro",
    nextBtnText: "Próximo →",
    prevBtnText: "← Voltar",
    doneBtnText: "Pronto ✓",
    progressText: "{{current}} de {{total}}",
    steps,
  });
  d.drive();
}
