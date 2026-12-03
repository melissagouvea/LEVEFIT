/* ===== LEVE FIT | script.js =====
   Tudo que é editável fica no bloco CONFIG logo abaixo. */
'use strict';

const CONFIG = {
  // Endpoint do Google Apps Script já implantado
  ENDPOINT: 'https://script.google.com/macros/s/AKfycby0YFKJiCAz28KzfydDbk-GgURaPJgs7ExD_bQNVhYSbKhy6Zbt0mOFyY6TjsfGm5kc/exec',
  ORIGEM: 'Landing page Leve Fit - e-book',
  PDF: 'assets/ebook-levefit.pdf',
  TIMEOUT_MS: 20000,

  // Deixe '' até ter o link oficial.
  // Ex.: 'https://wa.me/55DDDNUMERO?text=Ol%C3%A1!'
  WHATSAPP_URL: '',
};

// Contatos (deixe '' o que ainda não existir)
const CONTATO = {
  telefone: '',
  whatsapp: CONFIG.WHATSAPP_URL,
  instagram: ''
  // Ex.: https://instagram.com/seuperfil
};

// Vitrine: edite, adicione ou remova itens.
// Imagem: coloque o arquivo na pasta assets.
const CATEGORIAS = [
  'Marmitas saudáveis',
  'Refeições prontas',
  'Saladas',
  'Sucos naturais',
  'Vitaminas',
  'Lanches',
  'Sobremesas'
];

const PRODUTOS = [
  {
    nome: 'Salada Tropical',
    categoria: 'Saladas',
    descricao: 'Mix de folhas, manga, castanhas e molho cítrico. (350g)',
    imagem: 'assets/produto-01.png'
  },
  {
    nome: 'Frango & Fit',
    categoria: 'Marmitas',
    descricao: 'Frango grelhado, arroz integral e legumes. (400g)',
    imagem: 'assets/produto-02.png'
  },
  {
    nome: 'Sanduíche Natural',
    categoria: 'Lanche',
    descricao: 'Pão integral, peito de peru, ricota e cenoura. (1 unidade)',
    imagem: 'assets/produto-03.png'
  },
  {
    nome: 'Laranja com Acerola',
    categoria: 'Sucos naturais',
    descricao: 'Laranja espremida na hora com acerola. Rico em vitamina C. (400ml)',
    imagem: 'assets/produto-04.png'
  },
  {
    nome: 'Salada de Frutas',
    categoria: 'Sobremesa',
    descricao: 'Frutas da estação picadas na hora, com toque de hortelã. (250 g)',
    imagem: 'assets/produto-05.png'
  },
  {
    nome: 'Brownie Fit',
    categoria: 'Sobremesas',
    descricao: 'Brownie de cacau 70% com farinha de amêndoas. (1 unidade)',
    imagem: 'assets/produto-06.png'
  },
];

const $ = (s, r = document) => r.querySelector(s);

const esc = (t) => String(t).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[c]));


/* ---------- Fotos ausentes viram espaço reservado ---------- */

function marcarImagensOpcionais() {
  document.querySelectorAll('img[data-optional]').forEach((img) => {

    const vazio = () => {
      const slot = img.closest('.slot');

      if (slot) {
        slot.classList.add('is-empty');
      }
    };

    img.addEventListener('error', vazio);

    if (img.complete && img.naturalWidth === 0) {
      vazio();
    }
  });
}


/* ---------- Vitrine de produtos ---------- */

function montarVitrine() {

  $('#categorias').innerHTML = CATEGORIAS
    .map((c) => `<span>${esc(c)}</span>`)
    .join('');

  $('#vitrine').innerHTML = PRODUTOS.map((p) => `
    <article class="prod reveal">
      <figure class="slot" data-label="Foto do produto — salve em ${esc(p.imagem)}">
        <img data-optional src="${esc(p.imagem)}" alt="${esc(p.nome)}" loading="lazy">
      </figure>

      <div class="prod__body">
        <span class="tag">${esc(p.categoria)}</span>
        <h3>${esc(p.nome)}</h3>
        <p>${esc(p.descricao)}</p>
      </div>
    </article>
  `).join('');
}


/* ---------- Contatos do rodapé ---------- */

function montarContatos() {

  const c = CONTATO;

  const vazio = (t) => `<li><em>${t}: a informar</em></li>`;

  $('#contatos').innerHTML = [

    // Como a Leve Fit é fictícia, não apresenta endereço físico.
    '<li><em>Localização: marca fictícia, sem endereço físico.</em></li>',

    c.telefone
      ? `<li>Telefone: <a href="tel:${esc(c.telefone.replace(/\D/g, ''))}">${esc(c.telefone)}</a></li>`
      : vazio('Telefone'),

    c.whatsapp
      ? `<li><a href="${esc(c.whatsapp)}" target="_blank" rel="noopener">WhatsApp</a></li>`
      : vazio('WhatsApp'),

    c.instagram
      ? `<li><a href="${esc(c.instagram)}" target="_blank" rel="noopener">Instagram</a></li>`
      : vazio('Instagram'),

  ].join('');
}


/* ---------- WhatsApp flutuante ---------- */

function configurarWhatsApp() {

  const url = CONFIG.WHATSAPP_URL;
  const wa = $('#wa');

  // O botão flutuante só aparece quando houver um link configurado.
  if (url) {
    wa.href = url;
    wa.hidden = false;
  } else {
    wa.hidden = true;
  }
}


/* ---------- Formulário ---------- */

const form = $('#leadForm');
const elNome = $('#nome');
const elTel = $('#telefone');
const elPriv = $('#privacidade');

const elStatus = $('#status');
const btnEnviar = $('#enviar');

const abertoEm = Date.now();

let enviando = false;


// Máscara (99) 99999-9999 / (99) 9999-9999

elTel.addEventListener('input', () => {

  const d = elTel.value.replace(/\D/g, '').slice(0, 11);

  elTel.value = d.length > 10
    ? d.replace(/^(\d{2})(\d{5})(\d{4})$/, '($1) $2-$3')

    : d.length > 6
      ? d.replace(/^(\d{2})(\d{4})(\d{0,4})$/, '($1) $2-$3')

      : d.length > 2
        ? d.replace(/^(\d{2})(\d{0,5})$/, '($1) $2')

        : d.replace(/^(\d*)$/, '$1');

});


/* ---------- Validação do telefone ---------- */

const DDDS = new Set(
  '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ')
);


function erroNome(v) {

  const t = v.trim().replace(/\s+/g, ' ');

  if (!t) {
    return 'Informe seu nome completo.';
  }

  if (!/^[A-Za-zÀ-ÿ'´`^~.\- ]+$/.test(t)) {
    return 'Use apenas letras no nome.';
  }

  const partes = t.split(' ').filter((p) => p.length > 1);

  return partes.length < 2
    ? 'Digite nome e sobrenome.'
    : '';
}


function erroTel(v) {

  const d = v.replace(/\D/g, '');

  if (!d) {
    return 'Informe seu telefone com DDD.';
  }

  if (d.length < 10) {
    return 'Telefone incompleto. Use DDD + número.';
  }

  if (!DDDS.has(d.slice(0, 2))) {
    return 'DDD inválido.';
  }

  if (d.length === 11 && d[2] !== '9') {
    return 'Celular com 11 dígitos deve começar com 9 após o DDD.';
  }

  if (/^(\d)\1+$/.test(d.slice(2))) {
    return 'Número inválido.';
  }

  return '';
}


function mostrarErro(el, errEl, msg) {

  errEl.textContent = msg;

  el.setAttribute(
    'aria-invalid',
    msg ? 'true' : 'false'
  );

}


function validar() {

  const a = erroNome(elNome.value);
  const b = erroTel(elTel.value);

  const c = elPriv.checked
    ? ''
    : 'Para receber o e-book, aceite o aviso de privacidade.';

  mostrarErro(elNome, $('#nome-err'), a);
  mostrarErro(elTel, $('#tel-err'), b);

  $('#priv-err').textContent = c;

  (a ? elNome : b ? elTel : c ? elPriv : null)?.focus();

  return !(a || b || c);
}


elNome.addEventListener('blur', () => {

  mostrarErro(
    elNome,
    $('#nome-err'),
    erroNome(elNome.value)
  );

});


elTel.addEventListener('blur', () => {

  mostrarErro(
    elTel,
    $('#tel-err'),
    erroTel(elTel.value)
  );

});


/* ---------- Mensagens e carregamento ---------- */

function setStatus(msg, erro = false) {

  elStatus.textContent = msg;

  elStatus.classList.toggle('is-err', erro);

}


function setCarregando(on) {

  enviando = on;

  btnEnviar.disabled = on;

  $('.spin', btnEnviar).hidden = !on;

  $('.lbl', btnEnviar).textContent = on
    ? 'Enviando…'
    : 'Quero meu e-book gratuito!';

}


/* ---------- Chave para evitar cadastros duplicados ---------- */

/*
  A mesma chave é reutilizada nas novas tentativas do mesmo cadastro.
  Assim, uma falha de rede seguida de "tentar de novo"
  não cria uma linha duplicada na planilha.
*/

function chaveDe(nome, tel) {

  const base = `${nome.trim().toLowerCase()}|${tel.replace(/\D/g, '')}`;

  let k = null;

  try {
    k = JSON.parse(sessionStorage.getItem('lf_key') || 'null');
  } catch (_) {}

  if (!k || k.base !== base) {

    k = {
      base,
      id: (
        crypto.randomUUID
          ? crypto.randomUUID()
          : String(Date.now()) + Math.random().toString(16).slice(2)
      )
    };

    try {
      sessionStorage.setItem('lf_key', JSON.stringify(k));
    } catch (_) {}

  }

  return k.id;
}


/* ---------- Contrato com o Google Apps Script ---------- */

/*
  buildPayload(): corpo enviado ao doPost(e).
  isSucesso(): como interpretar a resposta.

  Se o doPost implantado esperar outros nomes de campo,
  ajuste SOMENTE estas duas funções.
*/

function buildPayload() {

  return {

    nome: elNome.value.trim().replace(/\s+/g, ' '),

    telefone: elTel.value.trim(),

    origem: CONFIG.ORIGEM,

    aceitePrivacidade: elPriv.checked ? 'Sim' : 'Não',

    consentimentoNovidades: $('#novidades').checked ? 'Sim' : 'Não',

    website: form.website.value,

    tempoPreenchimentoMs: Date.now() - abertoEm,

    chave: chaveDe(elNome.value, elTel.value),

  };

}


const isSucesso = (r) => {

  return r && (
    r.ok === true ||
    r.success === true ||
    r.status === 'success'
  );

};


/* ---------- Envio para o Google Sheets ---------- */

async function enviarAoSheets(payload) {

  const ctl = new AbortController();

  const t = setTimeout(
    () => ctl.abort(),
    CONFIG.TIMEOUT_MS
  );

  try {

    // text/plain evita o preflight CORS,
    // que o Apps Script não responde.

    const resp = await fetch(CONFIG.ENDPOINT, {

      method: 'POST',

      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },

      body: JSON.stringify(payload),

      signal: ctl.signal,

      redirect: 'follow',

    });


    if (!resp.ok) {
      throw new Error('HTTP ' + resp.status);
    }


    const texto = await resp.text();

    let json;

    try {
      json = JSON.parse(texto);
    } catch (_) {
      throw new Error('Resposta inesperada do servidor.');
    }


    if (!isSucesso(json)) {

      throw new Error(
        json && (json.message || json.error)
          || 'Cadastro não confirmado.'
      );

    }

    return json;

  } finally {

    clearTimeout(t);

  }

}


/* ---------- Evento de envio do formulário ---------- */

form.addEventListener('submit', async (e) => {

  e.preventDefault();

  if (enviando || !validar()) {
    return;
  }

  setStatus('');

  setCarregando(true);

  try {

    await enviarAoSheets(buildPayload());

    // Só agora o link do PDF é colocado na página.

    const a = $('#baixar');

    a.href = CONFIG.PDF;

    form.hidden = true;

    $('#sucesso').hidden = false;

    a.focus();

    try {
      sessionStorage.removeItem('lf_key');
    } catch (_) {}


  } catch (err) {

    const rede =
      err.name === 'AbortError' ||
      err instanceof TypeError;

    setStatus(

      rede
        ? 'Não conseguimos confirmar seu cadastro (conexão lenta ou instável). Toque em “Quero meu e-book gratuito!” para tentar de novo; seu cadastro não será duplicado.'

        : 'Não foi possível concluir o cadastro agora. Tente novamente em instantes.',

      true

    );

    console.error('[Leve Fit] falha no cadastro:', err);

  } finally {

    setCarregando(false);

  }

});


/* ---------- Extras da página ---------- */

function extras() {

  // Atualiza o ano do rodapé.

  $('#ano').textContent = new Date().getFullYear();


  // Botão de voltar ao topo.

  const top = $('#totop');

  addEventListener('scroll', () => {

    top.hidden = scrollY < 600;

  }, { passive: true });


  top.addEventListener('click', () => {

    scrollTo({
      top: 0,
      behavior: 'smooth'
    });

  });


  // Abre a janela de política de privacidade.

  document.querySelectorAll('[data-open]').forEach((b) => {

    b.addEventListener('click', () => {

      document.getElementById(b.dataset.open).showModal();

    });

  });


  // Animação de entrada das seções.

  const io = 'IntersectionObserver' in window

    ? new IntersectionObserver(

        (es) => es.forEach((en) => {

          if (en.isIntersecting) {

            en.target.classList.add('in');

            io.unobserve(en.target);

          }

        }),

        { threshold: .12 }

      )

    : null;


  document.querySelectorAll('.reveal').forEach((el) => {

    if (io) {
      io.observe(el);
    } else {
      el.classList.add('in');
    }

  });

}


/* ---------- Inicialização ---------- */

montarVitrine();

montarContatos();

configurarWhatsApp();

marcarImagensOpcionais();

extras();