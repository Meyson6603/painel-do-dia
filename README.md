# Painel do Dia

Site feito com HTML, CSS e JavaScript para consultar dados de 6 APIs públicas gratuitas em um só lugar.

Link online: https://meyson6603.github.io/painel-do-dia/

## Prints

### Desktop (modo claro)
![Modo claro](imagens/desktop-claro.png)

### Desktop (modo escuro)
![Modo escuro](imagens/desktop-escuro.png)

### Celular
<img src="imagens/mobile.png" alt="Versão celular" width="300" />

## APIs usadas

- [AwesomeAPI](https://docs.awesomeapi.com.br): cotação de dólar, euro e bitcoin, gráfico dos últimos 7 dias e conversor de reais.
- [Open-Meteo](https://open-meteo.com): previsão do tempo atual e próximos 5 dias por cidade.
- [IBGE](https://servicodados.ibge.gov.br/api/docs): frequência de nomes no Brasil por década.
- [BrasilAPI](https://brasilapi.com.br): consulta de CEP e próximos feriados nacionais.
- [Advice Slip](https://api.adviceslip.com): conselhos aleatórios em inglês.
- [Dog CEO](https://dog.ceo/dog-api/): fotos de cachorros com filtro por raça.

## Funcionalidades

- Layout responsivo com CSS Grid e Flexbox
- Estado de carregamento e tratamento de erro com `try...catch`
- Busca por cidade, nome, CEP e filtro por raça de cachorro
- Gráficos com Chart.js
- Modo escuro salvo no `localStorage`

## Como rodar

Só abrir o `index.html` no navegador.
