document.getElementById("btn-validar").addEventListener("click", async () => {
  const token = document.getElementById("token").value;
  const resultado = document.getElementById("resultado-token");
  resultado.style.display = "block";

  try {
    const resp = await fetch("http://localhost:3333/access/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    });
    const dados = await resp.json();
    if (dados.valido) {
      resultado.innerHTML = `<strong>✅ Acesso válido!</strong> Aluno: ${dados.alunoId}`;
      resultado.style.background = "#f0fdf4";
      resultado.style.borderColor = "#86efac";
    } else {
      resultado.innerHTML = "<strong>❌ Token inválido, expirado ou revogado.</strong>";
      resultado.style.background = "#fef2f2";
      resultado.style.borderColor = "#fecaca";
    }
  } catch (err) {
    resultado.innerHTML = `<strong>Não foi possível conectar à API.</strong><br><small>${err.message}</small>`;
    resultado.style.background = "#fef2f2";
    resultado.style.borderColor = "#fecaca";
  }
});
