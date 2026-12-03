/* ===== LEVE FIT | script.js =====
   Tudo que é editável fica no bloco CONFIG logo abaixo. */
'use strict';

const CONFIG = {
  // URL do App da Web do Google Apps Script (termina em /exec)
  ENDPOINT: 'https://script.google.com/macros/s/AKfycby0YFKJiCAz28KzfydDbk-GgURaPJgs7ExD_bQNVhYSbKhy6Zbt0mOFyY6TjsfGm5kc/exec',
  ORIGEM: 'Landing page Leve Fit - e-book',

  // Onde o PDF pode estar. O primeiro caminho que existir é usado.
  PDF_CANDIDATOS: ['assets/ebook-levefit.pdf', 'ebook-levefit.pdf'],
  // Nome do arquivo quando a pessoa baixar
  NOME_PDF: 'ebook-levefit.pdf',

  TIMEOUT_MS: 20000,
  WHATSAPP_URL: '',
};

// Contatos
const CONTATO = {
  telefone: '',
  whatsapp: CONFIG.WHATSAPP_URL,
  instagram: ''
};

// Categorias
const CATEGORIAS = [
  'Marmitas saudáveis',
  'Refeições prontas',
  'Saladas',
  'Sucos naturais',
  'Vitaminas',
  'Lanches',
  'Sobremesas'
];

// Produtos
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


/* ---------- Fotos ausentes ---------- */

function marcarImagensOpcionais() {
  document.querySelectorAll('img[data-optional]').forEach((img) => {
    const vazio = () => {
      const slot = img.closest('.slot');
      if (slot) slot.classList.add('is-empty');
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

// Campos opcionais: só funcionam se existirem no HTML
const elEmail = $('#email');
const elCaptcha = $('#captcha');
const elPergunta = $('#pergunta');

const elStatus = $('#status');
const btnEnviar = $('#enviar');

const abertoEm = Date.now();

let enviando = false;


/* ---------- Captcha de soma (opcional) ---------- */

const capA = Math.floor(Math.random() * 9) + 1;
const capB = Math.floor(Math.random() * 9) + 1;

if (elPergunta) {
  elPergunta.textContent = `Quanto é ${capA} + ${capB}?`;
}


/* ---------- Máscara do telefone: (00) 00000-0000 ---------- */

elTel.addEventListener('input', () => {
  let v = elTel.value.replace(/\D/g, '').slice(0, 11);

  if (v.length > 10) v = `(${v.slice(0, 2)}) ${v.slice(2, 7)}-${v.slice(7)}`;
  else if (v.length > 6) v = `(${v.slice(0, 2)}) ${v.slice(2, 6)}-${v.slice(6)}`;
  else if (v.length > 2) v = `(${v.slice(0, 2)}) ${v.slice(2)}`;
  else if (v.length > 0) v = `(${v}`;

  elTel.value = v;
});


/* ---------- Validações ---------- */

const DDDS = new Set(
  '11 12 13 14 15 16 17 18 19 21 22 24 27 28 31 32 33 34 35 37 38 41 42 43 44 45 46 47 48 49 51 53 54 55 61 62 63 64 65 66 67 68 69 71 73 74 75 77 79 81 82 83 84 85 86 87 88 89 91 92 93 94 95 96 97 98 99'.split(' ')
);

function erroNome(v) {
  const t = v.trim().replace(/\s+/g, ' ');

  if (!t) return 'Informe seu nome completo.';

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

  if (!d) return 'Informe seu telefone com DDD.';
  if (d.length < 10) return 'Telefone incompleto. Use DDD + número.';
  if (!DDDS.has(d.slice(0, 2))) return 'DDD inválido.';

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
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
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

  if (a || b || c) return false;

  // Campos opcionais (só se existirem no HTML)
  if (elEmail && elEmail.value.trim() &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(elEmail.value.trim())) {
    setStatus('E-mail inválido.', true);
    return false;
  }

  if (elCaptcha && Number(elCaptcha.value) !== capA + capB) {
    setStatus('A soma está incorreta. Tente novamente.', true);
    return false;
  }

  return true;
}

elNome.addEventListener('blur', () => {
  mostrarErro(elNome, $('#nome-err'), erroNome(elNome.value));
});

elTel.addEventListener('blur', () => {
  mostrarErro(elTel, $('#tel-err'), erroTel(elTel.value));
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


/* ---------- Chave contra cadastros duplicados ---------- */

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
        typeof crypto !== 'undefined' && crypto.randomUUID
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


/* ---------- Dados enviados ao Google Sheets ----------
   O telefone vai com DOIS nomes ("whatsapp" e "telefone"), para funcionar
   tanto com o Apps Script antigo (que lê "whatsapp") quanto com o novo. */

function buildPayload() {
  const tel = elTel.value.trim();

  return {
    nome: elNome.value.trim().replace(/\s+/g, ' '),
    email: elEmail ? elEmail.value.trim() : '',
    whatsapp: tel,
    telefone: tel,

    origem: CONFIG.ORIGEM,
    aceitePrivacidade: elPriv.checked ? 'Sim' : 'Não',
    consentimentoNovidades: $('#novidades').checked ? 'Sim' : 'Não',

    website: form.querySelector('[name="website"]').value,
    tempoPreenchimentoMs: Date.now() - abertoEm,
    chave: chaveDe(elNome.value, elTel.value),
  };
}


/* ---------- Como entender a resposta do Apps Script ----------
   Aceita JSON ({ok:true}, {success:true}, {status:"success"}, {result:"success"})
   ou texto simples ("OK"). Só é erro se a resposta disser que deu erro. */

function interpretarResposta(texto) {
  let json = null;

  try { json = JSON.parse(texto); } catch (_) {}

  if (json && typeof json === 'object') {
    const st = String(json.status || json.result || json.resultado || '').toLowerCase();

    const falhou =
      json.ok === false ||
      json.success === false ||
      json.sucesso === false ||
      /^(error|erro|fail|falha)/.test(st) ||
      !!json.error ||
      !!json.erro;

    return falhou
      ? { ok: false, msg: json.message || json.error || json.erro || 'Cadastro não confirmado.' }
      : { ok: true };
  }

  // Página de erro do Google (HTML) ou texto dizendo que falhou
  if (/<html|<!doctype|exception|exceção|erro|error/i.test(texto)) {
    return { ok: false, msg: 'O servidor respondeu com erro.' };
  }

  return { ok: true };
}


/* ---------- Envio para o Google Sheets ---------- */

async function enviarAoSheets(payload) {
  const ctl = new AbortController();

  const t = setTimeout(
    () => ctl.abort(),
    CONFIG.TIMEOUT_MS
  );

  try {
    const resp = await fetch(CONFIG.ENDPOINT, {
      method: 'POST',

      // text/plain evita o bloqueio de CORS (não precisa de "preflight")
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
    const r = interpretarResposta(texto);

    if (!r.ok) {
      throw new Error(r.msg);
    }

    return r;

  } finally {
    clearTimeout(t);
  }
}


/* ---------- Descobrir onde está o PDF ----------
   Testa cada caminho de PDF_CANDIDATOS. Se o site responder mas o arquivo
   não existir em nenhum, devolve null. Se não der para testar (ex.: abrindo
   o arquivo direto no computador), usa o primeiro caminho. */

async function resolverPdf() {
  let servidorRespondeu = false;

  for (const url of CONFIG.PDF_CANDIDATOS) {
    try {
      const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });

      servidorRespondeu = true;

      const tipo = r.headers.get('content-type') || '';

      if (r.ok && !/text\/html/i.test(tipo)) {
        return url;
      }
    } catch (_) {}
  }

  return servidorRespondeu ? null : CONFIG.PDF_CANDIDATOS[0];
}


/* ---------- Liberar o download do PDF ---------- */

function liberarDownload(url) {
  const a = $('#baixar');

  if (!url) {
    // Cadastro confirmado, mas o arquivo não foi encontrado no site
    $('.ok-title').textContent =
      'Cadastro confirmado! Não encontramos o arquivo do e-book no site agora. Fale com a Leve Fit para receber o seu guia.';
    a.hidden = true;
    return;
  }

  a.href = url;
  a.setAttribute('download', CONFIG.NOME_PDF);

  // Em celulares que não baixam direto, abre o PDF em outra aba
  a.target = '_blank';
  a.rel = 'noopener';

  a.hidden = false;
}


/* ---------- Envio do formulário ---------- */

form.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (enviando || !validar()) {
    return;
  }

  // Campo isca: se veio preenchido é robô. Finge sucesso, não envia e não libera o PDF.
  if (form.querySelector('[name="website"]').value) {
    form.hidden = true;
    $('#sucesso').hidden = false;
    return;
  }

  setStatus('');
  setCarregando(true);

  try {
    await enviarAoSheets(buildPayload());

    // Só depois da confirmação do cadastro o PDF é liberado
    liberarDownload(await resolverPdf());

    form.hidden = true;
    $('#sucesso').hidden = false;

    if (!$('#baixar').hidden) $('#baixar').focus();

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
  $('#ano').textContent = new Date().getFullYear();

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

  // Política de privacidade
  document.querySelectorAll('[data-open]').forEach((b) => {
    b.addEventListener('click', () => {
      document.getElementById(b.dataset.open).showModal();
    });
  });

  // Animações de entrada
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