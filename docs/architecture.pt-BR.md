[English](architecture.md) | **Português**

# Arquitetura

O HandFood é uma única página estática (`index.html` + `main.js` + `style.css`). Tudo roda no navegador: não há backend, banco de dados nem etapa de build. Código e assets externos vêm de CDNs no carregamento.

## Contexto do sistema

```mermaid
flowchart TD
  subgraph Devices["Hardware do totem"]
    Cam["Webcam"]
    Mic["Microfone"]
    Screen["Monitor"]
  end

  subgraph Page["Página no navegador (index.html)"]
    Camera["Camera do camera_utils (640x480)"]
    Hands["MediaPipe Hands (1 mão)"]
    Gesture["onResults: suavização + detecção da pinça"]
    Click["performClick: elementFromPoint + click()"]
    Handlers["Handlers de eventos (grade, finalizar, novo pedido, microfone, modal)"]
    Cart["Estado do carrinho (array de itens)"]
    Render["renderUI: grade de produtos + resumo"]
    Receipt["Painel do recibo"]
    Speech["SpeechRecognition (en-US)"]
    Log["Log do sistema"]
  end

  subgraph CDN["CDNs"]
    TW["Tailwind Play CDN"]
    JSD["jsDelivr: scripts e arquivos do modelo MediaPipe"]
    GF["Google Fonts: Inter, Orbitron"]
    US["Unsplash: imagens dos produtos"]
  end

  LS[("localStorage: handfood_cart")]

  Cam --> Camera --> Hands --> Gesture --> Click --> Handlers
  Mic --> Speech --> Handlers
  Handlers --> Cart --> Render --> Screen
  Handlers --> Receipt
  Cart --> LS
  Handlers --> Log
  JSD -.-> Hands
  TW -.-> Page
  GF -.-> Page
  US -.-> Render
```

O `main.js` é organizado em seções: dados dos produtos, referências do DOM, utilitários (log), modal próprio, estado do carrinho, renderização, delegação de eventos, checkout, Web Speech API, rastreamento das mãos e inicialização. Não há módulos; tudo vive em um script carregado depois dos scripts do MediaPipe.

## Principais fluxos do usuário

### 1. Montar um pedido com gestos

```mermaid
flowchart TD
  A["Levanta a mão na frente da webcam"] --> B["Cursor segue a ponta do indicador"]
  B --> C{"Pinça em cima de quê?"}
  C -->|"Produto fora do carrinho"| D["addToCart: qtd 1, anexa a observação atual"]
  C -->|"Produto já no carrinho"| E["Modal de confirmação: remover item?"]
  E -->|"Confirmar"| F["removeFromCart"]
  E -->|"Cancelar"| B
  C -->|"Botão + ou -"| G["changeQty"]
  G -->|"qtd chega a 0"| F
  C -->|"Nada clicável"| B
  D --> H["saveCart + renderUI"]
  F --> H
  G --> H
  H --> B
```

### 2. Adicionar uma observação por voz

```mermaid
flowchart TD
  A["Pinça no botão do microfone"] --> B{"SpeechRecognition disponível?"}
  B -->|"Não (ex.: Firefox)"| X["Nada acontece"]
  B -->|"Sim"| C["recognition.start: botão fica vermelho e pulsa"]
  C --> D["onresult: texto final + parcial vai para o campo de observações"]
  D --> E["Pinça no microfone de novo"]
  E --> F["recognition.stop: botão volta ao normal"]
  F --> G["Próximo produto adicionado guarda a observação em obs"]
  G --> H["Campo de observações e transcrição são limpos"]
```

A barra de observações só aparece quando o carrinho tem pelo menos um item, mas o ditado escreve no campo mesmo com ele escondido, então uma observação ditada antes do primeiro produto também é anexada a ele. A observação só é gravada quando um produto entra no carrinho pela primeira vez, não quando a quantidade aumenta.

### 3. Finalizar e recomeçar

```mermaid
flowchart TD
  A["Pinça em FINALIZE"] --> B{"Carrinho vazio?"}
  B -->|"Sim"| C["Modal: Empty Cart"]
  B -->|"Não"| D["Número de pedido aleatório de 100 a 999"]
  D --> E["Esconde categorias, mostra recibo com itens, observações e total"]
  E --> F["Pinça em New Order"]
  F --> G["Limpa carrinho e localStorage, mostra categorias"]
```

## Sequência do clique por gesto

O fluxo técnico mais interessante: como uma pinça na frente da câmera vira um clique normal no DOM.

```mermaid
sequenceDiagram
  participant Cam as Webcam
  participant CU as Camera do camera_utils
  participant MH as MediaPipe Hands
  participant OR as onResults
  participant PC as performClick
  participant DOM as DOM
  participant H as Handler de clique da grade
  participant C as Carrinho

  Cam->>CU: quadro de vídeo
  CU->>MH: hands.send(image)
  MH-->>OR: multiHandLandmarks[0] (21 pontos)
  OR->>OR: x = (1 - tip.x) * innerWidth (espelhado)
  OR->>OR: smoothX += (targetX - smoothX) * 0.3
  OR->>DOM: move o elemento do cursor
  OR->>OR: dist = hypot(ponta do indicador - ponta do polegar)
  alt dist abaixo de 0.04, sem pinça ativa, 500 ms desde o último clique
    OR->>PC: performClick(smoothX, smoothY)
    PC->>DOM: cursor .clicking + ripple
    PC->>DOM: elementFromPoint(x, y).closest(button ou data-name)
    PC->>DOM: target.click()
    DOM->>H: evento click (mesmo caminho do mouse)
    H->>C: addToCart / changeQty / showModal
    C->>DOM: saveCart + renderUI
  else dist a partir de 0.06
    OR->>OR: isPinching = false
  end
```

## Máquinas de estado

### Detector de pinça

```mermaid
stateDiagram-v2
  [*] --> Aberta
  Aberta --> Pincando: distância abaixo de 0.04
  Pincando --> Pincando: distância entre 0.04 e 0.06 (faixa de histerese)
  Pincando --> Aberta: distância 0.06 ou mais
  note right of Pincando
    Entrar em Pincando dispara performClick
    só se passaram 500 ms desde o último clique
  end note
```

### Tela

```mermaid
stateDiagram-v2
  [*] --> Pedido
  Pedido --> Pedido: adicionar, mudar qtd, remover
  Pedido --> ModalAberto: remover item ou finalizar carrinho vazio
  ModalAberto --> Pedido: Confirm ou Cancel
  Pedido --> Recibo: FINALIZE com itens
  Recibo --> Pedido: New Order
```

Repare que no estado `Recibo` a grade de produtos continua interativa; o carrinho só é limpo por "New Order".

## Modelo de dados

Não há banco de dados. Os produtos são um array constante no `main.js`; o carrinho é um array serializado no `localStorage` com a chave `handfood_cart`. O carrinho referencia os produtos pelo nome.

```mermaid
erDiagram
  PRODUCT {
    string name "único, usado como chave"
    string img "URL do Unsplash"
    number price "USD"
  }
  CART_ITEM {
    string name "igual a PRODUCT.name"
    number price "copiado de PRODUCT"
    number qty "removido ao chegar a 0"
    string obs "observação ditada ou digitada, pode ser vazia"
  }
  PRODUCT ||--o| CART_ITEM : "vira"
```

## Principais decisões técnicas e trade-offs

- **Sem framework, sem build.** Um HTML, um script e uma folha de estilo. Qualquer pessoa abre direto do disco e não há nada para compilar na máquina do totem. O custo: sem módulos, sem checagem de tipos, sem testes e com variáveis globais compartilhadas no script inteiro.
- **O gesto reaproveita o caminho nativo do clique.** `performClick` faz hit test com `document.elementFromPoint` e chama `target.click()`, então mouse e mão passam pelos mesmos handlers delegados. O trade-off é que só elementos que casam com `button, [data-name], #btn-mic` são alcançáveis por gesto; a textarea de observações, por exemplo, não é.
- **Suavização e histerese em vez de um modelo de gestos.** O cursor usa suavização exponencial (fator `0.3`) e a pinça usa um limiar menor para entrar (`0.04`) e um maior para sair (`0.06`), mais um debounce de 500 ms. Barato e previsível, mas os limiares estão em unidades normalizadas da imagem, então dependem da distância entre a pessoa e a câmera.
- **Re-renderização completa com `innerHTML`.** `renderProducts` reconstrói a grade inteira a cada mudança. Com seis produtos isso é simples e rápido o bastante. O recibo também interpola a observação ditada no HTML sem escapar, o que é aceitável numa demo fechada, mas deve ser escapado antes de aceitar entrada real.
- **Tailwind Play CDN com config inline.** Cores da marca e fontes ficam num `<script>` no `index.html`. Ótimo para prototipar; para produção o Tailwind recomenda um build compilado, e a página depende da CDN estar acessível.
- **`localStorage` para o carrinho.** Sobrevive a recarregamentos sem infraestrutura nenhuma. Num totem compartilhado, porém, um carrinho abandonado fica para o próximo cliente até alguém apertar "New Order".
- **MediaPipe ajustado para precisão.** `maxNumHands: 1`, `modelComplexity: 1`, confiança de detecção `0.8`, de rastreamento `0.7`, câmera em 640x480. Uma mão só evita ambiguidade no totem; confianças mais altas reduzem detecções falsas ao custo de um pouco de responsividade.
- **Web Speech API para ditado.** Sem chave de API e quase sem código, mas só funciona em navegadores Chromium, o idioma está fixo em `en-US` e, no Chrome, o reconhecimento é feito pelo serviço online do fabricante do navegador, então precisa de rede.
