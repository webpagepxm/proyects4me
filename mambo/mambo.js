const menu = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
const mobile = window.matchMedia("(max-width: 760px)");

document.documentElement.classList.add("enhanced");
menu.hidden = false;

function closeMenu({ restoreFocus = false } = {}) {
  menu.setAttribute("aria-expanded", "false");
  if (restoreFocus) menu.focus();
}

menu.addEventListener("click", () => {
  const expanded = menu.getAttribute("aria-expanded") === "true";
  menu.setAttribute("aria-expanded", String(!expanded));
});

document.querySelectorAll(".header-inner a").forEach((link) => {
  link.addEventListener("click", () => {
    closeMenu({ restoreFocus: mobile.matches && navigation.contains(link) });
  });
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    closeMenu({ restoreFocus: true });
  }
});

mobile.addEventListener("change", () => closeMenu());

document.querySelectorAll("[data-dialog]").forEach((trigger) => {
  const dialog = document.getElementById(trigger.dataset.dialog);
  trigger.addEventListener("click", () => {
    if (trigger.dataset.service) {
      const select = document.getElementById("service");
      select.value = trigger.dataset.service;
      select.dispatchEvent(new Event("input", { bubbles: true }));
    }
    dialog.showModal();
  });
});

const stampButton = document.getElementById("stamp");
const count = document.getElementById("counter");
const demoMessage = document.getElementById("demo-message");
const marks = document.querySelectorAll(".stamp-marks span");
const visitGoal = marks.length;
const startingVisits = 4;
let visits = startingVisits;

function showVisits() {
  const remaining = visitGoal - visits;
  const rewardMessage = [
    "¡Tu próximo café va por nuestra cuenta!",
    "Te falta una visita para un café.",
    "Te faltan dos para un café.",
  ][remaining];

  count.textContent = `${visits}/${visitGoal}`;
  marks.forEach((mark, index) => mark.classList.toggle("marked", index < visits));
  demoMessage.textContent = `${visits} de ${visitGoal} visitas. ${rewardMessage}`;
  stampButton.disabled = remaining === 0;
  if (stampButton.disabled) document.getElementById("reset").focus();
}

stampButton.addEventListener("click", () => {
  visits += 1;
  showVisits();
});
document.getElementById("reset").addEventListener("click", () => {
  visits = startingVisits;
  showVisits();
  stampButton.focus();
});

const brief = document.getElementById("brief");
const messageResult = document.getElementById("message-result");
const result = document.getElementById("result");
const status = document.getElementById("contact-status");
const copy = document.getElementById("copy");

brief.addEventListener("submit", (event) => {
  event.preventDefault();

  const data = new FormData(brief);
  const name = data.get("name").trim();
  const idea = data.get("idea").trim();
  const emptyField = name ? "idea" : "name";

  if (!name || !idea) {
    const field = brief.elements.namedItem(emptyField);
    field.setCustomValidity(emptyField === "name" ? "Escribe tu nombre." : "Cuéntanos brevemente tu idea.");
    field.reportValidity();
    return;
  }

  result.value = `Hola, MAMBO. Soy ${name}. Me interesa ${data.get("service").toLowerCase()}.\n\n${idea}`;
  messageResult.hidden = false;
  status.textContent = "Mensaje preparado para copiar.";
  result.focus();
});

brief.addEventListener("input", (event) => {
  event.target.setCustomValidity("");
  messageResult.hidden = true;
  status.textContent = "";
});

copy.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(result.value);
    status.textContent = "Mensaje copiado.";
  } catch {
    result.focus();
    result.select();
    status.textContent = "Seleccionamos el mensaje para que puedas copiarlo.";
  }
});

const weddingRsvp = document.getElementById("wedding-rsvp");
weddingRsvp.addEventListener("submit", (event) => {
  event.preventDefault();
  const response = document.getElementById("guest-response").value;
  document.getElementById("wedding-status").textContent = response === "yes"
    ? "¡Gracias! Así se vería una confirmación. Es una simulación; no se envió ningún dato."
    : "Respuesta registrada solo en esta demostración. No se envió ningún dato.";
});
