// js/configLoader.js
function carregarConfig(callback) {
  fetch('js/config.json')
    .then((response) => {
      if (!response.ok) throw new Error("Erro ao carregar config.json");
      return response.json();
    })
    .then((config) => {
      window.API_BASE_URL = config.API_BASE_URL;
      window.ATUALIZACAO_OBRIGATORIA = config.ATUALIZACAO_OBRIGATORIA;
      console.log("✅ Config carregada:", config);
      if (callback) callback(config);
    })
    .catch((error) => {
      console.error("❌ Falha ao carregar config.json:", error);
      alert("Erro ao carregar configuração do aplicativo.");
    });
}