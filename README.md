# HAR Mínimo

Transforme um arquivo HAR em um resumo de desempenho para compartilhar com a equipe.

*Turn a HAR archive into an aggregate performance summary without request bodies or URLs.*

[**Abrir demonstração**](https://danielbosco5.github.io/har-minimo/) · [Ver testes](teste.cjs) · [Outros projetos de segurança](https://github.com/Danielbosco5#pentest)

[![Interface do HAR Mínimo com dados fictícios](previa.png)](https://danielbosco5.github.io/har-minimo/)

## Como usar

1. Abra o HAR de uma sessão de teste ou experimente os 48 registros fictícios.
2. Compare as contagens, a mediana e o percentil 95 por categoria.
3. Baixe e revise o resumo JSON antes de anexá-lo ao relatório.

A ferramenta constrói um objeto novo com categorias fixas, totais e estatísticas. O JSON agregado serve para comparar desempenho. Ele descarta os detalhes necessários para reproduzir a sessão. Mesmo os totais podem conter informações internas sobre o volume de tráfego.

## Critérios de cálculo

O tempo vem de `entry.time` em milissegundos e o tamanho de `response.content.size` em bytes. A mediana usa a média dos dois valores centrais em séries pares. O P95 usa o método de posto superior. Os dois tempos são arredondados ao milissegundo. Valores negativos e ausentes ficam fora desses cálculos. O relatório informa quantas medidas estavam disponíveis.

O limite de importação é 20 MB e 100 mil registros. [Referência do painel de rede do Chrome](https://developer.chrome.com/docs/devtools/network/reference/).

## Executar localmente

Baixe o repositório e abra `index.html` em uma versão atual do Chrome ou Edge. Todos os recursos da aplicação estão nesta pasta. Os dados da sessão ficam na memória da aba.

Para executar os testes do motor com Node.js 20 ou mais recente, rode `node --test teste.cjs` na raiz do projeto.
