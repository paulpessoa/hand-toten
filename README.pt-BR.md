# HandFood

[English](README.md)

Protótipo no navegador de um totem de autoatendimento operado sem tocar na tela. A webcam acompanha uma mão: o indicador move um cursor e a pinça entre polegar e indicador clica. Observações do pedido podem ser ditadas por voz. É um estudo de interação por gestos para quem explora interfaces de totem, não um produto: não há backend, pagamento nem cardápio real.

- Demonstração: [paulpessoa.github.io/hand-toten](https://paulpessoa.github.io/hand-toten/) (precisa de webcam)
- Notas de arquitetura (em inglês): [docs/SYSTEM_DESIGN.md](docs/SYSTEM_DESIGN.md)

## Capturas

Tiradas de uma execução local com a câmera sintética do navegador (o padrão verde no painel da câmera).

![Desktop](docs/screenshots/desktop.png)

| Tela vertical | Celular |
|---|---|
| <img src="docs/screenshots/kiosk-portrait.png" alt="Tela vertical" width="360"> | <img src="docs/screenshots/mobile.png" alt="Celular" width="220"> |

A captura de celular mostra que o layout não se adapta a telas pequenas.

## Stack

HTML, CSS e JavaScript sem build, [MediaPipe Hands](https://github.com/google-ai-edge/mediapipe) (pacote legado `@mediapipe/hands`), Web Speech API e Tailwind CSS pelo Play CDN. As fotos dos produtos vêm do Unsplash.

## Como rodar

Sirva a pasta e abra no Chrome ou no Edge, por exemplo:

```bash
git clone https://github.com/paulpessoa/hand-toten.git
cd hand-toten
npx serve .
```

Permita o acesso à câmera, e ao microfone para as observações por voz. É preciso internet, porque bibliotecas, arquivos do modelo e imagens vêm de CDNs.

## Como usar

1. Mostre uma mão para a câmera. Um cursor redondo segue o indicador.
2. Faça a pinça entre polegar e indicador sobre um produto para adicioná-lo.
3. Use os botões de mais e menos para mudar a quantidade. A pinça sobre um produto já no pedido pergunta se quer remover.
4. Para uma observação, acione o microfone com a pinça, fale e acione de novo. O texto vai para o próximo produto adicionado. O reconhecimento é em inglês.
5. Acione "Finalize" para ver o recibo e "New Order" para recomeçar.

O mouse também funciona.

## Estado e próximos passos

Protótipo funcionando, sem testes automatizados.

Problemas conhecidos: os botões de categoria não filtram o cardápio; a barra de quantidade cobre o nome do produto; observações ditadas depois do último produto não são anexadas a ele; o layout supõe tela grande; não há aviso quando a câmera é negada.

Próximos passos:

- Corrigir os problemas acima.
- Migrar para `@mediapipe/tasks-vision`.
- Trocar o Tailwind Play CDN por uma folha de estilo gerada.
- Escapar o texto da observação antes de montar o recibo.

## Licença

Ainda sem arquivo de licença.

Autor: [Paul Pessoa](https://github.com/paulpessoa)
