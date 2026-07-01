// script.js

const TOKEN_ENDPOINT = "/.netlify/functions/spotify-token";
let accessToken = null;

// 1. Obtener el token al cargar la página
async function obtenerToken() {
  const res = await fetch(TOKEN_ENDPOINT);
  const data = await res.json();
  accessToken = data.access_token;
}

// 2. Buscar canciones (usado tanto por el input como por los géneros)
async function buscarCanciones(query) {
  if (!accessToken) await obtenerToken();

  const url = `https://api.spotify.com/v1/search?q=${encodeURIComponent(query)}&type=track&limit=12`;

  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  const data = await res.json();
  return data.tracks ? data.tracks.items : [];
}

// 3. Renderizar las canciones en el DOM
function mostrarCanciones(canciones) {
  const contenedor = document.getElementById("listaResultados");
  contenedor.innerHTML = "";

  if (canciones.length === 0) {
    contenedor.innerHTML = "<p>No se encontraron resultados.</p>";
    return;
  }

  canciones.forEach((cancion) => {
    const card = document.createElement("div");
    card.className = "cancion-card";

    const imagen = cancion.album.images[0]?.url || "";
    const nombre = cancion.name;
    const artista = cancion.artists.map(a => a.name).join(", ");
    const preview = cancion.preview_url;

    card.innerHTML = `
      <img src="${imagen}" alt="${nombre}" style="width:100%; border-radius:6px; margin-bottom:8px;">
      <h3 style="font-size:0.95rem; margin-bottom:4px;">${nombre}</h3>
      <p style="font-size:0.8rem; color:#b3b3b3; margin-bottom:8px;">${artista}</p>
      ${preview ? `<audio controls src="${preview}" style="width:100%;"></audio>` : `<p style="font-size:0.75rem; color:#666;">Sin preview disponible</p>`}
    `;

    contenedor.appendChild(card);
  });
}

// 4. Eventos

// 4. Eventos

document.getElementById("btnBuscar").addEventListener("click", async () => {
  const query = document.getElementById("inputBusqueda").value.trim();
  if (!query) return;

  const canciones = await buscarCanciones(query);
  mostrarCanciones(canciones);
});

// Permitir buscar también con Enter
document.getElementById("inputBusqueda").addEventListener("keypress", async (e) => {
  if (e.key === "Enter") {
    document.getElementById("btnBuscar").click();
  }
});

// Botones de género
document.querySelectorAll(".genero").forEach((btn) => {
  btn.addEventListener("click", async () => {
    // Quitar clase activo de todos y marcar el actual
    document.querySelectorAll(".genero").forEach(b => b.classList.remove("activo"));
    btn.classList.add("activo");

    const genero = btn.dataset.genero;
    const canciones = await buscarCanciones(`genre:${genero}`);
    mostrarCanciones(canciones);
  });
});

// 5. Al cargar la página, obtener el token de una vez
window.addEventListener("DOMContentLoaded", () => {
  obtenerToken();
});
