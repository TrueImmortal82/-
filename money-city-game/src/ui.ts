import { $ } from "./utils";

export interface ModalAction {
  html?: string;
  text?: string;
  cls?: string;
  fn: () => void;
}

export let currentModal: HTMLElement | null = null;

export function showModal(html: string, actions: ModalAction[] = []): void {
  currentModal = $("modalContent");
  currentModal.innerHTML = '<div class="card"><div class="cardbody">' + html + "</div></div>";
  const wrap = document.createElement("div");
  wrap.className = "choices";
  actions.forEach((a) => {
    const b = document.createElement("button");
    b.className = a.cls || "option";
    if (a.html) {
      b.innerHTML = a.html;
    } else {
      b.textContent = a.text || "";
    }
    b.onclick = () => {
      closeModal();
      a.fn();
    };
    wrap.appendChild(b);
  });
  const body = currentModal.querySelector(".cardbody");
  if (body) body.appendChild(wrap);
  else currentModal.appendChild(wrap);
  $("overlay").classList.remove("hidden");
}

export function closeModal(): void {
  $("overlay").classList.add("hidden");
}
