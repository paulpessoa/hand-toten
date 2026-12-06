[English](design-system.md) | **Português**

# Design system

A linguagem visual do HandFood vem de dois lugares: a config inline do Tailwind no `index.html` (cores da marca e famílias de fonte) e o `style.css` (cursor, ripple e animações). O resto usa a escala padrão do Tailwind. A interface foi feita para uma tela de totem fixa, operada à distância, então os alvos são grandes, a tipografia é pesada e o feedback é bem visível.

## Tokens de cor

Tokens próprios (do `tailwind.config` no `index.html`):

| Token | Hex | Uso |
|---|---|---|
| `brand` | `#ffbc0d` | Botões principais (FINALIZE, New Order), categoria ativa, borda e barra de quantidade do produto selecionado, cursor da mão, anel do ripple |
| `danger` | `#da291c` | Preços, título "Menu", sublinhado do cabeçalho, botão Confirm do modal, microfone ativo |
| `surface` | `#f3f4f6` | Fundo da página |

Cores padrão do Tailwind usadas no projeto:

| Cor | Uso |
|---|---|
| `white` | Cards, barra lateral, barras, modal, borda do cursor |
| `gray-900` / `gray-800` | Texto principal, linhas do recibo |
| `gray-600` / `gray-700` | Texto secundário, botões de categoria inativos |
| `gray-400` / `gray-500` | Rótulos, placeholder, log, observações no recibo |
| `gray-50` / `gray-100` / `gray-200` | Botões inativos, bordas, divisores |
| `black/50` | Fundo do modal (com `backdrop-blur-sm`) |
| `green-500` | Ponto de status da câmera com rastreamento ativo (intenção, ver notas) |
| `red-700` | Hover do botão Confirm do modal |

Valores translúcidos no `style.css`: brilho do cursor `rgba(255,188,13,0.4)`, pulso do microfone `rgba(218,41,28,0.6)` indo a `0`, scrollbar `rgba(0,0,0,0.12)`.

## Tipografia

| Família | Pesos carregados | Nome no Tailwind | Uso |
|---|---|---|---|
| Inter | 400, 700, 900 | `font-sans` (padrão do body) | Todo o texto da interface |
| Orbitron | 700 | `font-display` | Títulos "Menu" e "RECEIPT" |
| Monoespaçada do sistema | - | `font-mono` | Corpo do recibo e log do sistema |

As duas fontes web vêm do Google Fonts. O estilo se apoia em `font-black` (900), caixa alta e espaçamento largo (`tracking-wider`, `tracking-widest`) em rótulos e botões, e espaçamento apertado (`tracking-tight`, `tracking-tighter`) em números grandes e títulos.

Escala em uso:

| Tamanho | Onde |
|---|---|
| `text-4xl` | Título "Choose your meal", número do pedido |
| `text-3xl` | Total do carrinho |
| `text-2xl` | Título do modal |
| `text-xl` | FINALIZE, títulos display, quantidade |
| `text-lg` / `text-base` | Preços, nomes dos produtos, título do recibo |
| `text-sm` / `text-xs` | Botões, observações, contagem de itens |
| `text-[10px]` / `text-[8px]` | Rótulos de seção, log, status da câmera |

## Espaçamento, raios e sombras

- **Espaçamento:** área principal `p-8` com `gap-6`; barra lateral `p-5` com `gap-4`; grade de produtos `gap-5`; cards `p-4`.
- **Raios:** `rounded-3xl` em cards, barras e modal; `rounded-2xl` em botões de categoria, imagens e botão do microfone; `rounded-xl` nos botões de quantidade e do modal; `rounded-full` no cursor, ponto e pílula de status.
- **Sombras:** de `shadow-sm` (barra lateral) até `shadow-2xl` (card selecionado, FINALIZE, modal); `shadow-inner` no recibo e na moldura da câmera; `box-shadow` de brilho no cursor.
- **Anel:** o produto selecionado usa `ring-2 ring-brand/20` além da borda `brand`.

## Layout e breakpoints

- App ocupa a viewport inteira: `h-screen w-screen overflow-hidden`.
- Grid CSS com barra lateral fixa de `280px` e coluna principal flexível.
- Grade de produtos com 3 colunas fixas.
- Não há breakpoints responsivos: o layout mira uma tela de totem conhecida. A captura no README mostra a interface num monitor vertical.

## Modo escuro

Não suportado. A interface é só clara.

## Iconografia

Dois ícones SVG inline em estilo outline (viewBox 24x24, `stroke="currentColor"`, `stroke-width="2"`): um lápis na barra de observações e um microfone no botão de voz. Os controles de quantidade usam os caracteres `&minus;` e `+`.

## Movimento

| Nome | Onde | Duração | Efeito |
|---|---|---|---|
| Cursor acompanha | transição do `#cursor` | 0,08 s (transform), 0,15 s (cor, sombra) | Movimento suave e estado de clique |
| Clicando | `#cursor.clicking` | 200 ms (classe alternada no JS) | Cursor vai a 0,5x, fica branco, brilho forte |
| Ripple | `.ripple` / `ripple-expand` | 0,5 s | Anel na cor da marca cresce 5x e some |
| Pulso do clique | `.clicked-effect` / `pulse` | 0,35 s | Alvo vai a 0,95x e volta |
| Microfone ativo | `#btn-mic.active` / `mic-pulse` | 1,2 s, infinito | Botão vermelho com halo vermelho expandindo |
| Pressionar | `active:scale-95` / `active:scale-90` do Tailwind | Padrão do Tailwind | Botões encolhem ao clicar com o mouse |
| Modal | `scale-95` para `scale-100` | 150 ms de atraso ao fechar | Entrada e saída com escala |

## Componentes principais

| Componente | Variantes / estados | Notas |
|---|---|---|
| Cursor da mão (`#cursor`) | padrão, `.clicking` | Ponto de 28 px na cor `brand` com borda branca, fixo, `pointer-events: none` |
| Ripple | único | Criado a cada clique e removido após 500 ms |
| Botão de categoria (`.cat-btn`) | ativo (`brand`), inativo (cinza) | Só visual, ainda sem handler |
| Card de produto | padrão, hover (borda `brand/50`, zoom na imagem), selecionado (borda `brand`, anel, barra de quantidade) | Renderizado a partir de `PRODUCTS`, com `data-name` e `data-price` |
| Botão de quantidade (`.qty-btn`) | `inc`, `dec` | Quadrados brancos de 36 px dentro da barra `brand` |
| Barra de observações (`#obs-bar`) | escondida, visível | Visível quando o carrinho tem itens |
| Resumo do pedido | único | Contagem de itens e total |
| Botão do microfone (`#btn-mic`) | parado, `.active` | Quadrado de 64 px; vermelho e pulsando enquanto escuta |
| Botão principal | FINALIZE, New Order | Fundo `brand`, texto preto, `font-black`, caixa alta |
| Modal | alerta (só OK), confirmação (Cancel + Confirm) | Substitui `alert`/`confirm`; Confirm usa `danger` |
| Painel do recibo | escondido, visível | Monoespaçado, divisores tracejados, título em Orbitron |
| Log do sistema | único | Últimos 12 eventos, mais recente primeiro |
| Câmera | Loading, Touchless Active | Vídeo espelhado com pílula de status |

## Notas de acessibilidade

- **Contraste.** Preto sobre `brand` dá cerca de 12,4:1 e branco sobre `danger` cerca de 4,9:1, ambos acima do WCAG AA para texto normal. Texto `danger` sobre o fundo `surface` dá cerca de 4,4:1, um pouco abaixo do AA para texto pequeno (ele é usado em preços grandes e em negrito, onde vale o limite de 3:1 para texto grande). Rótulos `gray-400` sobre branco dão cerca de 2,5:1, abaixo do AA.
- **Alvos.** Os alvos de gesto são grandes (microfone de 64 px, FINALIZE com `px-12 py-6`, cards inteiros), o que combina com a mira imprecisa da mão.
- **Entrada alternativa.** Como o gesto chama o `click()` nativo, o totem também funciona com mouse.
- **Lacunas.** Os cards de produto são `div`s, então não são alcançáveis pelo teclado. O botão do microfone não tem nome acessível (`aria-label`). O modal não prende o foco. As animações não respeitam `prefers-reduced-motion`. A seleção aparece por cor e também pela barra de quantidade, o que ajuda quem não percebe cores.
- **Idioma.** A página é `lang="en"` e o reconhecimento de voz é `en-US`.

## Notas de implementação

- O ponto de status da câmera é renderizado com `bg-gray-400`, mas `startCamera()` troca `bg-gray-300` por `bg-green-500`. Como as classes não batem, o ponto continua cinza (ele começa a pulsar e o texto muda para "Touchless Active").

## Voz e tom

Textos curtos e diretos, em inglês: "Choose your meal", "Any notes? E.g. no onions...", "Remove Item", "Add items before finalizing." Ações principais e rótulos ficam em caixa alta ("FINALIZE", "NEW ORDER", "ORDER SUMMARY"), e o log do sistema usa mensagens de status em caixa alta ("CAMERA READY", "GESTURE CLICK").
