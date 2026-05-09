# O Rei do Sabor | Compras, Fornecedores e Ressuprimento

Ferramenta digital educativa para encerramento de uma Unidade Curricular de Armazenagem em curso técnico de logística.

## Objetivo educacional

Apresentar, simular e discutir decisões logísticas de compras, cadastro de fornecedores, negociação e ressuprimento em uma operação de alimentos prontos para consumo.

## Empresa simulada

O Rei do Sabor é uma empresa fictícia localizada em Guarulhos/SP. Atua com frangos assados, cortes assados, combos, kits corporativos e bandejas para eventos, atendendo clientes pessoa física e pessoa jurídica.

A operação considera sazonalidade, validade curta, controle de temperatura, giro de estoque, planejamento de compras e confiabilidade dos fornecedores.

## Tecnologias usadas

- HTML5
- CSS3
- JavaScript puro
- Bootstrap 5
- Chart.js
- Componentes visuais em CSS/JS

## Estrutura de arquivos

```text
/index.html
/pages/fluxograma.html
/pages/necessidades.html
/pages/modalidades.html
/pages/fornecedores.html
/pages/negociacao.html
/pages/ressuprimento.html
/pages/dashboard.html
/css/style.css
/js/app.js
/js/dados.js
/assets/logo-rei-do-sabor.png
/README.md
```

## Como executar localmente

Abra o arquivo `index.html` em um navegador moderno. Como o projeto é estático, não precisa de backend.

Também é possível servir a pasta com um servidor local simples, se desejar:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Como usar em apresentacao

1. Comece pela pagina inicial para contextualizar a empresa.
2. Use o fluxograma para explicar o processo completo de compras.
3. Demonstre o simulador de necessidade de compra.
4. Compare modalidades de compras e seus riscos.
5. Abra o cadastro de fornecedores e aplique o checklist ponderado.
6. Mostre as simulações de negociação.
7. Finalize com ressuprimento e dashboard consolidado.

## Modulos

- **Fluxograma de compras:** 20 etapas com cards explicativos.
- **Necessidades de compras:** fórmulas, exemplos e simulador.
- **Modalidades de compras:** cards e tabela comparativa.
- **Cadastro de fornecedores:** dados cadastrais, logísticos, comerciais e de qualidade.
- **Checklist:** pontuação ponderada de 0 a 100.
- **Negociação:** técnicas e matriz de decisão.
- **Ressuprimento:** simulações de matéria-prima perecível e embalagem.
- **Dashboard:** gráficos, indicadores e itens críticos.

## Observação

Todos os dados, fornecedores, CNPJs, valores, indicadores e resultados são fictícios e foram criados apenas para finalidade didática.
