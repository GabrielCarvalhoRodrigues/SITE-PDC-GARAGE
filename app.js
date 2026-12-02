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

// Animação de entrada dos elementos ao rolar
const elementosAnimados = document.querySelectorAll(".cartao, .diferencial, .secao__topo, .sobre__midia, .sobre__texto, .contato__info, .contato__mapa");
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

// ---------- Abertura: troca entre os slides (setas, bolinhas, deslizar no celular) ----------
const slidesDestaque = [...document.querySelectorAll(".destaque__slide")];
const pontosDestaque = [...document.querySelectorAll("#destaquePontos button")];
let slideAtual = 0;

const irParaSlide = (indice) => {
  slideAtual = (indice + slidesDestaque.length) % slidesDestaque.length;
  slidesDestaque.forEach((slide, i) => {
    const ativo = i === slideAtual;
    slide.classList.toggle("ativo", ativo);
    slide.inert = !ativo;            // tira o slide escondido da navegação por teclado
  });
  pontosDestaque.forEach((ponto, i) => {
    ponto.classList.toggle("ativo", i === slideAtual);
    if (i === slideAtual) ponto.setAttribute("aria-current", "true");
    else ponto.removeAttribute("aria-current");
  });
  // ao chegar no slide do carro, Freios aparece selecionado se nada estiver aberto
  if (slidesDestaque[slideAtual].querySelector("#carro")) {
    if (pontoAberto) desenharLinhaCarro();
    else if (pontosCarro.length) abrirServico(pontosCarro[0]);
  }
};

if (slidesDestaque.length > 1) {
  document.getElementById("destaqueAnterior").addEventListener("click", () => irParaSlide(slideAtual - 1));
  document.getElementById("destaqueProximo").addEventListener("click", () => irParaSlide(slideAtual + 1));
  pontosDestaque.forEach((ponto, i) => ponto.addEventListener("click", () => irParaSlide(i)));

  // Deslizar o dedo para o lado também troca o slide
  const destaque = document.getElementById("inicio");
  let toqueX = null, toqueY = null;
  destaque.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; toqueY = e.touches[0].clientY; }, { passive: true });
  destaque.addEventListener("touchend", (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    const dy = e.changedTouches[0].clientY - toqueY;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) irParaSlide(slideAtual + (dx < 0 ? 1 : -1));
    toqueX = null;
  });
}

// ---------- Carro interativo (slide 2) ----------
const carro = document.getElementById("carro");
const carroCartao = document.getElementById("carroCartao");
const carroLinha = document.getElementById("carroLinha");
const pontosCarro = carro ? [...carro.querySelectorAll(".carro__ponto")] : [];
const celular = window.matchMedia("(max-width: 860px)");
let pontoAberto = null;

// Liga o ponto aberto ao cartão com a linha pontilhada; no computador, posiciona o cartão acima do ponto
function desenharLinhaCarro() {
  if (!carro || !pontoAberto) return;
  const caixa = carro.getBoundingClientRect();
  const ponto = pontoAberto.getBoundingClientRect();
  const px = ponto.left + ponto.width / 2 - caixa.left;
  const py = ponto.top + ponto.height / 2 - caixa.top;

  if (celular.matches) {
    carroCartao.style.left = "";
  } else {
    const largura = carroCartao.offsetWidth;
    const maxEsquerda = carroCartao.parentElement.clientWidth - largura;
    carroCartao.style.left = `${Math.min(Math.max(px - largura / 2, 0), maxEsquerda)}px`;
  }

  const cartao = carroCartao.getBoundingClientRect();
  const cx = Math.min(Math.max(px, cartao.left - caixa.left + 20), cartao.right - caixa.left - 20);
  const cy = py < cartao.top - caixa.top ? cartao.top - caixa.top : cartao.bottom - caixa.top;
  // a linha começa na borda da bolinha (raio ~10px), não no centro
  const dist = Math.hypot(cx - px, cy - py) || 1;
  carroLinha.setAttribute("x1", px + ((cx - px) / dist) * 10);
  carroLinha.setAttribute("y1", py + ((cy - py) / dist) * 10);
  carroLinha.setAttribute("x2", cx);
  carroLinha.setAttribute("y2", cy);
}

const abrirServico = (ponto) => {
  pontosCarro.forEach((p) => p.setAttribute("aria-expanded", String(p === ponto)));
  pontoAberto = ponto;
  const { titulo, texto, servico, mensagem: mensagemPropria } = ponto.dataset;
  document.getElementById("carroCartaoTitulo").textContent = titulo;
  document.getElementById("carroCartaoTexto").textContent = texto;
  document.getElementById("carroCartaoBotaoTexto").textContent = `Agendar ${servico}`;
  // data-mensagem no ponto substitui a mensagem padrão
  const mensagem = mensagemPropria || `Olá! Quero agendar um serviço de ${servico} na PDC Garage.`;
  document.getElementById("carroCartaoBotao").href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;
  carroCartao.hidden = false;
  carroLinha.style.display = "";
  desenharLinhaCarro();
};

const fecharServico = () => {
  pontosCarro.forEach((p) => p.setAttribute("aria-expanded", "false"));
  pontoAberto = null;
  carroCartao.hidden = true;
  carroLinha.style.display = "none";
};

if (carro) {
  pontosCarro.forEach((ponto) => ponto.addEventListener("click", () => {
    if (pontoAberto === ponto) fecharServico();
    else abrirServico(ponto);
  }));
  // clicar fora do carro/cartão ou apertar Esc fecha
  document.addEventListener("click", (e) => {
    if (pontoAberto && !e.target.closest(".carro__ponto, .carro__cartao, .destaque__seta, .destaque__pontos")) fecharServico();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && pontoAberto) {
      const ponto = pontoAberto;
      fecharServico();
      ponto.focus();
    }
  });
  window.addEventListener("resize", desenharLinhaCarro);
  window.addEventListener("load", desenharLinhaCarro);   // depois das fontes carregarem
  // Freios já começa selecionado, para mostrar que dá para clicar
  abrirServico(pontosCarro[0]);
}

// ---------- Calculadora da próxima troca de óleo (slide 3) ----------
// Intervalo de referência: o que vencer primeiro. Ajuste aqui se a PDC recomendar outro.
const INTERVALO_OLEO_KM = 10000;
const INTERVALO_OLEO_MESES = 6;

const revisao = document.getElementById("revisao");
if (revisao) {
  const campoKmAtual = document.getElementById("revisaoKmAtual");
  const campoData = document.getElementById("revisaoData");
  const campoKmTroca = document.getElementById("revisaoKmTroca");
  const caixaResultado = document.getElementById("revisaoResultado");
  const valor = document.getElementById("revisaoValor");
  const detalhe = document.getElementById("revisaoDetalhe");
  const resto = document.getElementById("revisaoResto");
  const botao = document.getElementById("revisaoBotao");
  const nota = document.getElementById("revisaoNota");

  const numero = (texto) => parseInt(texto.replace(/\D/g, ""), 10);
  const formatarKm = (n) => n.toLocaleString("pt-BR");
  const formatarData = (d) => d.toLocaleDateString("pt-BR");
  const lerData = (texto) => {
    const [a, m, d] = texto.split("-").map(Number);
    return a ? new Date(a, m - 1, d) : null;
  };

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);
  campoData.max = `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
  nota.textContent = `Referência: a cada ${formatarKm(INTERVALO_OLEO_KM)} km ou ${INTERVALO_OLEO_MESES} meses. Confira também o manual do seu carro.`;

  const linkWhats = (mensagem) => `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensagem)}`;

  const calcular = () => {
    const kmAtual = numero(campoKmAtual.value);
    const kmTroca = numero(campoKmTroca.value);
    const dataTroca = lerData(campoData.value);
    caixaResultado.classList.remove("vazio", "vencida");

    // mensagem do WhatsApp leva o que a pessoa preencheu
    const partes = ["Olá! Quero agendar minha revisão / troca de óleo na PDC Garage."];
    if (kmAtual) partes.push(`Quilometragem atual: ${formatarKm(kmAtual)} km.`);
    if (dataTroca || kmTroca) partes.push(`Última troca: ${dataTroca ? formatarData(dataTroca) : "data não informada"}${kmTroca ? ` com ${formatarKm(kmTroca)} km` : ""}.`);
    botao.href = linkWhats(partes.join("\n"));

    if (!kmAtual || !kmTroca || !dataTroca) {
      caixaResultado.classList.add("vazio");
      valor.textContent = "Preencha os campos acima";
      detalhe.textContent = "Calculamos pelo que vencer primeiro: quilometragem ou tempo.";
      resto.style.width = "100%";
      return;
    }
    if (kmTroca > kmAtual) {
      caixaResultado.classList.add("vazio");
      valor.textContent = "Confira a quilometragem";
      detalhe.textContent = "O km da última troca está maior que o km atual.";
      resto.style.width = "100%";
      return;
    }

    const rodado = kmAtual - kmTroca;
    const faltaKm = INTERVALO_OLEO_KM - rodado;
    const dataLimite = new Date(dataTroca.getFullYear(), dataTroca.getMonth() + INTERVALO_OLEO_MESES, dataTroca.getDate());
    const usoKm = rodado / INTERVALO_OLEO_KM;
    const usoTempo = (hoje - dataTroca) / (dataLimite - dataTroca);
    const uso = Math.max(usoKm, usoTempo, 0);

    resto.style.width = `${Math.max(0, 1 - Math.min(uso, 1)) * 100}%`;

    if (faltaKm <= 0 || hoje >= dataLimite) {
      caixaResultado.classList.add("vencida");
      valor.textContent = "Sua troca já venceu";
      detalhe.textContent = faltaKm <= 0
        ? `Você passou ${formatarKm(-faltaKm)} km do intervalo recomendado. Agende o quanto antes.`
        : `O prazo terminou em ${formatarData(dataLimite)}. Agende o quanto antes.`;
      return;
    }

    valor.textContent = `Em ~${formatarKm(faltaKm)} km ou até ${formatarData(dataLimite)}`;
    // Percentual = o que estiver mais perto de vencer (km ou tempo), sem chegar a 100% antes de vencer
    const pct = Math.min(Math.floor(uso * 100), 99);
    const diasPassados = Math.round((hoje - dataTroca) / 86400000);
    const diasTotais = Math.round((dataLimite - dataTroca) / 86400000);
    detalhe.textContent = usoKm >= usoTempo
      ? `Você já usou ${pct}% do intervalo (${formatarKm(rodado)} de ${formatarKm(INTERVALO_OLEO_KM)} km)`
      : `Você já usou ${pct}% do intervalo (${diasPassados} de ${diasTotais} dias)`;
  };

  // km: aceita só números e mostra com ponto de milhar ao sair do campo
  [campoKmAtual, campoKmTroca].forEach((campo) => {
    campo.addEventListener("input", calcular);
    campo.addEventListener("blur", () => {
      const n = numero(campo.value);
      campo.value = n ? formatarKm(n) : "";
    });
  });
  campoData.addEventListener("input", calcular);
  campoData.addEventListener("change", calcular);
  revisao.addEventListener("submit", (e) => e.preventDefault());
  calcular();
}

// ---------- Instagram: tela do celular rola ao arrastar com o mouse ----------
const celularRolagem = document.getElementById("celularRolagem");
if (celularRolagem) {
  const dica = document.getElementById("celularDica");
  let inicioY = 0, inicioScroll = 0, arrastando = false, moveu = false;

  celularRolagem.addEventListener("pointerdown", (e) => {
    if (e.pointerType !== "mouse") return;   // no toque a rolagem já é nativa
    arrastando = true; moveu = false;
    inicioY = e.clientY; inicioScroll = celularRolagem.scrollTop;
  });
  window.addEventListener("pointermove", (e) => {
    if (!arrastando) return;
    const dy = e.clientY - inicioY;
    if (Math.abs(dy) > 4) { moveu = true; celularRolagem.classList.add("arrastando"); }
    celularRolagem.scrollTop = inicioScroll - dy;
  });
  window.addEventListener("pointerup", () => {
    arrastando = false;
    celularRolagem.classList.remove("arrastando");
  });
  // depois de arrastar, não abre o post em que o mouse foi solto
  celularRolagem.addEventListener("click", (e) => { if (moveu) { e.preventDefault(); moveu = false; } }, true);
  celularRolagem.addEventListener("dragstart", (e) => e.preventDefault());
  // o aviso "Arraste para explorar" some depois da primeira rolagem
  celularRolagem.addEventListener("scroll", () => { if (celularRolagem.scrollTop > 20) dica.classList.add("oculta"); }, { passive: true });
}

// Ano atual no rodapé
document.getElementById("ano").textContent = new Date().getFullYear();
