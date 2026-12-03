/**
 * LEVE FIT | Code.gs  (VERSÃO DE REFERÊNCIA)
 * Recebe o cadastro da landing page e grava na planilha "LeveFit".
 *
 * ATENÇÃO: o Apps Script que você já implantou NÃO foi substituído. Este arquivo mostra o contrato
 * que o script.js envia. Se o seu doPost atual for diferente, ajuste buildPayload() e isSucesso()
 * no script.js (ou use este código como nova versão da MESMA implantação).
 *
 * Contrato (POST, corpo JSON em text/plain):
 *   { nome, telefone, origem, aceitePrivacidade, consentimentoNovidades, website, tempoPreenchimentoMs, chave }
 * Resposta: JSON { ok: true|false, duplicado?: true, message? }
 */

const CONFIG = {
  SPREADSHEET_ID: 'COLE_AQUI_O_ID_DA_PLANILHA', // trecho entre /d/ e /edit na URL da planilha LeveFit
  SHEET_NAME: 'Leads',
  TIMEZONE: 'America/Sao_Paulo',
  MIN_FILL_MS: 2500, // formulários preenchidos mais rápido que isso são tratados como robô
};
const HEADERS = ['Data e horário', 'Nome completo', 'Telefone', 'Origem do cadastro', 'Aceite do aviso de privacidade', 'Consentimento para receber novidades'];

function doGet() { return resposta({ ok: true, service: 'Leve Fit leads' }); }

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const d = lerCorpo(e);

    if (d.website) return resposta({ ok: true });                        // isca preenchida: finge sucesso, não grava
    if (Number(d.tempoPreenchimentoMs) < CONFIG.MIN_FILL_MS) return resposta({ ok: false, message: 'Envio rápido demais.' });

    const nome = String(d.nome || '').trim().replace(/\s+/g, ' ');
    const tel = String(d.telefone || '').replace(/\D/g, '');
    if (nome.split(' ').filter(p => p.length > 1).length < 2 || nome.length > 120) return resposta({ ok: false, message: 'Nome inválido.' });
    if (tel.length < 10 || tel.length > 11) return resposta({ ok: false, message: 'Telefone inválido.' });
    if (d.aceitePrivacidade !== 'Sim') return resposta({ ok: false, message: 'Aceite do aviso de privacidade obrigatório.' });

    // Anti-duplicidade: mesma chave de envio (nova tentativa) ou mesmo telefone já cadastrado
    const cache = CacheService.getScriptCache(), chave = 'k_' + String(d.chave || '').slice(0, 80);
    if (d.chave && cache.get(chave)) return resposta({ ok: true, duplicado: true });

    const sh = obterAba();
    const ultima = sh.getLastRow();
    if (ultima > 1) {
      const fones = sh.getRange(2, 3, ultima - 1, 1).getDisplayValues().flat().map(v => String(v).replace(/\D/g, ''));
      if (fones.indexOf(tel) !== -1) { if (d.chave) cache.put(chave, '1', 21600); return resposta({ ok: true, duplicado: true }); }
    }

    sh.appendRow([
      Utilities.formatDate(new Date(), CONFIG.TIMEZONE, 'dd/MM/yyyy HH:mm:ss'),
      nome,
      formatarTelefone(tel),
      String(d.origem || 'Landing page').slice(0, 100),
      'Sim',
      d.consentimentoNovidades === 'Sim' ? 'Sim' : 'Não',
    ]);
    SpreadsheetApp.flush();
    if (d.chave) cache.put(chave, '1', 21600);
    return resposta({ ok: true });
  } catch (err) {
    console.error(err);
    return resposta({ ok: false, message: 'Erro interno ao registrar.' });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

function lerCorpo(e) {
  if (e && e.postData && e.postData.contents) { try { return JSON.parse(e.postData.contents); } catch (_) {} }
  return (e && e.parameter) || {};
}

function obterAba() {
  if (!CONFIG.SPREADSHEET_ID || CONFIG.SPREADSHEET_ID.indexOf('COLE_AQUI') === 0) throw new Error('Configure SPREADSHEET_ID.');
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sh = ss.getSheetByName(CONFIG.SHEET_NAME) || ss.insertSheet(CONFIG.SHEET_NAME);
  if (sh.getLastRow() === 0) { sh.appendRow(HEADERS); sh.setFrozenRows(1); sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold'); }
  sh.getRange('C:C').setNumberFormat('@'); // telefone como texto
  return sh;
}

function formatarTelefone(d) {
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}

function resposta(obj) { return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON); }