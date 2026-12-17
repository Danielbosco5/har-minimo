'use strict';

const porId = id => document.getElementById(id);
const exportar = porId('exportar');

function informar(mensagem, erro = false) {
  porId('status').textContent = mensagem;
  porId('status').classList.toggle('error', erro);
}

function salvar(blob, nome) {
  const link = document.createElement('a');
  link.download = nome;
  link.href = URL.createObjectURL(blob);
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 2000);
}

function abrir(botao, campo, carregar) {
  const seletor = porId(campo);
  porId(botao).onclick = () => seletor.click();
  seletor.onchange = async () => {
    const arquivos = Array.from(seletor.files);
    seletor.value = '';
    if (!arquivos.length) return;
    const ocupado = document.querySelector('main');
    ocupado.inert = true;
    const anterior = exportar.disabled;
    exportar.disabled = true;
    try {
      await carregar(arquivos);
    } catch (erro) {
      exportar.disabled = anterior;
      informar(erro.message + ' A tela ainda mostra os dados anteriores.', true);
    } finally {
      ocupado.inert = false;
    }
  };
}


function indicadores(valores) {
  porId('metricas').replaceChildren(...valores.map(([nome,valor]) => {
    const caixa = document.createElement('div');
    const chave = document.createElement('dt');
    const dado = document.createElement('dd');
    chave.textContent = nome;
    dado.textContent = valor;
    caixa.append(chave,dado);
    return caixa;
  }));
}

function tabela(linhas) {
  const corpo = porId('linhas');
  corpo.replaceChildren();
  for (const itens of linhas) {
    const linha = corpo.insertRow();
    for (const item of itens) {
      const celula = linha.insertCell();
      if (item instanceof Node) celula.append(item);
      else celula.textContent = item;
    }
  }
}

let relatorio;
const ms = n => n === null ? '—' : n.toLocaleString('pt-BR') + ' ms';

function mostrar(dados,origem) {
  const {geral,tipos} = dados;
  indicadores([['Requisições',geral.requisicoes],['P95',ms(geral.p95Ms)],['Respostas 4xx / 5xx',geral.erros]]);
  tabela(tipos.map(t => [t.tipo,t.requisicoes,ms(t.medianaMs),ms(t.p95Ms),t.erros,
    t.bytes === null ? '—' : t.bytes.toLocaleString('pt-BR') + ' B']));
  informar(origem + ' · ' + geral.temposConhecidos + ' tempos conhecidos');
  relatorio = dados;
  exportar.disabled = false;
}

function exemplo() {
  const formatos = ['application/json','image/png','text/css','text/html','text/javascript','font/woff2'];
  const entries = Array.from({length:48},(_,i) => ({
    time:42 + (i * 71) % 430,
    response:{status:i % 19 === 0 ? 404 : 200,content:{mimeType:formatos[i % 6],size:300 + i * 111}}
  }));
  mostrar(resumir({log:{entries}}),'Exemplo fictício');
}
abrir('abrir','arquivo',async ([arquivo]) => {
  if (arquivo.size > 20000000) throw Error('O limite é 20 MB.');
  let dados;
  try {
    dados = JSON.parse(await arquivo.text());
  } catch {
    throw Error('JSON inválido.');
  }
  mostrar(resumir(dados),'HAR processado');
});
porId('exemplo').onclick = exemplo;
exportar.onclick = () => salvar(new Blob([JSON.stringify(relatorio,null,2)],{type:'application/json'}),'resumo-har.json');
exemplo();
