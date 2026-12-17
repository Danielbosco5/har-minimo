'use strict';

function categoria(mime) {
  const tipo = typeof mime === 'string' ? mime.split(';')[0].trim().toLowerCase() : '';
  if (tipo === 'application/json' || tipo.endsWith('+json')) return 'JSON';
  if (tipo === 'text/html') return 'HTML';
  if (tipo === 'text/css') return 'CSS';
  if (tipo === 'application/javascript' || tipo === 'text/javascript') return 'JavaScript';
  if (tipo.startsWith('image/')) return 'Imagem';
  if (tipo.startsWith('font/')) return 'Fonte';
  return 'Outros';
}

function estatisticas(itens) {
  const valido = n => Number.isFinite(n) && n >= 0 && n <= Number.MAX_SAFE_INTEGER;
  const tempos = itens.map(i => i.time).filter(valido).sort((a,b) => a - b);
  const tamanhos = itens.map(i => i.response?.content?.size).filter(valido);
  const meio = Math.floor(tempos.length / 2);
  const mediana = tempos.length % 2 ? tempos[meio] : (tempos[meio - 1] + tempos[meio]) / 2;
  return {
    requisicoes:itens.length,
    erros:itens.filter(i => {
      const codigo = i.response?.status;
      return Number.isInteger(codigo) && codigo >= 400 && codigo < 600;
    }).length,
    temposConhecidos:tempos.length,
    medianaMs:tempos.length ? Math.round(mediana) : null,
    p95Ms:tempos.length ? Math.round(tempos[Math.ceil(tempos.length * 0.95) - 1]) : null,
    tamanhosConhecidos:tamanhos.length,
    bytes:tamanhos.length ? tamanhos.reduce((s,v) => s + v,0) : null
  };
}

function resumir(har) {
  const itens = har?.log?.entries;
  if (!Array.isArray(itens) || !itens.length || itens.length > 100000) throw Error('Informe um HAR com 1 a 100 mil registros.');
  const grupos = new Map();
  for (const item of itens) {
    if (!item?.response || typeof item.response !== 'object' || Array.isArray(item.response)) throw Error('Registro HAR sem resposta válida.');
    const nome = categoria(item.response.content?.mimeType);
    if (!grupos.has(nome)) grupos.set(nome,[]);
    grupos.get(nome).push(item);
  }
  const tipos = [...grupos].map(([tipo,grupo]) => ({tipo,...estatisticas(grupo)}));
  return {geral:estatisticas(itens),tipos:tipos.sort((a,b) => b.requisicoes - a.requisicoes)};
}

if (typeof module !== 'undefined') module.exports = resumir;
