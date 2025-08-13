// Abrir sheet ao clicar no ícone de perfil
document.addEventListener("DOMContentLoaded", () => {
  const btnPerfil = document.getElementById("btn-perfil");
  const nomeEl = document.getElementById("nome-usuario");
  const emailEl = document.getElementById("email-usuario");
  const imgUsuario = document.getElementById("img-usuario");
  const inputFoto = document.getElementById("input-foto");

  if (btnPerfil) {
    btnPerfil.addEventListener("click", () => {
      const usuario = JSON.parse(localStorage.getItem("usuarioLogado")) || {
        nome: "Usuário",
        email: "email@email.com"
      };

      nomeEl.textContent = usuario.nome;
      emailEl.textContent = usuario.email;

      // Se houver foto salva no localStorage, usar
      const fotoSalva = localStorage.getItem("foto_perfil");
      if (fotoSalva) {
        imgUsuario.src = fotoSalva;
        btnPerfil.querySelector("img").src = fotoSalva;
      } else {
        imgUsuario.src = "img/perfil_padrao.jpg";
      }

      app.sheet.open('.my-sheet-user');
    });
  }

  // Alterar foto
  document.getElementById("btn-mudar-foto").addEventListener("click", () => {
    inputFoto.click();
  });

  inputFoto.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (evt) {
      const base64 = evt.target.result;
      imgUsuario.src = base64;
      btnPerfil.querySelector("img").src = base64;
      localStorage.setItem("foto_perfil", base64);
    };
    reader.readAsDataURL(file);
  });
});
