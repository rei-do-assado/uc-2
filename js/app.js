const raiz = location.pathname.includes("/pages/") ? ".." : ".";

function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function numero(valor) {
  return valor.toLocaleString("pt-BR");
}

function $(seletor) {
  return document.querySelector(seletor);
}

const graficosAtivos = {};

function preencherLayout(paginaAtual = "inicio") {
  const nav = $("#app-nav");
  const footer = $("#app-footer");
  if (!nav) return;

  const itens = [
    ["inicio", "Início", `${raiz}/index.html`],
    ["fluxograma", "Fluxograma", `${raiz}/pages/fluxograma.html`],
    ["necessidades", "Necessidades", `${raiz}/pages/necessidades.html`],
    ["modalidades", "Modalidades", `${raiz}/pages/modalidades.html`],
    ["fornecedores", "Fornecedores", `${raiz}/pages/fornecedores.html`],
    ["negociacao", "Negociação", `${raiz}/pages/negociacao.html`],
    ["ressuprimento", "Ressuprimento", `${raiz}/pages/ressuprimento.html`],
    ["dashboard", "Dashboard", `${raiz}/pages/dashboard.html`]
  ];

  nav.innerHTML = `
    <nav class="navbar navbar-expand-lg fixed-top">
      <div class="container">
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="${raiz}/index.html">
          <img class="brand-logo" src="${raiz}/assets/logo-rei-do-sabor.png" alt="Logo O Rei do Sabor" onerror="this.replaceWith(Object.assign(document.createElement('div'),{className:'logo-fallback',textContent:'RS'}))">
          <span>O Rei do Sabor</span>
        </a>
        <button class="navbar-toggler bg-light" type="button" data-bs-toggle="collapse" data-bs-target="#menuPrincipal" aria-label="Abrir menu">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="menuPrincipal">
          <ul class="navbar-nav ms-auto">
            ${itens.map(([id, label, href]) => `<li class="nav-item"><a class="nav-link ${id === paginaAtual ? "active" : ""}" href="${href}">${label}</a></li>`).join("")}
          </ul>
        </div>
      </div>
    </nav>`;

  if (footer) {
    footer.innerHTML = `<footer><div class="container d-flex flex-column flex-md-row justify-content-between gap-2"><span>O Rei do Sabor | Ferramenta didática de logística</span><span>Dados fictícios para educação profissional técnica</span></div></footer>`;
  }
}

function ativarAnimacoes() {
  document.querySelectorAll(".fade-in").forEach(el => observador.observe(el));
  document.querySelectorAll("[data-bs-toggle='tooltip']").forEach(el => new bootstrap.Tooltip(el));
}

const observador = new IntersectionObserver(entradas => {
  entradas.forEach(entrada => {
    if (entrada.isIntersecting) entrada.target.classList.add("visivel");
  });
}, { threshold: .12 });

function animarContadores() {
  document.querySelectorAll("[data-counter]").forEach(el => {
    const alvo = Number(el.dataset.counter);
    let atual = 0;
    const passo = Math.max(1, Math.ceil(alvo / 38));
    const intervalo = setInterval(() => {
      atual += passo;
      if (atual >= alvo) {
        atual = alvo;
        clearInterval(intervalo);
      }
      el.textContent = numero(atual);
    }, 24);
  });
}

function grafico(id, tipo, dados, opcoes = {}) {
  const canvas = document.getElementById(id);
  if (!canvas) return null;
  if (graficosAtivos[id]) graficosAtivos[id].destroy();
  graficosAtivos[id] = new Chart(canvas, {
    type: tipo,
    data: dados,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: "bottom" } },
      scales: tipo === "pie" || tipo === "doughnut" ? {} : { y: { beginAtZero: true } },
      ...opcoes
    }
  });
  return graficosAtivos[id];
}

function dadosDemandaTop() {
  return skus.slice(0, 8).map(s => ({ nome: s.nome.replace("Frango ", ""), valor: s.demandaMensal }));
}

function iniciarHome() {
  preencherLayout("inicio");
  animarContadores();
  ativarAnimacoes();
}

function iniciarFluxograma() {
  preencherLayout("fluxograma");
  const grid = $("#fluxoGrid");
  grid.innerHTML = etapasFluxo.map(e => `<button class="flow-step text-start fade-in" data-id="${e.id}"><strong>${e.nome}</strong><small class="d-block text-muted mt-2">${e.participantes}</small></button>`).join("");
  grid.addEventListener("click", ev => {
    const botao = ev.target.closest("[data-id]");
    if (!botao) return;
    const etapa = etapasFluxo.find(e => e.id === Number(botao.dataset.id));
    $("#modalFluxoTitulo").textContent = `${etapa.id}. ${etapa.nome}`;
    $("#modalFluxoCorpo").innerHTML = `
      <p><strong>O que significa:</strong> ${etapa.significado}</p>
      <p><strong>Quem participa:</strong> ${etapa.participantes}.</p>
      <p><strong>Tempo médio:</strong> ${etapa.tempo}.</p>
      <p><strong>Recursos envolvidos:</strong> ${etapa.recursos}</p>
      <p><strong>Custo operacional estimado:</strong> ${etapa.custo}.</p>
      <p><strong>Exemplo prático:</strong> ${etapa.exemplo}</p>
      <p class="mb-0"><strong>Risco se mal executada:</strong> ${etapa.risco}</p>`;
    bootstrap.Modal.getOrCreateInstance($("#modalFluxo")).show();
  });
  ativarAnimacoes();
}

function classificarRisco(atual, ponto) {
  if (atual < ponto) return ["Risco de ruptura", "risco"];
  if (atual <= ponto * 1.25) return ["Atenção", "atencao"];
  return ["Sem risco", "ok"];
}

function calcularNecessidade(dados) {
  const demandaLead = dados.consumo * dados.lead;
  const ponto = demandaLead + dados.seguranca;
  const necessidade = Math.max(0, dados.maximo - dados.atual);
  const cobertura = dados.atual / dados.consumo;
  const [texto, classe] = classificarRisco(dados.atual, ponto);
  return { demandaLead, ponto, necessidade, cobertura, texto, classe };
}

function iniciarNecessidades() {
  preencherLayout("necessidades");
  const corpo = $("#tabelaExemplos");
  corpo.innerHTML = exemplosNecessidade.map(ex => {
    const r = calcularNecessidade(ex);
    return `<tr><td>${ex.nome}</td><td>${ex.consumo}</td><td>${ex.lead}</td><td>${ex.atual}</td><td>${r.ponto}</td><td>${r.necessidade} ${ex.unidade}</td><td><span class="status ${r.classe}">${r.texto}</span></td></tr>`;
  }).join("");

  $("#btnCalcularNecessidade").addEventListener("click", () => {
    const dados = {
      consumo: Number($("#consumo").value),
      lead: Number($("#lead").value),
      seguranca: Number($("#seguranca").value),
      atual: Number($("#atual").value),
      maximo: Number($("#maximo").value)
    };
    const r = calcularNecessidade(dados);
    $("#resultadoNecessidade").innerHTML = `
      <div class="app-card p-3 fade-in visivel">
        <span class="status ${r.classe}">${r.texto}</span>
        <h4 class="mt-3">Comprar ${numero(r.necessidade)} unidades</h4>
        <div class="mt-3">
          <h5>Cálculo passo a passo</h5>
          <ol class="mb-3">
            <li><strong>Demanda durante o lead time:</strong> consumo médio diário x lead time = ${numero(dados.consumo)} x ${numero(dados.lead)} = <strong>${numero(r.demandaLead)} unidades</strong>. Isso indica quanto a empresa tende a consumir enquanto aguarda o fornecedor entregar.</li>
            <li><strong>Ponto de pedido:</strong> demanda durante o lead time + estoque de segurança = ${numero(r.demandaLead)} + ${numero(dados.seguranca)} = <strong>${numero(r.ponto)} unidades</strong>. Quando o estoque chega nesse nível, a compra deve ser analisada.</li>
            <li><strong>Comparação com estoque atual:</strong> estoque atual = ${numero(dados.atual)} unidades. ${dados.atual < r.ponto ? `Como ${numero(dados.atual)} está abaixo de ${numero(r.ponto)}, existe risco de faltar produto antes da reposição chegar.` : `Como ${numero(dados.atual)} está igual ou acima de ${numero(r.ponto)}, a cobertura ainda suporta o lead time previsto.`}</li>
            <li><strong>Necessidade de compra:</strong> estoque máximo - estoque atual = ${numero(dados.maximo)} - ${numero(dados.atual)} = <strong>${numero(r.necessidade)} unidades</strong>. Esse volume recompõe o estoque até o limite planejado.</li>
            <li><strong>Cobertura de estoque:</strong> estoque atual / consumo médio diário = ${numero(dados.atual)} / ${numero(dados.consumo)} = <strong>${r.cobertura.toFixed(1)} dias</strong>. Esse número mostra por quantos dias o estoque atual sustenta a operação.</li>
          </ol>
        </div>
        <p class="mb-0">${dados.atual < r.ponto ? "O estoque atual está abaixo do ponto de pedido; a reposição deve ser priorizada." : "O estoque cobre o lead time, mas deve ser acompanhado conforme sazonalidade e validade."}</p>
      </div>`;
  });

  grafico("graficoCobertura", "bar", {
    labels: exemplosNecessidade.map(e => e.nome),
    datasets: [{ label: "Cobertura em dias", data: exemplosNecessidade.map(e => (e.atual / e.consumo).toFixed(1)), backgroundColor: "#e85d24" }]
  });
  ativarAnimacoes();
}

function iniciarModalidades() {
  preencherLayout("modalidades");
  $("#cardsModalidades").innerHTML = modalidades.map(m => `
    <div class="col-md-6 col-xl-4 fade-in">
      <article class="app-card h-100 p-4">
        <span class="badge-soft">${m.pereciveis} para perecíveis</span>
        <h3 class="h5 mt-3">${m.nome}</h3>
        <p>${m.conceito}</p>
        <p><strong>Quando usar:</strong> ${m.quando}</p>
        <p><strong>Exemplo:</strong> ${m.exemplo}</p>
        <p class="mb-0"><strong>Risco:</strong> ${m.riscos}</p>
      </article>
    </div>`).join("");
  $("#tabelaModalidades").innerHTML = modalidades.map(m => `<tr><td>${m.nome}</td><td>${m.tempo}</td><td>${m.documentos}</td><td>${m.custo}</td><td>${m.vantagem}</td><td>${m.pereciveis}</td></tr>`).join("");
  ativarAnimacoes();
}

function iniciarFornecedores() {
  preencherLayout("fornecedores");
  const tbody = $("#tabelaFornecedores");
  const categoria = $("#filtroCategoria");
  [...new Set(fornecedores.map(f => f.categoria))].forEach(c => categoria.insertAdjacentHTML("beforeend", `<option>${c}</option>`));

  function renderizar() {
    const cat = categoria.value;
    const lead = Number($("#filtroLead").value || 99);
    const distancia = Number($("#filtroDistancia").value || 999);
    const homologado = $("#filtroHomologado").checked;
    const filtrados = fornecedores.filter(f => (!cat || f.categoria === cat) && f.leadTime <= lead && f.distancia <= distancia && (!homologado || f.homologado));
    tbody.innerHTML = filtrados.map(f => `<tr class="${f.nota < 70 ? "table-warning" : ""}"><td>${f.codigo}</td><td>${f.fantasia}</td><td>${f.categoria}</td><td>${f.distancia} km</td><td>${f.leadTime} dias</td><td>${f.sla}%</td><td><span class="status ${f.homologado ? "ok" : "atencao"}">${f.homologado ? "Homologado" : "Observação"}</span></td><td><button class="btn btn-sm btn-fire" data-fornecedor="${f.codigo}">Ficha</button></td></tr>`).join("");
  }

  document.querySelectorAll("#filtroCategoria,#filtroLead,#filtroDistancia,#filtroHomologado").forEach(el => el.addEventListener("input", renderizar));
  tbody.addEventListener("click", ev => {
    const btn = ev.target.closest("[data-fornecedor]");
    if (!btn) return;
    const f = fornecedores.find(item => item.codigo === btn.dataset.fornecedor);
    $("#modalFornecedorTitulo").textContent = `${f.codigo} | ${f.razaoSocial}`;
    $("#modalFornecedorCorpo").innerHTML = `
      <div class="row g-3">
        <div class="col-md-6"><strong>Endereço:</strong> ${f.endereco}, ${f.bairro}, ${f.cidade}<br><strong>Contato:</strong> ${f.contato} | ${f.telefone}<br><strong>E-mail:</strong> ${f.email}<br><strong>Horário:</strong> ${f.horario}</div>
        <div class="col-md-6"><strong>Lead time:</strong> ${f.leadTime} dias<br><strong>Entrega refrigerada:</strong> ${f.refrigerada}<br><strong>Janela:</strong> ${f.janela}<br><strong>Frete médio:</strong> ${moeda(f.frete)}<br><strong>Política de devolução:</strong> ${f.devolucao}</div>
        <div class="col-12"><strong>Comercial:</strong> ${f.pagamento}, prazo ${f.prazo}, desconto por volume: ${f.descontoVolume}, reajuste: ${f.reajuste}.</div>
        <div class="col-12"><strong>Qualidade:</strong> alvará ${f.alvara}, documentação ${f.fiscal}, pontualidade ${f.pontualidade}%, atendimento completo ${f.completo}%.</div>
      </div>`;
    bootstrap.Modal.getOrCreateInstance($("#modalFornecedor")).show();
  });

  $("#btnExemploFornecedor").addEventListener("click", () => {
    $("#cadRazao").value = "Nova Distribuidora Pimentas e Molhos Ltda.";
    $("#cadCategoria").value = "Condimentos e molhos especiais";
    $("#cadLead").value = 2;
    $("#cadDistancia").value = 14;
    $("#cadEmail").value = "contato@pimentasemolhos.example";
  });

  $("#formFornecedor").addEventListener("submit", ev => {
    ev.preventDefault();
    ev.currentTarget.classList.add("was-validated");
    if (!ev.currentTarget.checkValidity()) return;
    $("#alertaCadastro").innerHTML = `<div class="alert alert-success">Fornecedor simulado validado para análise cadastral. Em um sistema real, ele seguiria para homologação.</div>`;
  });

  document.querySelectorAll(".notaFornecedor").forEach(input => {
    input.addEventListener("input", () => {
      const saida = document.querySelector(`[data-valor-nota="${input.dataset.criterio}"]`);
      if (saida) saida.textContent = `${input.value}%`;
      calcularChecklistFornecedor();
    });
  });
  $("#btnCalcularFornecedor").addEventListener("click", calcularChecklistFornecedor);
  renderizar();
  calcularChecklistFornecedor();
  ativarAnimacoes();
}

function calcularChecklistFornecedor() {
  const pesos = [25, 20, 15, 15, 10, 5, 5, 5];
  const notas = [...document.querySelectorAll(".notaFornecedor")].map(el => Number(el.value));
  notas.forEach((nota, i) => {
    const saida = document.querySelector(`[data-valor-nota="${i}"]`);
    if (saida) saida.textContent = `${nota}%`;
  });
  const pontuacao = notas.reduce((acc, nota, i) => acc + (nota / 100) * pesos[i], 0);
  let classe = "Fornecedor não recomendado";
  if (pontuacao >= 85) classe = "Fornecedor estratégico";
  else if (pontuacao >= 70) classe = "Fornecedor homologado";
  else if (pontuacao >= 50) classe = "Fornecedor em observação";
  $("#resultadoChecklist").innerHTML = `<h4>${pontuacao.toFixed(1)} pontos</h4><div class="progress mb-3"><div class="progress-bar" style="width:${pontuacao}%"></div></div><p><strong>${classe}</strong></p><p>Recomendação: avaliar qualidade, prazo de pagamento e desconto por volume antes de fechar contrato mensal. Para alimentos perecíveis, pontualidade e documentação devem pesar mais que o menor preço.</p><p class="mb-0"><strong>Leitura didática:</strong> cada barra representa uma nota percentual do critério. A nota final aplica o peso de cada critério sobre a porcentagem selecionada.</p>`;
}

function iniciarNegociacao() {
  preencherLayout("negociacao");
  $("#cardsTecnicas").innerHTML = tecnicasNegociacao.map(t => `<div class="col-md-6 fade-in"><article class="app-card h-100 p-4"><h3 class="h5">${t.nome}</h3><p>${t.conceito}</p><p><strong>Como aplicar:</strong> ${t.aplicar}</p><p><strong>Frase:</strong> "${t.frase}"</p><p><strong>Ganho:</strong> ${t.ganho}</p><p class="mb-0"><strong>Risco:</strong> ${t.risco}</p></article></div>`).join("");
  const consumo = 2800, a = 1.20, b = 1.08;
  const economiaMensal = (a - b) * consumo;
  $("#simulacaoEmbalagem").innerHTML = `Fornecedor A: ${moeda(a)} | Fornecedor B: ${moeda(b)} | Consumo: ${numero(consumo)} unidades. Economia mensal negociando com B: <strong>${moeda(economiaMensal)}</strong>. Economia anual: <strong>${moeda(economiaMensal * 12)}</strong>.`;
  grafico("graficoMatriz", "bar", {
    labels: ["Fornecedor A", "Fornecedor B", "Fornecedor C"],
    datasets: [
      { label: "Preço", data: [82, 78, 90], backgroundColor: "#e85d24" },
      { label: "Confiabilidade", data: [88, 94, 65], backgroundColor: "#8f1d14" },
      { label: "Lead time/validade", data: [86, 90, 70], backgroundColor: "#f6b73c" }
    ]
  });
  ativarAnimacoes();
}

function iniciarRessuprimento() {
  preencherLayout("ressuprimento");
  const select = $("#selectRessuprimento");
  simulacoesRessuprimento.forEach((s, i) => select.insertAdjacentHTML("beforeend", `<option value="${i}">${s.material}</option>`));
  select.addEventListener("change", () => preencherSimulacaoRessuprimento(simulacoesRessuprimento[select.value]));
  $("#btnCalcularRessuprimento").addEventListener("click", () => calcularRessuprimento({
    material: $("#resMaterial").value,
    atual: Number($("#resAtual").value),
    consumo: Number($("#resConsumo").value),
    lead: Number($("#resLead").value),
    seguranca: Number($("#resSeguranca").value),
    maximo: Number($("#resMaximo").value),
    preco: Number($("#resPreco").value),
    frete: Number($("#resFrete").value),
    unidade: $("#resUnidade").value
  }));
  preencherSimulacaoRessuprimento(simulacoesRessuprimento[0]);
  ativarAnimacoes();
}

function preencherSimulacaoRessuprimento(s) {
  $("#resMaterial").value = s.material;
  $("#resAtual").value = s.atual;
  $("#resConsumo").value = s.consumo;
  $("#resLead").value = s.lead;
  $("#resSeguranca").value = s.seguranca;
  $("#resMaximo").value = s.maximo;
  $("#resPreco").value = s.preco;
  $("#resFrete").value = s.frete;
  $("#resUnidade").value = s.unidade;
  calcularRessuprimento(s);
}

function calcularRessuprimento(s) {
  const demandaLead = s.consumo * s.lead;
  const ponto = demandaLead + s.seguranca;
  const qtd = Math.max(0, s.maximo - s.atual);
  const custoProdutos = qtd * s.preco;
  const total = custoProdutos + s.frete;
  const [texto, classe] = classificarRisco(s.atual, ponto);
  $("#resultadoRessuprimento").innerHTML = `
    <div class="app-card p-4 fade-in visivel">
      <span class="status ${classe}">${texto}</span>
      <h4 class="mt-3">Comprar ${numero(qtd)} ${s.unidade}</h4>
      <div class="mt-3">
        <h5>Cálculo passo a passo</h5>
        <ol>
          <li><strong>Demanda durante o lead time:</strong> consumo médio diário x lead time = ${numero(s.consumo)} x ${numero(s.lead)} = <strong>${numero(demandaLead)} ${s.unidade}</strong>. Esse é o consumo previsto enquanto o pedido ainda não chegou.</li>
          <li><strong>Ponto de pedido:</strong> demanda durante o lead time + estoque de segurança = ${numero(demandaLead)} + ${numero(s.seguranca)} = <strong>${numero(ponto)} ${s.unidade}</strong>. Esse ponto dispara a necessidade de reposição.</li>
          <li><strong>Análise do estoque atual:</strong> estoque atual = ${numero(s.atual)} ${s.unidade}. ${s.atual < ponto ? `Como está abaixo do ponto de pedido, a compra deve ser feita para evitar ruptura.` : `Como está acima do ponto de pedido, a compra pode ser programada com menor urgência.`}</li>
          <li><strong>Quantidade a comprar:</strong> estoque máximo - estoque atual = ${numero(s.maximo)} - ${numero(s.atual)} = <strong>${numero(qtd)} ${s.unidade}</strong>. O objetivo é recompor o estoque até o limite planejado.</li>
          <li><strong>Custo dos produtos:</strong> quantidade a comprar x preço unitário = ${numero(qtd)} x ${moeda(s.preco)} = <strong>${moeda(custoProdutos)}</strong>.</li>
          <li><strong>Custo total com frete:</strong> custo dos produtos + frete = ${moeda(custoProdutos)} + ${moeda(s.frete)} = <strong>${moeda(total)}</strong>.</li>
        </ol>
      </div>
      <div class="table-responsive mt-3"><table class="table table-sm"><tbody>
        <tr><td>Demanda durante o lead time</td><td>${numero(demandaLead)} ${s.unidade}</td></tr>
        <tr><td>Ponto de pedido</td><td>${numero(ponto)} ${s.unidade}</td></tr>
        <tr><td>Custo dos produtos</td><td>${moeda(custoProdutos)}</td></tr>
        <tr><td>Custo total com frete</td><td>${moeda(total)}</td></tr>
      </tbody></table></div>
      <p><strong>Recomendação logística:</strong> ${s.atual < ponto ? "repor antes da ruptura, conferir recebimento e alinhar janela de entrega." : "acompanhar consumo e evitar compra antes da necessidade real."}</p>
    </div>`;
}

function iniciarDashboard() {
  preencherLayout("dashboard");
  preencherFiltrosDashboard();
  document.querySelectorAll(".filtro-dashboard").forEach(el => el.addEventListener("input", atualizarDashboard));
  document.querySelectorAll('[data-bs-toggle="tab"]').forEach(tab => {
    tab.addEventListener("shown.bs.tab", () => Object.values(graficosAtivos).forEach(g => g.resize()));
  });
  atualizarDashboard();
  ativarAnimacoes();
}

function preencherFiltrosDashboard() {
  document.querySelectorAll(".select-mes-dashboard").forEach(select => {
    if (select.options.length > 1) return;
    meses.forEach((mes, i) => select.insertAdjacentHTML("beforeend", `<option value="${i}">${mes}</option>`));
  });
  document.querySelectorAll(".select-sku-dashboard").forEach(select => {
    if (select.options.length > 1) return;
    skus.forEach(s => select.insertAdjacentHTML("beforeend", `<option value="${s.codigo}">${s.codigo} - ${s.nome}</option>`));
  });
  const segmentos = [...new Set(fornecedores.map(f => f.categoria))];
  const selectSegmento = $("#dashSegmentoFornecedor");
  if (selectSegmento && selectSegmento.options.length <= 1) segmentos.forEach(s => selectSegmento.insertAdjacentHTML("beforeend", `<option>${s}</option>`));
}

function mesesSelecionados(mes, trimestre) {
  if (mes !== "") return [Number(mes)];
  if (trimestre !== "") {
    const inicio = Number(trimestre) * 3;
    return [inicio, inicio + 1, inicio + 2];
  }
  return meses.map((_, i) => i);
}

function skusSelecionados(codigo) {
  return codigo ? skus.filter(s => s.codigo === codigo) : skus;
}

function demandaFiltrada(sku, indicesMeses) {
  return indicesMeses.reduce((acc, i) => acc + sku.sazonalidade[i], 0);
}

function atualizarDashboard() {
  const mesesGlobais = mesesSelecionados($("#dashMes").value, $("#dashTrimestre").value);
  const listaSkus = skusSelecionados($("#dashSku").value);
  const totalCompras = listaSkus.reduce((acc, s) => acc + s.custo * demandaFiltrada(s, mesesGlobais), 0);
  $("#totalCompras").textContent = moeda(totalCompras);
  $("#itensAbaixo").textContent = listaSkus.filter(s => s.estoqueAtual < s.pontoPedido).length;
  $("#economiaNegociacao").textContent = moeda((1.20 - 1.08) * 2800 * mesesGlobais.length);
  $("#melhorFornecedor").textContent = [...fornecedores].sort((a, b) => b.nota - a.nota)[0].fantasia;

  const demandaPorSku = listaSkus.map(s => ({ nome: s.codigo, valor: demandaFiltrada(s, mesesGlobais) }));
  grafico("graficoDemanda", "bar", { labels: demandaPorSku.map(t => t.nome), datasets: [{ label: "Demanda filtrada", data: demandaPorSku.map(t => t.valor), backgroundColor: "#e85d24" }] });
  const categorias = [...new Set(listaSkus.map(s => s.categoria))];
  grafico("graficoCategorias", "doughnut", {
    labels: categorias,
    datasets: [{ data: categorias.map(c => listaSkus.filter(s => s.categoria === c).reduce((a, s) => a + s.custo * demandaFiltrada(s, mesesGlobais), 0)), backgroundColor: ["#8f1d14", "#e85d24", "#f6b73c", "#321b13", "#c97905", "#277a46"] }]
  });
  grafico("graficoFornecedores", "bar", { labels: fornecedores.map(f => f.fantasia), datasets: [{ label: "Pontuação", data: fornecedores.map(f => f.nota), backgroundColor: "#8f1d14" }] });
  grafico("graficoRisco", "bar", { labels: listaSkus.map(s => s.codigo), datasets: [{ label: "Risco de ruptura", data: listaSkus.map(s => Math.max(0, s.pontoPedido - s.estoqueAtual)), backgroundColor: "#b3261e" }] });
  grafico("graficoModalidades", "pie", {
    labels: modalidades.map(m => m.nome),
    datasets: [{ data: modalidades.map(m => listaSkus.filter(s => s.modalidade === m.nome).length || 0), backgroundColor: ["#8f1d14", "#e85d24", "#f6b73c", "#321b13", "#c97905", "#277a46"] }]
  });
  grafico("graficoEconomia", "bar", { labels: ["Período filtrado", "Projeção anual"], datasets: [{ label: "Economia", data: [(1.20 - 1.08) * 2800 * mesesGlobais.length, (1.20 - 1.08) * 2800 * 12], backgroundColor: "#277a46" }] });
  $("#tabelaCriticos").innerHTML = listaSkus.filter(s => s.estoqueAtual < s.pontoPedido).map(s => `<tr><td>${s.codigo}</td><td>${s.nome}</td><td>${s.estoqueAtual}</td><td>${s.pontoPedido}</td><td>${s.modalidade}</td></tr>`).join("");
  atualizarAbaDemandas();
  atualizarAbaFornecedores();
}

function atualizarAbaDemandas() {
  const mesesDemanda = mesesSelecionados($("#demandaMes").value, $("#demandaTrimestre").value);
  const lista = skusSelecionados($("#demandaSku").value);
  if ($("#demandaSku").value) {
    const sku = lista[0];
    grafico("graficoAnaliseDemanda", "line", {
      labels: mesesDemanda.map(i => meses[i]),
      datasets: [{ label: sku.nome, data: mesesDemanda.map(i => sku.sazonalidade[i]), borderColor: "#8f1d14", backgroundColor: "rgba(232,93,36,.22)", tension: .35, fill: true }]
    });
    $("#textoAnaliseDemanda").textContent = `Demanda total do período para ${sku.nome}: ${numero(demandaFiltrada(sku, mesesDemanda))} unidades simuladas.`;
    return;
  }
  grafico("graficoAnaliseDemanda", "bar", {
    labels: lista.map(s => s.codigo),
    datasets: [{ label: "Demanda por SKU no período", data: lista.map(s => demandaFiltrada(s, mesesDemanda)), backgroundColor: "#e85d24" }]
  });
  $("#textoAnaliseDemanda").textContent = `Análise comparativa de ${lista.length} SKUs no período selecionado. Use o filtro de SKU para detalhar a sazonalidade mensal de um produto.`;
}

function atualizarAbaFornecedores() {
  const mesesFornecedor = mesesSelecionados($("#fornecedorMes").value, $("#fornecedorTrimestre").value);
  const segmento = $("#dashSegmentoFornecedor").value;
  const ajusteSazonal = mesesFornecedor.includes(10) || mesesFornecedor.includes(11) ? -3 : mesesFornecedor.includes(0) ? 1 : 0;
  const lista = fornecedores.filter(f => !segmento || f.categoria === segmento);
  grafico("graficoAvaliacaoFornecedor", "radar", {
    labels: ["Nota geral", "SLA", "Pontualidade", "Entrega completa", "Qualidade sanitária"],
    datasets: lista.slice(0, 4).map((f, i) => ({
      label: f.fantasia,
      data: [f.nota + ajusteSazonal, f.sla + ajusteSazonal, f.pontualidade + ajusteSazonal, f.completo, f.sanitaria],
      borderColor: ["#8f1d14", "#e85d24", "#f6b73c", "#277a46"][i],
      backgroundColor: ["rgba(143,29,20,.16)", "rgba(232,93,36,.16)", "rgba(246,183,60,.22)", "rgba(39,122,70,.16)"][i]
    }))
  }, { scales: { r: { beginAtZero: true, max: 100 } } });
  $("#textoAnaliseFornecedor").textContent = segmento ? `Segmento filtrado: ${segmento}.` : "Comparativo de avaliação dos fornecedores com ajuste sazonal simulado por período.";
}


