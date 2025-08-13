// js/login.js

function inicializarLogin() {
  const form = document.getElementById("form-login");
  const erro = document.getElementById("erro-msg");

  if (!form) {
    console.warn("⚠️ Formulário de login não encontrado.");
    return;
  }

  // Carrega o config.json antes de continuar
  carregarConfig(() => {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      const email = form.email?.value.trim();
      const senha = form.senha?.value.trim();

      if (!email || !senha) {
        erro.textContent = "Preencha todos os campos.";
        return;
      }

      try {
        app.preloader.show();

        if (!window.API_BASE_URL) {
          throw new Error("API_BASE_URL não carregada.");
        }

        // Chamada POST para a rota de login da API
        const res = await fetch(`${window.API_BASE_URL}/login`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, senha })
        });

        if (!res.ok) {
          if (res.status === 401) {
            erro.textContent = "E-mail ou senha inválidos.";
          } else {
            erro.textContent = "Erro ao conectar com o servidor.";
          }
          app.preloader.hide();
          return;
        }

        const usuario = await res.json();

        // A API deve retornar um objeto { usuario: { id, nome, email } }
        if (!usuario || !usuario.usuario) {
          erro.textContent = "Usuário inválido.";
          app.preloader.hide();
          return;
        }

        const usuarioFinal = {
          id: usuario.usuario.id,
          nome: usuario.usuario.nome || "Usuário",
          email: usuario.usuario.email,
        };

        // Salvar dados do usuário na sessão e localStorage
        sessionStorage.setItem("usuario_id", usuarioFinal.id);
        sessionStorage.setItem("usuario_nome", usuarioFinal.nome);
        localStorage.setItem("usuarioLogado", JSON.stringify(usuarioFinal));

        console.log(`✅ Login: ${usuarioFinal.nome} (ID: ${usuarioFinal.id})`);

        setTimeout(() => {
          app.preloader.hide();
          app.views.main.router.navigate("/index/", {
            animate: true,
            reloadCurrent: true,
            ignoreCache: true,
          });
        }, 300);

      } catch (err) {
        console.error("❌ Erro ao logar:", err);
        erro.textContent = "Erro de conexão com o servidor. Verifique sua internet.";
        app.preloader.hide();
      }
    });
  });
}

// Função para carregar o config.json, com fallback para dois caminhos possíveis
function carregarConfig(callback) {
  fetch('js/config.json')
    .then(res => {
      if (!res.ok) throw new Error("Erro ao carregar js/config.json");
      return res.json();
    })
    .catch(() => {
      // Tenta na raiz se falhar
      return fetch('config.json')
        .then(res => {
          if (!res.ok) throw new Error("Erro ao carregar config.json");
          return res.json();
        });
    })
    .then(config => {
      window.API_BASE_URL = config.API_BASE_URL;
      console.log("✅ API_BASE_URL carregada:", window.API_BASE_URL);
      callback && callback();
    })
    .catch(err => {
      console.error("❌ Falha ao carregar config.json:", err.message);
      const erro = document.getElementById("erro-msg");
      if (erro) erro.textContent = "Falha ao carregar configurações.";
    });
}











