// Configure aqui o número do WhatsApp (somente números, com DDI 55 + DDD)
const NUMERO_WHATSAPP = "5585989083665";
const MENSAGEM_WHATSAPP = "Olá! Gostaria de agendar um serviço na PDC Garage.";

// Horário de funcionamento (fuso de Fortaleza). Formato "HH:MM"; use null para dia fechado.
// 0 = domingo, 1 = segunda ... 6 = sábado
const HORARIO_FUNCIONAMENTO = {
  0: null,                 // domingo: fechado
  1: ["07:30", "17:30"],   // segunda
  2: ["07:30", "17:30"],   // terça
  3: ["07:30", "17:30"],   // quarta
  4: ["07:30", "17:30"],   // quinta
  5: ["07:30", "17:30"],   // sexta
  6: ["07:30", "12:00"],   // sábado
};

// Configure aqui o usuário do Instagram (sem o @)
const USUARIO_INSTAGRAM = "pdcgarageofc";

// Links do Instagram
document.querySelectorAll(".js-instagram").forEach((link) => {
  link.href = `https://www.instagram.com/${USUARIO_INSTAGRAM}/`;
  link.target = "_blank";
  link.rel = "noopener";
});
document.querySelectorAll(".js-instagram-usuario").forEach((texto) => {
  texto.textContent = `@${USUARIO_INSTAGRAM}`;
});

// Links do WhatsApp
const linkWhatsapp = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(MENSAGEM_WHATSAPP)}`;
document.querySelectorAll(".js-whatsapp").forEach((botao) => {
  botao.href = linkWhatsapp;
  botao.target = "_blank";
  botao.rel = "noopener";
});

// Indicador "Aberto agora" / "Fechado", calculado no fuso de Fortaleza
const statusAberto = document.getElementById("statusAberto");
const statusAbertoTexto = document.getElementById("statusAbertoTexto");
const DIAS = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 };
const paraMinutos = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };

const atualizarStatus = () => {
  const partes = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Fortaleza", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).map((p) => [p.type, p.value])
  );
  const horario = HORARIO_FUNCIONAMENTO[DIAS[partes.weekday]];
  const agora = Number(partes.hour) * 60 + Number(partes.minute);
  const aberto = !!horario && agora >= paraMinutos(horario[0]) && agora < paraMinutos(horario[1]);
  statusAberto.classList.toggle("aberto", aberto);
  statusAbertoTexto.textContent = aberto ? "Aberto agora" : "Fechado";
  statusAberto.hidden = false;
};
if (statusAberto) {
  atualizarStatus();
  setInterval(atualizarStatus, 60 * 1000);
}

// Cabeçalho muda ao rolar a página
const cabecalho = document.getElementById("cabecalho");
const atualizarCabecalho = () => cabecalho.classList.toggle("rolado", window.scrollY > 40);
window.addEventListener("scroll", atualizarCabecalho, { passive: true });
atualizarCabecalho();

// Menu mobile
const botaoMenu = document.getElementById("botaoMenu");
const menu = document.getElementById("menu");

const alternarMenu = (abrir) => {
  menu.classList.toggle("aberto", abrir);
  botaoMenu.classList.toggle("ativo", abrir);
  botaoMenu.setAttribute("aria-expanded", abrir);
};

botaoMenu.addEventListener("click", () => alternarMenu(!menu.classList.contains("aberto")));
menu.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => alternarMenu(false)));

// Carrossel "Por que confiar": duplica os cards para o loop lateral não ter emenda
const trilhoConfianca = document.getElementById("carrosselConfianca");
if (trilhoConfianca) {
  [...trilhoConfianca.children].forEach((card) => {
    const copia = card.cloneNode(true);
    copia.setAttribute("aria-hidden", "true");
    copia.setAttribute("data-copia", "");
    copia.querySelectorAll("a").forEach((link) => link.setAttribute("tabindex", "-1"));
    trilhoConfianca.appendChild(copia);
  });
}

// Animação de entrada dos elementos ao rolar
const elementosAnimados = document.querySelectorAll(".cartao, .carrossel, .secao__topo, .sobre__midia, .sobre__texto, .contato__info, .contato__mapa");
elementosAnimados.forEach((elemento) => elemento.classList.add("revelar"));

const observador = new IntersectionObserver((entradas) => {
  entradas.forEach((entrada) => {
    if (entrada.isIntersecting) {
      entrada.target.classList.add("visivel");
      observador.unobserve(entrada.target);
    }
  });
}, { threshold: 0.15 });

elementosAnimados.forEach((elemento) => observador.observe(elemento));

// Ano atual no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();
