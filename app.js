const SUPABASE_URL = "https://aonrjcohmvxaleziockz.supabase.co";
const SUPABASE_KEY = "sb_publishable_gNWkwWCmotp1zRvXZtY6lg_XW3NzPVx";

const params = new URLSearchParams(window.location.search);
const userId = params.get("id") || "00000000";

const inner = document.getElementById("inner");
const card = document.getElementById("card");

const cardType = document.getElementById("cardType");
const cardNumber = document.getElementById("cardNumber");
const qrWrapper = document.getElementById("qrWrapper");

let flipped = false;
let rx = 0, ry = 0;
let tx = 0, ty = 0;
let dragging = false;

function animate() {
  if (!dragging) {
    tx *= 0.92;
    ty *= 0.92;
  }

  rx += (tx - rx) * 0.12;
  ry += (ty - ry) * 0.12;

  inner.style.transform = `
    rotateX(${ry}deg)
    rotateY(${rx + (flipped ? 180 : 0)}deg)
  `;

  requestAnimationFrame(animate);
}
animate();

function updateFromPointer(e) {
  const rect = card.getBoundingClientRect();

  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  const nx = x / rect.width;
  const ny = y / rect.height;

  const sens = 35;

  tx = (nx - 0.5) * sens;
  ty = -(ny - 0.5) * sens;

  document.documentElement.style.setProperty("--lx", `${nx * 100}%`);
  document.documentElement.style.setProperty("--ly", `${ny * 100}%`);
}

let startX = 0, startY = 0;
let moved = false;

card.addEventListener("pointerdown", (e) => {
  dragging = true;
  moved = false;
  card.setPointerCapture(e.pointerId);

  const rect = card.getBoundingClientRect();
  startX = e.clientX - rect.left;
  startY = e.clientY - rect.top;
});

card.addEventListener("pointermove", (e) => {
  if (!dragging) return;

  const rect = card.getBoundingClientRect();
  const x = e.clientX - rect.left;
  const y = e.clientY - rect.top;

  if (Math.abs(x - startX) > 6 || Math.abs(y - startY) > 6) {
    moved = true;
  }

  updateFromPointer(e);
});

card.addEventListener("pointerup", () => {
  dragging = false;
  if (!moved) flipped = !flipped;

  tx *= 0.3;
  ty *= 0.3;
});

function generarQR(id, theme) {

  let dark, light;

  if (theme === "gold") {
    dark  = "#3a2f0b";   // marrón profundo (mejor que negro puro)
    light = "#d4b75f";   // dorado apagado elegante
  } 
  else if (theme === "platinum") {
    dark  = "#2b2b2b";   // gris carbón
    light = "#cfcfcf";   // plateado suave
  } 
  else {
    // black card
    dark  = "#d0d0d0";   // gris claro (no blanco)
    light = "#0a0a0a";   // negro profundo
  }

  QRCode.toCanvas(
    document.getElementById("qr"),
    `https://consultapromo.vercel.app/?id=${id}`,
    {
      width: 90,
      margin: 1,
      color: {
        dark: dark,
        light: light
      }
    }
  );
}

async function cargarPromocion() {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/usuarios_promocion?id_invitado_promocion=eq.${userId}`,
    {
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${SUPABASE_KEY}`
      }
    }
  );

  const data = await res.json();
  if (!data.length) return;

  const promo = data[0].promocion;
document.getElementById("promoText").innerText = promo;

// 👇 normalizamos texto
const p = promo.toLowerCase();

// 🎯 detectar tipo de tarjeta desde promo
let theme = "black";
let label = "BLACK";

if (p.includes("gold") || p.includes("oro") || p.includes("famous star")) {
  theme = "gold";
  label = "GOLD";
  card.classList.remove("black", "platinum");
  card.classList.add("gold");

} else if (p.includes("platinum")||p.includes("gris")|| p.includes("premium")) {
  theme = "platinum";
  label = "PLATINUM";
  card.classList.remove("black", "gold");
  card.classList.add("platinum");

} else {
  theme = "black";
  label = "BLACK";
  card.classList.remove("gold", "platinum");
  card.classList.add("black");
}

// 👇 UI update
cardType.innerText = label;

const short = userId.slice(0, 4).toUpperCase();
cardNumber.innerText = `C4RI JR06 00AX ${short}`;

generarQR(userId, theme);
  
  const band = document.getElementById("metalBand");

if (!band) {
  console.error("No existe metalBand en el HTML");
} else {
  if (theme === "gold") {
    band.style.background = "linear-gradient(90deg, #7a5a00, #ffd700, #7a5a00)";
    band.style.boxShadow = "0 0 14px rgba(255, 215, 0, 0.5)";
  }

  else if (theme === "silver"||theme === "gris") {
    band.style.background = "linear-gradient(90deg, #8a8a8a, #e6e6e6, #8a8a8a)";
    band.style.boxShadow = "0 0 12px rgba(200, 200, 200, 0.4)";
  }

  else {
    band.style.background = "linear-gradient(90deg, #1a1a1a, #3a3a3a, #1a1a1a)";
    band.style.boxShadow = "0 0 10px rgba(255,255,255,0.08)";
  }
}
const oax = document.querySelector(".oax-band");

if (oax) {
  if (theme === "gold") {
    oax.style.background = "linear-gradient(90deg,#7a5a00,#ffd86b,#b88a1a)";
    oax.style.color = "#000";
  }

  else if (theme === "platinum") {
    oax.style.background = "linear-gradient(90deg,#8a8a8a,#e6e6e6,#8a8a8a)";
    oax.style.color = "#000";
  }

  else if (theme === "black") {
    oax.style.background = "linear-gradient(90deg,#1a1a1a,#3a3a3a,#1a1a1a)";
    oax.style.color = "#fff";
  }
}
}


window.addEventListener("load", cargarPromocion);
