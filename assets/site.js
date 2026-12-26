'use strict';

/* Demonstração: dois aplicativos, um servidor que pode ser desligado.
   Tudo acontece no navegador; nada é enviado a lugar nenhum. */

const ANOTACOES_INICIAIS = ['Comprar mudas de ingá', 'Regar a linha 3'];
const NOVAS = ['Foto do pé de baru', 'Ligar para o vizinho', 'Medir a sombra do ipê', 'Separar sementes'];

const estado = {
  ligado: true,
  comum: ANOTACOES_INICIAIS.slice(),
  soberano: ANOTACOES_INICIAIS.map(texto => ({ texto, pendente: false })),
  proxima: 0,
};

const $ = id => document.getElementById(id);
const chave = $('chave');
const telaComum = $('tela-comum');
const telaSoberano = $('tela-soberano');
const nota = $('nota-demo');

function item(texto, etiqueta, pendente) {
  const li = document.createElement('li');
  const span = document.createElement('span');
  span.textContent = texto;
  li.append(span);
  if (etiqueta) {
    const e = document.createElement('span');
    e.className = 'etiqueta' + (pendente ? ' pendente' : '');
    e.textContent = etiqueta;
    li.append(e);
  }
  return li;
}

function faixa(texto, ok) {
  const p = document.createElement('p');
  p.className = 'faixa' + (ok ? ' ok' : '');
  p.textContent = texto;
  return p;
}

function desenhar() {
  telaComum.replaceChildren();
  if (estado.ligado) {
    const ul = document.createElement('ul');
    estado.comum.forEach(t => ul.append(item(t)));
    telaComum.append(ul);
  } else {
    const p = document.createElement('p');
    p.className = 'vazio';
    const g = document.createElement('span');
    g.className = 'giro';
    g.setAttribute('aria-hidden', 'true');
    p.append(g, 'Sem conexão. Tentando de novo…');
    telaComum.append(p);
  }

  telaSoberano.replaceChildren();
  const pend = estado.soberano.filter(a => a.pendente).length;
  telaSoberano.append(estado.ligado
    ? faixa('Servidor disponível · tudo sincronizado', true)
    : faixa(`Servidor indisponível · ${pend} ${pend === 1 ? 'pendente' : 'pendentes'}`, false));
  const ul = document.createElement('ul');
  estado.soberano.forEach(a => ul.append(item(a.texto, a.pendente ? 'pendente' : 'salvo', a.pendente)));
  telaSoberano.append(ul);

  $('anotar-comum').disabled = !estado.ligado;
  chave.setAttribute('aria-checked', String(estado.ligado));
  $('chave-rotulo').textContent = estado.ligado ? 'Servidor ligado' : 'Servidor desligado';
}

function anotar(quem) {
  const texto = NOVAS[estado.proxima++ % NOVAS.length];
  if (quem === 'comum') {
    if (!estado.ligado) { nota.textContent = 'O app comum não deixa anotar: precisa do servidor.'; return; }
    estado.comum.push(texto);
    nota.textContent = '';
  } else {
    estado.soberano.push({ texto, pendente: !estado.ligado });
    nota.textContent = estado.ligado
      ? 'Anotação salva e enviada.'
      : 'Anotação salva no seu aparelho. Vai ao servidor quando ele voltar.';
  }
  desenhar();
}

chave.addEventListener('click', () => {
  estado.ligado = !estado.ligado;
  if (estado.ligado) {
    const pend = estado.soberano.filter(a => a.pendente);
    pend.forEach(a => { a.pendente = false; });
    nota.textContent = pend.length
      ? `Servidor de volta: ${pend.length} ${pend.length === 1 ? 'anotação foi enviada' : 'anotações foram enviadas'} sem perder nada.`
      : 'Servidor de volta.';
  } else {
    nota.textContent = 'Servidor desligado. Repare no que cada app ainda mostra.';
  }
  desenhar();
});
$('anotar-comum').addEventListener('click', () => anotar('comum'));
$('anotar-soberano').addEventListener('click', () => anotar('soberano'));
desenhar();

/* Teste das seis perguntas */
const caixas = Array.from(document.querySelectorAll('#teste-form input[type=checkbox]'));
const resultado = $('resultado');
const faixas = [
  'Marque as perguntas acima.',
  'Esse aplicativo depende quase todo de quem o opera. Vale perguntar o que dá para levar embora.',
  'Esse aplicativo depende quase todo de quem o opera. Vale perguntar o que dá para levar embora.',
  'Tem boas partes, mas ainda deixa muita coisa na mão do servidor.',
  'Tem boas partes, mas ainda deixa muita coisa na mão do servidor.',
  'Quase lá. Pergunte pelo que falta.',
  'Seu app cumpre o que o guia pede nessas seis perguntas. Agora prove com os ensaios de conformidade.',
];
function pontuar() {
  const n = caixas.filter(c => c.checked).length;
  resultado.textContent = n === 0 ? faixas[0] : `${n} de ${caixas.length}. ${faixas[n]}`;
}
caixas.forEach(c => c.addEventListener('change', pontuar));
pontuar();

/* Copiar texto para compartilhar */
const botaoCopiar = $('copiar');
const status = $('status-copia');
botaoCopiar.addEventListener('click', async () => {
  const texto = `${botaoCopiar.dataset.texto} ${location.href.split('#')[0]}`;
  try {
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      await navigator.share({ text: texto });
      status.textContent = 'Obrigado por compartilhar!';
    } else {
      await navigator.clipboard.writeText(texto);
      status.textContent = 'Texto copiado. Cole onde quiser compartilhar.';
    }
  } catch (e) {
    if (e && e.name === 'AbortError') { status.textContent = ''; return; }
    status.textContent = 'Não consegui copiar. Selecione o endereço da página e copie à mão.';
  }
});
