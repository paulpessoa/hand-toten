[English](README.md) | **Português**

# HandFood: totem de autoatendimento sem toque

Protótipo de totem de pedidos de fast-food que roda só no navegador e é operado com gestos das mãos e voz: uma webcam e um monitor comum no lugar de um totem touchscreen.

![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-Hands-0097A7?logo=google&logoColor=white)
![Web Speech API](https://img.shields.io/badge/Web%20Speech%20API-notas%20por%20voz-4285F4?logo=googlechrome&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-Play%20CDN-38B2AC?logo=tailwindcss&logoColor=white)
![Sem build](https://img.shields.io/badge/build-nenhum-lightgrey)

![HandFood em uso: grade de produtos, painel do recibo, log do sistema e câmera com o cursor da mão](demo-print.png)

## Sobre / Problema

Totens de autoatendimento em restaurantes são hardware caro e especializado, e todo cliente toca na mesma tela. O HandFood explora o caminho oposto: tirar a complexidade do hardware e colocar no software. Um monitor e uma webcam comuns viram uma interface controlada por gestos, com rastreamento das mãos rodando no navegador via MediaPipe Hands e observações do pedido ditadas pela Web Speech API.

É um protótipo: o cardápio está fixo no código, não há backend e o "recibo" é gerado na própria página.

## Funcionalidades

- **Pinça para clicar.** O MediaPipe Hands rastreia uma mão. A ponta do indicador move um cursor amarelo na tela e juntar polegar e indicador dispara um clique no que estiver embaixo do cursor.
- **Gestos estáveis.** A posição do cursor é suavizada, a pinça usa dois limiares (histerese) para não oscilar e os cliques têm debounce (no máximo um a cada 500 ms).
- **Feedback visual.** O cursor encolhe e brilha na pinça, uma onda (ripple) se expande no ponto do clique e o elemento clicado pulsa.
- **Carrinho.** Pince um produto para adicionar, use `+` / `−` para mudar a quantidade e pince de novo um produto selecionado para removê-lo após um modal de confirmação. Os totais atualizam na hora.
- **Observações por voz.** Pince o microfone para começar o ditado (`en-US`, contínuo, com resultados parciais). A transcrição preenche o campo de observações e vai junto com o próximo produto adicionado.
- **Recibo.** "Finalize" mostra número do pedido, itens com observações e total na barra lateral. "New Order" limpa tudo.
- **Persistência.** O carrinho fica salvo no `localStorage`, então recarregar a página não perde o pedido.
- **Detalhes de totem.** Log do sistema com horário, prévia espelhada da câmera com indicador de status, modal próprio no lugar de `alert`/`confirm` e seleção de texto desativada.
- **O mouse continua funcionando.** O gesto chama o `click()` nativo do elemento, então os mesmos handlers atendem mouse e mão.

## Como usar

1. **Ative o rastreamento.** Levante a mão na frente da webcam. Um cursor amarelo segue o seu indicador.
2. **Navegue.** Mova a mão para mover o cursor.
3. **Selecione (pinça).** Junte polegar e indicador. O cursor encolhe e pulsa em branco e o elemento embaixo é clicado.
4. **Adicionar / remover.**
   - Pince um produto para adicioná-lo ao carrinho.
   - Pince `+` ou `−` para mudar a quantidade.
   - Pince um produto já selecionado para removê-lo e confirme no modal.
5. **Observação por voz.** Pince o botão do microfone (ele fica vermelho), fale a observação, por exemplo *"No onions please"*, e pince de novo para parar. A observação vai com o próximo produto adicionado.
6. **Finalizar.** Pince **FINALIZE** para ver o recibo e depois **New Order** para recomeçar.

## Stack

| Camada | Tecnologia | Por quê |
|---|---|---|
| Rastreamento das mãos | [MediaPipe Hands](https://github.com/google-ai-edge/mediapipe) + `camera_utils` (CDN jsDelivr) | 21 pontos da mão por quadro no navegador, sem servidor e sem instalação |
| Voz | Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) | Ditado nativo dos navegadores Chromium, sem chave de API |
| Interface | HTML + Tailwind CSS (Play CDN, config inline no `index.html`) | Iteração rápida com classes utilitárias e sem etapa de build |
| Efeitos | CSS puro (`style.css`) | Cursor, ripple e animação do microfone que as utilidades não cobrem |
| Lógica | JavaScript puro (`main.js`) | Código pequeno e sem dependências para hardware de totem modesto |
| Estado | Array em memória + `localStorage` | Sobrevive a recarregamentos sem backend |

## Arquitetura

```mermaid
flowchart LR
  Cam["Webcam"] --> MP["MediaPipe Hands"]
  MP --> Gesture["Motor de gestos (suavização, pinça)"]
  Gesture --> Hit["Hit test: elementFromPoint + click()"]
  Mouse["Mouse"] --> UI
  Hit --> UI["Handlers do DOM"]
  Mic["Microfone"] --> Speech["Web Speech API"]
  Speech --> Notes["Campo de observações"]
  UI --> Cart["Estado do carrinho"]
  Notes --> Cart
  Cart --> LS[("localStorage")]
  Cart --> Render["Renderiza grade, resumo e recibo"]
```

Mais diagramas (fluxos, sequência, máquina de estados e modelo de dados) em [docs/architecture.pt-BR.md](docs/architecture.pt-BR.md).

## Como rodar

### Pré-requisitos

- Chrome ou Edge (a Web Speech API não existe no Firefox).
- Webcam, e microfone para as observações por voz.
- Internet: Tailwind, MediaPipe (scripts e arquivos do modelo), Google Fonts e as imagens dos produtos vêm de CDNs.

### Executar

Não há nada para instalar ou compilar.

```bash
git clone https://github.com/paulpessoa/hand-toten.git
cd hand-toten
# Opção 1: abra o index.html direto no Chrome/Edge
# Opção 2: sirva localmente (a câmera exige localhost ou HTTPS)
python3 -m http.server 8000   # depois abra http://localhost:8000
```

Permita o acesso à câmera e ao microfone quando o navegador pedir.

### Variáveis de ambiente, build e testes

Nenhum. Não há `package.json`, etapa de build nem suíte de testes automatizados.

## Estrutura do projeto

```
hand-toten/
├── index.html      # Layout, config do Tailwind (cores, fontes), scripts das CDNs
├── main.js         # Produtos, carrinho, renderização, voz, rastreamento das mãos, boot
├── style.css       # Cursor virtual, ripple, pulso do clique, animação do microfone, scrollbar
└── demo-print.png  # Captura de tela usada neste README
```

## Limitações conhecidas

- Os botões de categoria (Burgers, Sides, Beverages) são só visuais; a grade sempre mostra os seis produtos.
- O número do pedido é aleatório e nada é enviado para lugar nenhum.
- O reconhecimento de voz está fixo em `en-US`.

## Documentação

- [Arquitetura](docs/architecture.pt-BR.md): componentes, fluxos do usuário, sequência do gesto, máquinas de estado e modelo de dados.
- [Design system](docs/design-system.pt-BR.md): tokens de cor, tipografia, componentes e notas de acessibilidade.

## Licença

Este repositório ainda não tem arquivo de licença.

## Autor

**Paul Pessoa**, Frontend Engineer, Brasil

- GitHub: [@paulpessoa](https://github.com/paulpessoa)
- LinkedIn: [paulmspessoa](https://linkedin.com/in/paulmspessoa)
