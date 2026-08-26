const STORAGE_KEY = "hospital_ainstein_outfits_v1";
let outfits = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let currentImage = "";

const $ = (id) => document.getElementById(id);
const cards = $("cards");
const emptyState = $("emptyState");
const modal = $("formModal");
const form = $("outfitForm");
const searchInput = $("searchInput");
const filterSetor = $("filterSetor");
const fotoInput = $("foto");
const previewWrap = $("previewWrap");
const preview = $("preview");

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(outfits));
}

function esc(text = "") {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function toast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 1800);
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const setor = filterSetor.value;

  const filtered = outfits.filter(item => {
    const text = `${item.nome} ${item.setor} ${item.sexo} ${item.bind} ${item.obs}`.toLowerCase();
    return (!q || text.includes(q)) && (!setor || item.setor === setor);
  });

  cards.innerHTML = "";
  emptyState.classList.toggle("hidden", outfits.length > 0);

  if (outfits.length > 0 && filtered.length === 0) {
    cards.innerHTML = `<div class="empty-state" style="grid-column:1/-1">
      <h3>Nenhum resultado encontrado</h3>
      <p>Tente alterar sua pesquisa ou o filtro de setor.</p>
    </div>`;
    return;
  }

  filtered.forEach(item => {
    const el = document.createElement("article");
    el.className = "card";
    el.innerHTML = `
      <div class="card-image">
        ${item.foto ? `<img src="${item.foto}" alt="${esc(item.nome)}">` : `<div class="no-image">Sem foto cadastrada</div>`}
      </div>
      <div class="card-body">
        <div class="card-top">
          <h3>${esc(item.nome)}</h3>
          <span class="tag">${esc(item.setor)}</span>
        </div>
        <div class="meta">
          <span>${esc(item.sexo)}</span>
        </div>
        <div class="bind-box">${esc(item.bind)}</div>
        <div class="obs">${esc(item.obs || "Sem observações.")}</div>
        <div class="card-actions">
          <button class="edit-btn" onclick="editOutfit('${item.id}')">Editar</button>
          <button class="delete-btn" onclick="deleteOutfit('${item.id}')">Excluir</button>
        </div>
      </div>`;
    cards.appendChild(el);
  });
}

function openModal(edit = false) {
  modal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  if (!edit) {
    form.reset();
    $("editId").value = "";
    currentImage = "";
    previewWrap.classList.add("hidden");
    $("modalTitle").textContent = "Nova vestimenta";
  }
}

function closeModal() {
  modal.classList.add("hidden");
  document.body.style.overflow = "";
}

$("openFormBtn").addEventListener("click", () => openModal(false));
$("closeFormBtn").addEventListener("click", closeModal);
$("cancelBtn").addEventListener("click", closeModal);
modal.addEventListener("click", e => {
  if (e.target === modal) closeModal();
});

fotoInput.addEventListener("change", () => {
  const file = fotoInput.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    currentImage = e.target.result;
    preview.src = currentImage;
    previewWrap.classList.remove("hidden");
  };
  reader.readAsDataURL(file);
});

form.addEventListener("submit", e => {
  e.preventDefault();

  const id = $("editId").value || crypto.randomUUID();
  const item = {
    id,
    nome: $("nome").value.trim(),
    setor: $("setor").value,
    sexo: $("sexo").value,
    bind: $("bind").value.trim(),
    obs: $("obs").value.trim(),
    foto: currentImage
  };

  const index = outfits.findIndex(x => x.id === id);
  if (index >= 0) outfits[index] = item;
  else outfits.unshift(item);

  save();
  render();
  closeModal();
  toast(index >= 0 ? "Vestimenta atualizada." : "Vestimenta cadastrada.");
});

window.editOutfit = function(id) {
  const item = outfits.find(x => x.id === id);
  if (!item) return;

  $("editId").value = item.id;
  $("nome").value = item.nome;
  $("setor").value = item.setor;
  $("sexo").value = item.sexo;
  $("bind").value = item.bind;
  $("obs").value = item.obs || "";
  currentImage = item.foto || "";

  if (currentImage) {
    preview.src = currentImage;
    previewWrap.classList.remove("hidden");
  } else {
    previewWrap.classList.add("hidden");
  }

  $("modalTitle").textContent = "Editar vestimenta";
  openModal(true);
};

window.deleteOutfit = function(id) {
  const item = outfits.find(x => x.id === id);
  if (!item) return;

  if (confirm(`Excluir "${item.nome}"?`)) {
    outfits = outfits.filter(x => x.id !== id);
    save();
    render();
    toast("Vestimenta excluída.");
  }
};

searchInput.addEventListener("input", render);
filterSetor.addEventListener("change", render);

render();
