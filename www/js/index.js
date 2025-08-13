// Ajusta a altura do conteúdo para caber entre header e footer
function ajustarAlturaConteudo() {
  const header = document.querySelector('.custom-navbar');
  const footer = document.querySelector('.toolbar');
  const content = document.querySelector('.page-content');

  if (header && footer && content) {
    const headerHeight = header.offsetHeight || 0;
    const footerHeight = footer.offsetHeight || 0;
    content.style.height = `calc(100vh - ${headerHeight + footerHeight}px)`;
  }
}

window.addEventListener('load', ajustarAlturaConteudo);
window.addEventListener('resize', ajustarAlturaConteudo);

// Carregamento inicial dos dados
document.addEventListener('DOMContentLoaded', () => {
  carregarConfig(() => {
    if (window.APP_CONFIG?.API_BASE_URL) {
      carregarProdutos(window.APP_CONFIG.API_BASE_URL);
    } else {
      console.error("⚠️ API_BASE_URL não encontrado no config.json");
      // Caso não tenha API, tenta pegar do localStorage
      const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
      if (produtos.length > 0) {
        renderizarProdutos(produtos);
      }
    }

    atualizarContadorCarrinho();
    carregarDadosUsuario();
    configurarAlteracaoFotoPerfil();
    configurarBotaoPerfil();
  });

  // Opcional: buscar produtos ao digitar na busca
  const searchInput = document.getElementById("search");
  searchInput?.addEventListener("input", () => {
    const termo = searchInput.value.toLowerCase();
    const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
    const filtrados = produtos.filter(p => p.nome.toLowerCase().includes(termo));
    renderizarProdutos(filtrados);
  });
});

// Busca configuração API externa
function carregarConfig(callback) {
  fetch('js/config.json')
    .then(response => {
      if (!response.ok) throw new Error("Erro ao carregar config.json");
      return response.json();
    })
    .then(config => {
      window.APP_CONFIG = config;
      console.log("✅ Config carregada:", config);
      if (callback) callback();
    })
    .catch(error => {
      console.error("❌ Falha ao carregar config.json:", error.message);
      if (callback) callback();
    });
}

// Busca lista de produtos da API
function carregarProdutos(apiBaseUrl) {
  fetch(`${apiBaseUrl}/produtos`)
    .then(response => {
      if (!response.ok) throw new Error("Erro ao buscar produtos da API");
      return response.json();
    })
    .then(produtos => {
      if (!Array.isArray(produtos)) throw new Error("Dados inválidos da API");
      localStorage.setItem('produtos', JSON.stringify(produtos));
      console.log("✅ Produtos salvos no LocalStorage");
      renderizarProdutos(produtos);
    })
    .catch(error => {
      console.error("❌ Erro ao buscar produtos:", error.message);
      // Se falhar, tenta carregar do localStorage
      const produtos = JSON.parse(localStorage.getItem('produtos')) || [];
      if (produtos.length > 0) {
        renderizarProdutos(produtos);
      }
    });
}

// Renderiza produtos na página
function renderizarProdutos(produtos) {
  const $produtos = $("#produtos");
  $produtos.empty();

  produtos.forEach(produto => {
    const preco = parseFloat(produto.preco_promocional || produto.preco) || 0;
    const precoFormatado = preco.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });

    const produtoHTML = `
      <div class="item-card">
        <a data-id="${produto.id}" href="#" class="item">
          <div>
            <div class="img-container">
              <img src="${produto.imagem}" alt="${produto.nome}">
            </div>
            <div class="nome-rating">
              <span class="color-gray">${produto.nome}</span>
              <span class="bold margin-right">
                <i class="mdi mdi-star"></i>
                ${produto.rating || "0"}
              </span>
            </div>
            <div class="price">${precoFormatado}</div>
          </div>
        </a>
      </div>
    `;

    $produtos.append(produtoHTML);
  });

  // Evento para clique no produto
  $(".item").on('click', function (e) {
    e.preventDefault();
    const id = $(this).attr('data-id');
    localStorage.setItem('detalhe', id);
    // Navegação fictícia - substitua conforme seu router ou lógica
    alert(`Abrir detalhes do produto ID: ${id}`);
  });
}

// Atualiza contador do carrinho (exemplo)
function atualizarContadorCarrinho() {
  setTimeout(() => {
    const carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    // Aqui você pode atualizar um badge ou elemento com o número de itens
    // Exemplo (caso tenha um elemento no HTML): 
    // document.querySelector('.btn-cart').setAttribute('data-count', carrinho.length);
  }, 300);
}

// Carrega dados do usuário logado e atualiza UI
function carregarDadosUsuario() {
  const usuario = JSON.parse(localStorage.getItem("usuarioLogado"));

  if (!usuario) {
    console.warn("⚠️ Nenhum usuário logado encontrado.");
    return;
  }

  const nomeElem = document.getElementById("nome-usuario");
  const emailElem = document.getElementById("email-usuario");
  const imgGrande = document.getElementById("img-usuario");
  const imgPequena = document.querySelector(".perfil-img");

  if (nomeElem) nomeElem.textContent = usuario.nome || "Usuário";
  if (emailElem) emailElem.textContent = usuario.email || "Sem e-mail";

  const fotoSalva = localStorage.getItem("fotoPerfilUsuario");
  if (fotoSalva) {
    if (imgGrande) imgGrande.src = fotoSalva;
    if (imgPequena) imgPequena.src = fotoSalva;
  }
}

// Configura mudança da foto de perfil
function configurarAlteracaoFotoPerfil() {
  const btnAlterar = document.getElementById("btn-mudar-foto");
  const inputFoto = document.getElementById("input-foto");
  const imgPerfilPequena = document.querySelector(".perfil-img");
  const imgPerfilGrande = document.getElementById("img-usuario");

  btnAlterar?.addEventListener("click", () => {
    inputFoto?.click();
  });

  inputFoto?.addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (e) {
      const base64 = e.target.result;
      localStorage.setItem("fotoPerfilUsuario", base64);
      if (imgPerfilPequena) imgPerfilPequena.src = base64;
      if (imgPerfilGrande) imgPerfilGrande.src = base64;
      console.log("📸 Foto de perfil atualizada localmente");
    };
    reader.readAsDataURL(file);
  });
}

// Configura botão de abrir/fechar perfil
function configurarBotaoPerfil() {
  const btnPerfil = document.getElementById("abrirPerfil");
  const infoBox = document.getElementById("perfil-info");

  btnPerfil?.addEventListener("click", (e) => {
    e.preventDefault();
    infoBox.classList.toggle("mostrar");
  });

  // Fecha a caixa se clicar fora dela
  document.addEventListener("click", (event) => {
    if (!infoBox.contains(event.target) && event.target !== btnPerfil) {
      infoBox.classList.remove("mostrar");
    }
  });
}
