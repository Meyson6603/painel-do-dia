let contadorConsultas = 0;
let contadorConselhos = 0;
let moedaSelecionada = 'USD';
let cidadeAtual = 'Goiânia';
let nomeAtualIbge = 'Maria';
let ultimoConselho = '';
let graficoCotacoes = null;
let graficoNomes = null;
let historicoMoeda = [];
let dadosNomeSalvo = null;
let cotacoesSalvas = null;
let racasCarregadas = false;

let apiCotacoesOk = false;
let apiClimaOk = false;
let apiIbgeOk = false;
let apiBrasilOk = false;
let apiConselhoOk = false;
let apiCachorroOk = false;

const botaoTema = document.getElementById('botao-alternar-tema');
const botaoAtualizarTudo = document.getElementById('botao-atualizar-tudo');
const bolinhaStatus = document.getElementById('bolinha-status');
const textoStatusApis = document.getElementById('status-apis');
const textoHorario = document.getElementById('horario-atualizacao');
const textoContadorConsultas = document.getElementById('contador-consultas');

const resumoDolar = document.getElementById('resumo-dolar');
const resumoDolarVariacao = document.getElementById('resumo-dolar-variacao');
const resumoCidade = document.getElementById('resumo-cidade');
const resumoTemperatura = document.getElementById('resumo-temperatura');
const resumoCondicao = document.getElementById('resumo-condicao');
const resumoFeriado = document.getElementById('resumo-feriado');
const resumoFeriadoDias = document.getElementById('resumo-feriado-dias');

const botaoMoedaUsd = document.getElementById('botao-moeda-usd');
const botaoMoedaEur = document.getElementById('botao-moeda-eur');
const botaoMoedaBtc = document.getElementById('botao-moeda-btc');
const listaCotacoes = document.getElementById('lista-cotacoes');
const areaGraficoCotacoes = document.getElementById('container-grafico-cotacoes');
const canvasCotacoes = document.getElementById('grafico-cotacoes');
const campoValorReais = document.getElementById('campo-valor-reais');
const textoResultadoConversao = document.getElementById('resultado-conversao');
const caixaErroCotacoes = document.getElementById('erro-cotacoes');

const formularioClima = document.getElementById('formulario-clima');
const campoCidade = document.getElementById('campo-cidade');
const conteudoClima = document.getElementById('conteudo-clima');

const formularioNome = document.getElementById('formulario-nome');
const campoNomeIbge = document.getElementById('campo-nome-ibge');
const botoesSugestoesNomes = document.querySelectorAll('#sugestoes-nomes .chip-sugestao');
const resumoNomeIbge = document.getElementById('resumo-nome-ibge');
const areaGraficoNomes = document.getElementById('container-grafico-nomes');
const canvasNomes = document.getElementById('grafico-nomes');
const caixaErroIbge = document.getElementById('erro-ibge');

const abaCep = document.getElementById('aba-cep');
const abaFeriados = document.getElementById('aba-feriados');
const painelCep = document.getElementById('painel-cep');
const painelFeriados = document.getElementById('painel-feriados');
const formularioCep = document.getElementById('formulario-cep');
const campoCep = document.getElementById('campo-cep');
const resultadoCep = document.getElementById('resultado-cep');
const listaFeriados = document.getElementById('lista-feriados');

const conteudoConselho = document.getElementById('conteudo-conselho');
const textoContadorConselhos = document.getElementById('contador-conselhos');
const botaoNovoConselho = document.getElementById('botao-novo-conselho');
const botaoCopiarConselho = document.getElementById('botao-copiar-conselho');

const seletorRaca = document.getElementById('seletor-raca');
const botaoNovoCachorro = document.getElementById('botao-novo-cachorro');
const conteudoCachorro = document.getElementById('conteudo-cachorro');

const areaNotificacoes = document.getElementById('area-notificacoes');

function atualizarStatusCabecalho() {
  let quantidadeOnline = 0;
  if (apiCotacoesOk) quantidadeOnline++;
  if (apiClimaOk) quantidadeOnline++;
  if (apiIbgeOk) quantidadeOnline++;
  if (apiBrasilOk) quantidadeOnline++;
  if (apiConselhoOk) quantidadeOnline++;
  if (apiCachorroOk) quantidadeOnline++;

  textoStatusApis.textContent = quantidadeOnline + '/6 APIs online';

  bolinhaStatus.classList.remove('online');
  bolinhaStatus.classList.remove('alerta');
  if (quantidadeOnline === 6) {
    bolinhaStatus.classList.add('online');
  } else if (quantidadeOnline > 0) {
    bolinhaStatus.classList.add('alerta');
  }

  let agora = new Date();
  let hora = String(agora.getHours()).padStart(2, '0');
  let minuto = String(agora.getMinutes()).padStart(2, '0');
  textoHorario.textContent = hora + ':' + minuto;
}

function somarConsulta() {
  contadorConsultas = contadorConsultas + 1;
  textoContadorConsultas.textContent = contadorConsultas;
  atualizarStatusCabecalho();
}

function formatarReais(valor, casas) {
  let numero = Number(valor);
  if (isNaN(numero)) {
    return '--';
  }
  return numero.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  });
}

function mostrarAviso(mensagem, ehErro) {
  let aviso = document.createElement('div');
  aviso.className = 'notificacao';
  if (ehErro) {
    aviso.className = 'notificacao erro';
  }
  aviso.textContent = mensagem;
  areaNotificacoes.appendChild(aviso);

  setTimeout(function () {
    aviso.remove();
  }, 2800);
}

function alternarTema() {
  let temaAtual = document.documentElement.getAttribute('data-tema');

  if (temaAtual === 'escuro') {
    document.documentElement.removeAttribute('data-tema');
    localStorage.setItem('tema-painel', 'claro');
    mostrarAviso('Modo claro ativado', false);
  } else {
    document.documentElement.setAttribute('data-tema', 'escuro');
    localStorage.setItem('tema-painel', 'escuro');
    mostrarAviso('Modo escuro ativado', false);
  }

  if (historicoMoeda.length > 0) {
    desenharGraficoCotacoes(historicoMoeda);
  }
  if (dadosNomeSalvo !== null) {
    desenharGraficoNomes(dadosNomeSalvo);
  }
}

function pegarTextoClima(codigo) {
  if (codigo === 0) return 'Céu limpo';
  if (codigo === 1) return 'Predomínio de sol';
  if (codigo === 2) return 'Parcialmente nublado';
  if (codigo === 3) return 'Nublado';
  if (codigo === 45 || codigo === 48) return 'Neblina';
  if (codigo === 51 || codigo === 53 || codigo === 55) return 'Garoa';
  if (codigo === 61) return 'Chuva leve';
  if (codigo === 63) return 'Chuva moderada';
  if (codigo === 65) return 'Chuva forte';
  if (codigo === 71) return 'Neve leve';
  if (codigo === 80 || codigo === 81) return 'Pancadas de chuva';
  if (codigo === 82 || codigo === 95 || codigo === 96 || codigo === 99) return 'Tempestade';
  return 'Tempo variável';
}

function pegarIconeClima(codigo) {
  if (codigo === 0 || codigo === 1) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path></svg>';
  }
  if (codigo === 2) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.947 12.65a4 4 0 0 0-5.925-4.128"></path><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"></path></svg>';
  }
  if (codigo === 51 || codigo === 53 || codigo === 55 || codigo === 61 || codigo === 63 || codigo === 65 || codigo === 80 || codigo === 81) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"></path><path d="M16 14v6M8 14v6M12 16v6"></path></svg>';
  }
  if (codigo === 82 || codigo === 95 || codigo === 96 || codigo === 99) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 16.326A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.973"></path><path d="m13 12-3 5h4l-3 5"></path></svg>';
  }
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"></path></svg>';
}

function limparTexto(texto) {
  let div = document.createElement('div');
  div.textContent = texto;
  return div.innerHTML;
}

function montarCaixaErro(mensagem, funcaoRepetir) {
  let caixa = document.createElement('div');
  caixa.className = 'estado-erro';

  let texto = document.createElement('span');
  texto.className = 'mensagem-erro';
  texto.textContent = mensagem;

  let botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'botao botao-tentar';
  botao.textContent = 'Tentar novamente';
  botao.addEventListener('click', funcaoRepetir);

  caixa.appendChild(texto);
  caixa.appendChild(botao);
  return caixa;
}

async function buscarCotacoes() {
  caixaErroCotacoes.classList.add('oculto');
  listaCotacoes.classList.remove('oculto');
  areaGraficoCotacoes.classList.remove('oculto');

  listaCotacoes.innerHTML =
    '<div class="esqueleto esqueleto-mini-card"></div>' +
    '<div class="esqueleto esqueleto-mini-card"></div>' +
    '<div class="esqueleto esqueleto-mini-card"></div>';

  try {
    let respostaAtuais = await fetch('https://economia.awesomeapi.com.br/last/USD-BRL,EUR-BRL,BTC-BRL');
    if (!respostaAtuais.ok) {
      throw new Error('Erro ao buscar cotações atuais');
    }
    cotacoesSalvas = await respostaAtuais.json();

    let respostaHistorico = await fetch('https://economia.awesomeapi.com.br/json/daily/' + moedaSelecionada + '-BRL/7');
    if (!respostaHistorico.ok) {
      throw new Error('Erro ao buscar histórico');
    }
    let listaDias = await respostaHistorico.json();
    historicoMoeda = listaDias.reverse();

    mostrarCardsCotacoes();
    calcularConversao();
    desenharGraficoCotacoes(historicoMoeda);
    apiCotacoesOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro na AwesomeAPI:', erro);
    listaCotacoes.classList.add('oculto');
    areaGraficoCotacoes.classList.add('oculto');
    caixaErroCotacoes.innerHTML = '';
    caixaErroCotacoes.appendChild(montarCaixaErro('Não foi possível carregar as cotações agora.', buscarCotacoes));
    caixaErroCotacoes.classList.remove('oculto');
    apiCotacoesOk = false;
    somarConsulta();
  }
}

function mostrarCardsCotacoes() {
  if (cotacoesSalvas === null) {
    return;
  }

  let listaMoedas = [
    { sigla: 'USD', nome: 'Dólar', dados: cotacoesSalvas.USDBRL, casas: 2 },
    { sigla: 'EUR', nome: 'Euro', dados: cotacoesSalvas.EURBRL, casas: 2 },
    { sigla: 'BTC', nome: 'Bitcoin', dados: cotacoesSalvas.BTCBRL, casas: 0 },
  ];

  let htmlCards = '';
  for (let i = 0; i < listaMoedas.length; i++) {
    let item = listaMoedas[i];
    let variacaoNumero = Number(item.dados.pctChange);
    let classeVariacao = 'neutro';
    let sinal = '';

    if (variacaoNumero > 0) {
      classeVariacao = 'alta';
      sinal = '+';
    } else if (variacaoNumero < 0) {
      classeVariacao = 'baixa';
    }

    let textoVariacao = sinal + variacaoNumero.toFixed(2).replace('.', ',') + '%';
    let classeCard = 'mini-card-cotacao';
    if (item.sigla === moedaSelecionada) {
      classeCard = 'mini-card-cotacao selecionada';
    }

    htmlCards +=
      '<button type="button" class="' + classeCard + '" data-moeda="' + item.sigla + '">' +
        '<div class="topo-cotacao">' +
          '<span class="sigla-moeda">' + item.nome + ' (' + item.sigla + ')</span>' +
          '<span class="variacao-badge ' + classeVariacao + '">' + textoVariacao + '</span>' +
        '</div>' +
        '<strong class="valor-cotacao">' + formatarReais(item.dados.bid, item.casas) + '</strong>' +
        '<span class="faixa-cotacao">' + formatarReais(item.dados.low, item.casas) + ' – ' + formatarReais(item.dados.high, item.casas) + '</span>' +
      '</button>';
  }

  listaCotacoes.innerHTML = htmlCards;

  let botoesCards = listaCotacoes.querySelectorAll('.mini-card-cotacao');
  for (let i = 0; i < botoesCards.length; i++) {
    botoesCards[i].addEventListener('click', function () {
      let sigla = this.getAttribute('data-moeda');
      trocarMoeda(sigla);
    });
  }

  let dolar = cotacoesSalvas.USDBRL;
  let variacaoDolar = Number(dolar.pctChange);
  resumoDolar.textContent = formatarReais(dolar.bid, 2);
  if (variacaoDolar > 0) {
    resumoDolarVariacao.textContent = '+' + variacaoDolar.toFixed(2).replace('.', ',') + '%';
    resumoDolarVariacao.className = 'variacao-badge alta';
  } else if (variacaoDolar < 0) {
    resumoDolarVariacao.textContent = variacaoDolar.toFixed(2).replace('.', ',') + '%';
    resumoDolarVariacao.className = 'variacao-badge baixa';
  } else {
    resumoDolarVariacao.textContent = '0,00%';
    resumoDolarVariacao.className = 'variacao-badge neutro';
  }
}

async function trocarMoeda(novaMoeda) {
  moedaSelecionada = novaMoeda;

  botaoMoedaUsd.classList.remove('ativa');
  botaoMoedaEur.classList.remove('ativa');
  botaoMoedaBtc.classList.remove('ativa');

  if (moedaSelecionada === 'USD') {
    botaoMoedaUsd.classList.add('ativa');
  } else if (moedaSelecionada === 'EUR') {
    botaoMoedaEur.classList.add('ativa');
  } else if (moedaSelecionada === 'BTC') {
    botaoMoedaBtc.classList.add('ativa');
  }

  mostrarCardsCotacoes();
  calcularConversao();

  try {
    let resposta = await fetch('https://economia.awesomeapi.com.br/json/daily/' + moedaSelecionada + '-BRL/7');
    if (!resposta.ok) {
      throw new Error('Falha ao trocar moeda');
    }
    let dados = await resposta.json();
    historicoMoeda = dados.reverse();
    desenharGraficoCotacoes(historicoMoeda);
    apiCotacoesOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro ao trocar moeda:', erro);
    mostrarAviso('Erro ao atualizar o gráfico da moeda.', true);
    apiCotacoesOk = false;
    somarConsulta();
  }
}

function calcularConversao() {
  if (cotacoesSalvas === null) {
    textoResultadoConversao.textContent = '--';
    return;
  }

  let valorEmReais = Number(campoValorReais.value);
  if (isNaN(valorEmReais) || valorEmReais < 0) {
    textoResultadoConversao.textContent = '--';
    return;
  }

  let cotacao = 1;
  let simbolo = '';
  let casas = 2;

  if (moedaSelecionada === 'USD') {
    cotacao = Number(cotacoesSalvas.USDBRL.bid);
    simbolo = 'US$';
    casas = 2;
  } else if (moedaSelecionada === 'EUR') {
    cotacao = Number(cotacoesSalvas.EURBRL.bid);
    simbolo = '€';
    casas = 2;
  } else {
    cotacao = Number(cotacoesSalvas.BTCBRL.bid);
    simbolo = 'BTC';
    casas = 6;
  }

  let resultado = valorEmReais / cotacao;
  textoResultadoConversao.textContent =
    simbolo + ' ' + resultado.toLocaleString('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    });
}

function desenharGraficoCotacoes(listaDias) {
  if (typeof Chart === 'undefined') {
    return;
  }

  let modoEscuro = document.documentElement.getAttribute('data-tema') === 'escuro';
  let corLinha = '#0f766e';
  let corPreenchimento = 'rgba(15, 118, 110, 0.12)';
  let corTexto = '#64748b';
  let corGrade = 'rgba(100, 116, 139, 0.14)';
  let corTooltip = '#1e293b';

  if (modoEscuro) {
    corLinha = '#2dd4bf';
    corPreenchimento = 'rgba(45, 212, 191, 0.16)';
    corTexto = '#94a3b8';
    corGrade = 'rgba(148, 163, 184, 0.14)';
    corTooltip = '#0f172a';
  }

  let datas = [];
  let valores = [];
  for (let i = 0; i < listaDias.length; i++) {
    let data = new Date(Number(listaDias[i].timestamp) * 1000);
    let dia = String(data.getDate()).padStart(2, '0');
    let mes = String(data.getMonth() + 1).padStart(2, '0');
    datas.push(dia + '/' + mes);
    valores.push(Number(listaDias[i].bid));
  }

  let casas = 2;
  if (moedaSelecionada === 'BTC') {
    casas = 0;
  }

  if (graficoCotacoes !== null) {
    graficoCotacoes.destroy();
  }

  graficoCotacoes = new Chart(canvasCotacoes, {
    type: 'line',
    data: {
      labels: datas,
      datasets: [
        {
          label: moedaSelecionada + ' (BRL)',
          data: valores,
          borderColor: corLinha,
          backgroundColor: corPreenchimento,
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 3.5,
          pointHoverRadius: 6,
          pointBackgroundColor: corLinha,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: corTooltip,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function (contexto) {
              return formatarReais(contexto.parsed.y, casas);
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: corTexto, font: { size: 11 } },
        },
        y: {
          grace: '8%',
          grid: { color: corGrade },
          ticks: {
            color: corTexto,
            font: { size: 11 },
            callback: function (valor) {
              return formatarReais(valor, casas);
            },
          },
        },
      },
    },
  });
}

async function buscarPrevisaoTempo(nomeCidade) {
  let cidade = nomeCidade.trim();
  if (cidade === '') {
    mostrarAviso('Digite o nome de uma cidade.', true);
    return;
  }

  conteudoClima.innerHTML =
    '<div class="esqueleto esqueleto-clima"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>';

  try {
    let urlBusca = 'https://geocoding-api.open-meteo.com/v1/search?name=' + encodeURIComponent(cidade) + '&count=1&language=pt';
    let respostaGeo = await fetch(urlBusca);
    if (!respostaGeo.ok) {
      throw new Error('Falha ao buscar a cidade.');
    }

    let dadosGeo = await respostaGeo.json();
    if (!dadosGeo.results || dadosGeo.results.length === 0) {
      throw new Error('Cidade "' + cidade + '" não encontrada.');
    }

    let local = dadosGeo.results[0];
    cidadeAtual = local.name;

    let textoLocal = local.country_code;
    if (local.admin1) {
      textoLocal = local.admin1 + ', ' + local.country_code;
    }

    let urlClima =
      'https://api.open-meteo.com/v1/forecast?latitude=' + local.latitude +
      '&longitude=' + local.longitude +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min' +
      '&timezone=America/Sao_Paulo&forecast_days=5';

    let respostaClima = await fetch(urlClima);
    if (!respostaClima.ok) {
      throw new Error('Falha ao buscar a previsão do tempo.');
    }

    let dadosClima = await respostaClima.json();
    mostrarClima(local.name, textoLocal, dadosClima);
    apiClimaOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro na Open-Meteo:', erro);
    conteudoClima.innerHTML = '';
    conteudoClima.appendChild(
      montarCaixaErro(erro.message || 'Erro ao carregar o clima.', function () {
        buscarPrevisaoTempo(cidadeAtual);
      })
    );
    apiClimaOk = false;
    somarConsulta();
  }
}

function mostrarClima(nomeCidade, localizacao, dadosClima) {
  let atual = dadosClima.current;
  let diario = dadosClima.daily;

  let temperatura = Math.round(atual.temperature_2m);
  let sensacao = Math.round(atual.apparent_temperature);
  let umidade = Math.round(atual.relative_humidity_2m);
  let vento = Math.round(atual.wind_speed_10m);
  let descricao = pegarTextoClima(atual.weather_code);
  let iconePrincipal = pegarIconeClima(atual.weather_code);

  let menorTemp = diario.temperature_2m_min[0];
  let maiorTemp = diario.temperature_2m_max[0];
  for (let i = 1; i < diario.time.length; i++) {
    if (diario.temperature_2m_min[i] < menorTemp) {
      menorTemp = diario.temperature_2m_min[i];
    }
    if (diario.temperature_2m_max[i] > maiorTemp) {
      maiorTemp = diario.temperature_2m_max[i];
    }
  }

  let diferencaTotal = maiorTemp - menorTemp;
  if (diferencaTotal < 1) {
    diferencaTotal = 1;
  }

  let htmlDias = '';
  for (let i = 0; i < diario.time.length; i++) {
    let data = new Date(diario.time[i] + 'T12:00:00');
    let nomeDia = 'Hoje';
    if (i > 0) {
      nomeDia = data.toLocaleDateString('pt-BR', { weekday: 'short' }).replace('.', '');
    }

    let minima = Math.round(diario.temperature_2m_min[i]);
    let maxima = Math.round(diario.temperature_2m_max[i]);
    let iconeDia = pegarIconeClima(diario.weather_code[i]);

    let inicioBarra = ((diario.temperature_2m_min[i] - menorTemp) / diferencaTotal) * 100;
    let tamanhoBarra = ((diario.temperature_2m_max[i] - diario.temperature_2m_min[i]) / diferencaTotal) * 100;
    if (tamanhoBarra < 14) {
      tamanhoBarra = 14;
    }

    htmlDias +=
      '<div class="linha-dia-clima">' +
        '<span class="nome-dia-clima">' + limparTexto(nomeDia) + '</span>' +
        '<span class="icone-dia-clima">' + iconeDia + '</span>' +
        '<span class="temp-minima">' + minima + '°</span>' +
        '<div class="trilha-temperatura">' +
          '<div class="barra-temperatura" style="left: ' + inicioBarra + '%; width: ' + tamanhoBarra + '%;"></div>' +
        '</div>' +
        '<span class="temp-maxima">' + maxima + '°</span>' +
      '</div>';
  }

  conteudoClima.innerHTML =
    '<div class="destaque-clima">' +
      '<div class="lado-esquerdo-clima">' +
        '<div class="icone-clima-grande">' + iconePrincipal + '</div>' +
        '<div>' +
          '<div class="temperatura-atual">' + temperatura + '°C</div>' +
          '<div class="cidade-clima">' + limparTexto(nomeCidade) + ' · ' + limparTexto(localizacao) + '</div>' +
          '<div class="descricao-clima">' + limparTexto(descricao) + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="detalhes-clima">' +
        '<span>Sensação: <strong>' + sensacao + '°C</strong></span>' +
        '<span>Umidade: <strong>' + umidade + '%</strong></span>' +
        '<span>Vento: <strong>' + vento + ' km/h</strong></span>' +
      '</div>' +
    '</div>' +
    '<div class="lista-dias-clima">' + htmlDias + '</div>';

  resumoCidade.textContent = 'Clima em ' + nomeCidade;
  resumoTemperatura.textContent = temperatura + '°C';
  resumoCondicao.textContent = descricao;
}

async function buscarFrequenciaNome(nomeDigitado) {
  let nome = nomeDigitado.trim();
  if (nome === '') {
    mostrarAviso('Digite um primeiro nome para consultar.', true);
    return;
  }

  caixaErroIbge.classList.add('oculto');
  resumoNomeIbge.classList.remove('oculto');
  areaGraficoNomes.classList.remove('oculto');
  resumoNomeIbge.innerHTML = '<div class="esqueleto esqueleto-linha" style="width:100%"></div>';

  for (let i = 0; i < botoesSugestoesNomes.length; i++) {
    let nomeBotao = botoesSugestoesNomes[i].getAttribute('data-nome');
    if (nomeBotao.toLowerCase() === nome.toLowerCase()) {
      botoesSugestoesNomes[i].classList.add('ativo');
    } else {
      botoesSugestoesNomes[i].classList.remove('ativo');
    }
  }

  try {
    let resposta = await fetch('https://servicodados.ibge.gov.br/api/v2/censos/nomes/' + encodeURIComponent(nome));
    if (!resposta.ok) {
      throw new Error('Falha ao consultar o IBGE.');
    }

    let dados = await resposta.json();
    if (!dados || dados.length === 0 || dados[0].res.length === 0) {
      throw new Error('Nenhum registro encontrado para "' + nome + '".');
    }

    nomeAtualIbge = nome;
    dadosNomeSalvo = dados[0];
    mostrarResumoNome(dadosNomeSalvo);
    desenharGraficoNomes(dadosNomeSalvo);
    apiIbgeOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro na API do IBGE:', erro);
    resumoNomeIbge.classList.add('oculto');
    areaGraficoNomes.classList.add('oculto');
    caixaErroIbge.innerHTML = '';
    caixaErroIbge.appendChild(
      montarCaixaErro(erro.message || 'Erro ao consultar o IBGE.', function () {
        buscarFrequenciaNome(nomeAtualIbge);
      })
    );
    caixaErroIbge.classList.remove('oculto');
    apiIbgeOk = false;
    somarConsulta();
  }
}

function formatarDecada(periodo) {
  if (periodo.indexOf('1930[') === 0) {
    return 'Até 1930';
  }
  let numeros = periodo.match(/\d{4}/);
  if (numeros) {
    return numeros[0] + 's';
  }
  return periodo;
}

function mostrarResumoNome(dadosNome) {
  let total = 0;
  let decadaPico = dadosNome.res[0];

  for (let i = 0; i < dadosNome.res.length; i++) {
    let item = dadosNome.res[i];
    total = total + item.frequencia;
    if (item.frequencia > decadaPico.frequencia) {
      decadaPico = item;
    }
  }

  let primeiraLetra = dadosNome.nome.charAt(0).toUpperCase();
  let resto = dadosNome.nome.slice(1).toLowerCase();
  let nomeFormatado = primeiraLetra + resto;

  resumoNomeIbge.innerHTML =
    '<div class="estatistica-nome"><span>Nome:</span> <strong>' + limparTexto(nomeFormatado) + '</strong></div>' +
    '<div class="estatistica-nome"><span>Total registrado:</span> <strong>' + total.toLocaleString('pt-BR') + '</strong></div>' +
    '<div class="estatistica-nome"><span>Década de pico:</span> <strong>' + limparTexto(formatarDecada(decadaPico.periodo)) + '</strong></div>';
}

function desenharGraficoNomes(dadosNome) {
  if (typeof Chart === 'undefined') {
    return;
  }

  let modoEscuro = document.documentElement.getAttribute('data-tema') === 'escuro';
  let corBarra = 'rgba(79, 70, 229, 0.72)';
  let corBorda = '#4f46e5';
  let corTexto = '#64748b';
  let corGrade = 'rgba(100, 116, 139, 0.14)';
  let corTooltip = '#1e293b';

  if (modoEscuro) {
    corBarra = 'rgba(129, 140, 248, 0.55)';
    corBorda = '#818cf8';
    corTexto = '#94a3b8';
    corGrade = 'rgba(148, 163, 184, 0.14)';
    corTooltip = '#0f172a';
  }

  let decadas = [];
  let quantidades = [];
  for (let i = 0; i < dadosNome.res.length; i++) {
    decadas.push(formatarDecada(dadosNome.res[i].periodo));
    quantidades.push(dadosNome.res[i].frequencia);
  }

  if (graficoNomes !== null) {
    graficoNomes.destroy();
  }

  graficoNomes = new Chart(canvasNomes, {
    type: 'bar',
    data: {
      labels: decadas,
      datasets: [
        {
          label: 'Registros no Brasil',
          data: quantidades,
          backgroundColor: corBarra,
          borderColor: corBorda,
          borderWidth: 1,
          borderRadius: 6,
          maxBarThickness: 42,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: corTooltip,
          padding: 10,
          cornerRadius: 8,
          callbacks: {
            label: function (contexto) {
              return contexto.parsed.y.toLocaleString('pt-BR') + ' registros';
            },
          },
        },
      },
      scales: {
        x: {
          grid: { display: false },
          ticks: { color: corTexto, font: { size: 11 } },
        },
        y: {
          beginAtZero: true,
          grace: '12%',
          grid: { color: corGrade },
          ticks: {
            color: corTexto,
            font: { size: 11 },
            callback: function (valor) {
              if (valor >= 1000000) {
                return (valor / 1000000).toFixed(1) + 'M';
              }
              if (valor >= 1000) {
                return (valor / 1000).toFixed(0) + ' mil';
              }
              return valor;
            },
          },
        },
      },
    },
  });
}

function formatarCep(valor) {
  let numeros = valor.replace(/\D/g, '').slice(0, 8);
  if (numeros.length > 5) {
    return numeros.slice(0, 5) + '-' + numeros.slice(5);
  }
  return numeros;
}

async function consultarCep(cepDigitado) {
  let cepLimpo = cepDigitado.replace(/\D/g, '');
  if (cepLimpo.length !== 8) {
    resultadoCep.innerHTML = '';
    resultadoCep.appendChild(
      montarCaixaErro('Informe um CEP válido com 8 números.', function () {
        campoCep.focus();
      })
    );
    return;
  }

  resultadoCep.innerHTML =
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>';

  try {
    let resposta = await fetch('https://brasilapi.com.br/api/cep/v2/' + cepLimpo);
    if (!resposta.ok) {
      throw new Error('CEP não encontrado na base nacional.');
    }

    let endereco = await resposta.json();
    mostrarCep(endereco);
    apiBrasilOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro ao consultar CEP:', erro);
    resultadoCep.innerHTML = '';
    resultadoCep.appendChild(
      montarCaixaErro(erro.message || 'Erro ao buscar CEP.', function () {
        consultarCep(cepLimpo);
      })
    );
    apiBrasilOk = false;
    somarConsulta();
  }
}

function mostrarCep(endereco) {
  let rua = endereco.street;
  if (!rua) {
    rua = 'Não informado (CEP único)';
  }
  let bairro = endereco.neighborhood;
  if (!bairro) {
    bairro = 'Não informado';
  }
  let cepFormatado = formatarCep(endereco.cep);
  let fonte = endereco.service || 'BrasilAPI';
  let enderecoCompleto = rua + ', ' + bairro + ' — ' + endereco.city + '/' + endereco.state + ', CEP ' + cepFormatado;

  resultadoCep.innerHTML =
    '<div class="grade-endereco">' +
      '<div class="item-endereco linha-inteira">' +
        '<span class="rotulo-endereco">Logradouro</span>' +
        '<span class="valor-endereco">' + limparTexto(rua) + '</span>' +
      '</div>' +
      '<div class="item-endereco">' +
        '<span class="rotulo-endereco">Bairro</span>' +
        '<span class="valor-endereco">' + limparTexto(bairro) + '</span>' +
      '</div>' +
      '<div class="item-endereco">' +
        '<span class="rotulo-endereco">Cidade / UF</span>' +
        '<span class="valor-endereco">' + limparTexto(endereco.city) + ' / ' + limparTexto(endereco.state) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="rodape-cep">' +
      '<span class="info-ibge-cep">CEP ' + limparTexto(cepFormatado) + ' · Fonte: ' + limparTexto(fonte) + '</span>' +
      '<button type="button" class="botao botao-contorno" id="botao-copiar-endereco" style="height:34px;font-size:0.8rem;">Copiar endereço</button>' +
    '</div>';

  let botaoCopiarEndereco = document.getElementById('botao-copiar-endereco');
  botaoCopiarEndereco.addEventListener('click', function () {
    navigator.clipboard.writeText(enderecoCompleto).then(function () {
      mostrarAviso('Endereço copiado!', false);
    }).catch(function () {
      mostrarAviso('Não foi possível copiar o endereço.', true);
    });
  });
}

async function buscarFeriados() {
  listaFeriados.innerHTML =
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>' +
    '<div class="esqueleto esqueleto-linha"></div>';

  try {
    let hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    let anoAtual = hoje.getFullYear();

    let respostaAtual = await fetch('https://brasilapi.com.br/api/feriados/v1/' + anoAtual);
    if (!respostaAtual.ok) {
      throw new Error('Falha ao obter feriados nacionais.');
    }
    let feriadosAtual = await respostaAtual.json();

    let feriadosProximo = [];
    let respostaProximo = await fetch('https://brasilapi.com.br/api/feriados/v1/' + (anoAtual + 1));
    if (respostaProximo.ok) {
      feriadosProximo = await respostaProximo.json();
    }

    let todos = feriadosAtual.concat(feriadosProximo);
    let futuros = [];

    for (let i = 0; i < todos.length; i++) {
      let dataFeriado = new Date(todos[i].date + 'T00:00:00');
      let diferencaMs = dataFeriado - hoje;
      let diasFaltando = Math.round(diferencaMs / (1000 * 60 * 60 * 24));

      if (diasFaltando >= 0) {
        futuros.push({
          nome: todos[i].name,
          dataObjeto: dataFeriado,
          dias: diasFaltando,
        });
      }
      if (futuros.length === 5) {
        break;
      }
    }

    mostrarFeriados(futuros);
    apiBrasilOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro ao buscar feriados:', erro);
    listaFeriados.innerHTML = '';
    listaFeriados.appendChild(montarCaixaErro('Não foi possível carregar os feriados.', buscarFeriados));
    apiBrasilOk = false;
    somarConsulta();
  }
}

function mostrarFeriados(feriados) {
  if (feriados.length === 0) {
    listaFeriados.innerHTML = '<p class="subtitulo-cartao">Nenhum feriado encontrado.</p>';
    return;
  }

  let htmlFeriados = '';
  for (let i = 0; i < feriados.length; i++) {
    let item = feriados[i];
    let dataBonita = item.dataObjeto.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: 'long',
      weekday: 'short',
    });

    let textoDias = 'em ' + item.dias + ' dias';
    if (item.dias === 0) {
      textoDias = 'É hoje!';
    } else if (item.dias === 1) {
      textoDias = 'Amanhã';
    }

    htmlFeriados +=
      '<div class="item-feriado">' +
        '<div class="info-feriado">' +
          '<strong class="nome-feriado">' + limparTexto(item.nome) + '</strong>' +
          '<span class="data-feriado">' + limparTexto(dataBonita) + '</span>' +
        '</div>' +
        '<span class="contagem-feriado">' + textoDias + '</span>' +
      '</div>';
  }

  listaFeriados.innerHTML = htmlFeriados;

  let proximo = feriados[0];
  resumoFeriado.textContent = proximo.nome;
  if (proximo.dias === 0) {
    resumoFeriadoDias.textContent = 'Hoje';
  } else if (proximo.dias === 1) {
    resumoFeriadoDias.textContent = 'Amanhã';
  } else {
    resumoFeriadoDias.textContent = 'em ' + proximo.dias + ' dias';
  }
}

async function buscarConselho() {
  botaoNovoConselho.disabled = true;
  conteudoConselho.innerHTML = '<div class="esqueleto esqueleto-conselho"></div>';

  try {
    let url = 'https://api.adviceslip.com/advice?t=' + Date.now();
    let resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error('Falha ao buscar conselho.');
    }

    let dados = await resposta.json();
    let id = dados.slip.id;
    let frase = dados.slip.advice;
    ultimoConselho = frase;
    contadorConselhos = contadorConselhos + 1;

    conteudoConselho.innerHTML =
      '<blockquote class="citacao-conselho">' + limparTexto(frase) + '</blockquote>' +
      '<span class="codigo-conselho">Conselho #' + id + '</span>';

    if (contadorConselhos === 1) {
      textoContadorConselhos.textContent = '1 lido';
    } else {
      textoContadorConselhos.textContent = contadorConselhos + ' lidos';
    }

    apiConselhoOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro na Advice Slip API:', erro);
    conteudoConselho.innerHTML = '';
    conteudoConselho.appendChild(montarCaixaErro('Não foi possível carregar um novo conselho.', buscarConselho));
    apiConselhoOk = false;
    somarConsulta();
  }

  botaoNovoConselho.disabled = false;
}

function deixarPrimeiraMaiuscula(texto) {
  let palavras = texto.split(' ');
  let resultado = [];
  for (let i = 0; i < palavras.length; i++) {
    let p = palavras[i];
    if (p.length > 0) {
      resultado.push(p.charAt(0).toUpperCase() + p.slice(1));
    }
  }
  return resultado.join(' ');
}

function pegarRacaDaImagem(urlImagem) {
  let partes = urlImagem.split('/breeds/');
  if (partes.length < 2) {
    return 'Cachorro';
  }
  let nomeBruto = partes[1].split('/')[0];
  let semHifen = nomeBruto.replace(/-/g, ' ');
  return deixarPrimeiraMaiuscula(semHifen);
}

async function carregarRacas() {
  if (racasCarregadas) {
    return;
  }

  try {
    let resposta = await fetch('https://dog.ceo/api/breeds/list/all');
    if (!resposta.ok) {
      return;
    }

    let dados = await resposta.json();
    let nomes = Object.keys(dados.message);
    let limite = nomes.length;
    if (limite > 45) {
      limite = 45;
    }

    for (let i = 0; i < limite; i++) {
      let raca = nomes[i];
      let opcao = document.createElement('option');
      opcao.value = raca;
      opcao.textContent = deixarPrimeiraMaiuscula(raca);
      seletorRaca.appendChild(opcao);
    }

    racasCarregadas = true;
  } catch (erro) {
    console.log('Erro ao listar raças:', erro);
  }
}

async function buscarFotoCachorro() {
  botaoNovoCachorro.disabled = true;
  conteudoCachorro.innerHTML = '<div class="esqueleto esqueleto-imagem"></div>';

  let raca = seletorRaca.value;
  let url = 'https://dog.ceo/api/breeds/image/random';
  if (raca !== 'aleatoria') {
    url = 'https://dog.ceo/api/breed/' + encodeURIComponent(raca) + '/images/random';
  }

  try {
    let resposta = await fetch(url);
    if (!resposta.ok) {
      throw new Error('Falha ao buscar imagem.');
    }

    let dados = await resposta.json();
    let urlFoto = dados.message;
    let nomeRaca = pegarRacaDaImagem(urlFoto);

    conteudoCachorro.innerHTML =
      '<div class="moldura-cachorro">' +
        '<img src="' + limparTexto(urlFoto) + '" alt="Foto de cachorro da raça ' + limparTexto(nomeRaca) + '" class="imagem-cachorro" />' +
      '</div>' +
      '<div class="legenda-cachorro">' +
        '<span>Raça: <strong>' + limparTexto(nomeRaca) + '</strong></span>' +
        '<a href="' + limparTexto(urlFoto) + '" target="_blank" rel="noopener noreferrer">Abrir imagem</a>' +
      '</div>';

    let imagem = conteudoCachorro.querySelector('.imagem-cachorro');
    imagem.addEventListener('load', function () {
      imagem.classList.add('carregada');
    });
    imagem.addEventListener('error', function () {
      conteudoCachorro.innerHTML = '';
      conteudoCachorro.appendChild(montarCaixaErro('A imagem não carregou corretamente.', buscarFotoCachorro));
    });

    apiCachorroOk = true;
    somarConsulta();
  } catch (erro) {
    console.log('Erro na Dog CEO API:', erro);
    conteudoCachorro.innerHTML = '';
    conteudoCachorro.appendChild(montarCaixaErro('Não foi possível buscar uma foto agora.', buscarFotoCachorro));
    apiCachorroOk = false;
    somarConsulta();
  }

  botaoNovoCachorro.disabled = false;
}

async function atualizarTudo(mostrarMensagem) {
  let icone = botaoAtualizarTudo.querySelector('.icone-girar');
  botaoAtualizarTudo.disabled = true;
  icone.classList.add('girando');

  let p1 = buscarCotacoes();
  let p2 = buscarPrevisaoTempo(cidadeAtual);
  let p3 = buscarFrequenciaNome(nomeAtualIbge);
  let p4 = consultarCep(campoCep.value);
  let p5 = buscarFeriados();
  let p6 = buscarConselho();
  let p7 = carregarRacas().then(buscarFotoCachorro);

  await p1;
  await p2;
  await p3;
  await p4;
  await p5;
  await p6;
  await p7;

  icone.classList.remove('girando');
  botaoAtualizarTudo.disabled = false;

  if (mostrarMensagem) {
    mostrarAviso('Todos os dados foram atualizados!', false);
  }
}

botaoTema.addEventListener('click', alternarTema);

botaoAtualizarTudo.addEventListener('click', function () {
  atualizarTudo(true);
});

botaoMoedaUsd.addEventListener('click', function () {
  trocarMoeda('USD');
});

botaoMoedaEur.addEventListener('click', function () {
  trocarMoeda('EUR');
});

botaoMoedaBtc.addEventListener('click', function () {
  trocarMoeda('BTC');
});

campoValorReais.addEventListener('input', calcularConversao);

formularioClima.addEventListener('submit', function (evento) {
  evento.preventDefault();
  buscarPrevisaoTempo(campoCidade.value);
});

formularioNome.addEventListener('submit', function (evento) {
  evento.preventDefault();
  buscarFrequenciaNome(campoNomeIbge.value);
});

for (let i = 0; i < botoesSugestoesNomes.length; i++) {
  botoesSugestoesNomes[i].addEventListener('click', function () {
    let nomeEscolhido = this.getAttribute('data-nome');
    campoNomeIbge.value = nomeEscolhido;
    buscarFrequenciaNome(nomeEscolhido);
  });
}

abaCep.addEventListener('click', function () {
  abaCep.classList.add('ativa');
  abaFeriados.classList.remove('ativa');
  painelCep.classList.remove('oculto');
  painelFeriados.classList.add('oculto');
});

abaFeriados.addEventListener('click', function () {
  abaFeriados.classList.add('ativa');
  abaCep.classList.remove('ativa');
  painelFeriados.classList.remove('oculto');
  painelCep.classList.add('oculto');
});

campoCep.addEventListener('input', function () {
  campoCep.value = formatarCep(campoCep.value);
});

formularioCep.addEventListener('submit', function (evento) {
  evento.preventDefault();
  consultarCep(campoCep.value);
});

botaoNovoConselho.addEventListener('click', buscarConselho);

botaoCopiarConselho.addEventListener('click', function () {
  if (ultimoConselho === '') {
    return;
  }
  navigator.clipboard.writeText(ultimoConselho).then(function () {
    mostrarAviso('Conselho copiado!', false);
  }).catch(function () {
    mostrarAviso('Não foi possível copiar a frase.', true);
  });
});

seletorRaca.addEventListener('change', buscarFotoCachorro);
botaoNovoCachorro.addEventListener('click', buscarFotoCachorro);

atualizarTudo(false);
