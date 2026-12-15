const IN_DHAKA = 70, OUT_DHAKA = 130, WA = PHONE.replace(/^0/, "880");
const BANK_INFO = "Bank details: add here";
const app = document.getElementById("app");
let area = "in", pay = "cod";
const sub = () => cart.reduce((a, i) => a + i.price * i.qty, 0);
const ship = () => area === "in" ? IN_DHAKA : OUT_DHAKA;
const orderText = () => "New order from FaiZab website:\n" + cart.map(i => `${i.name} | ${i.color || "-"} | ${i.size} x${i.qty} = ${i.price * i.qty}`).join("\n") + `\nSubtotal: ${sub()}`;
function chg(i, d) {
  const it = cart[i], p = P.find(x => x.id === it.id), have = Number(p?.sizes?.[it.size] || 0);
  if (d > 0 && it.qty >= have) return toast("No more stock for this size");
  it.qty += d; if (it.qty < 1) cart.splice(i, 1); saveCart(); show();
}
function show() {
  if (!cart.length) { app.innerHTML = '<h2 class="t">Your Cart</h2><p class="empty">Your cart is empty. <a href="/products/" style="text-decoration:underline">Browse products</a></p>'; return; }
  app.innerHTML = `<h2 class="t">Your Cart</h2><div class="box">${cart.map((i, k) => `<div class="row"><img src="${esc(i.img)}" alt=""><div class="g"><b>${esc(i.name)}</b><br><small>${esc(i.color || "")} ${i.color ? "·" : ""} Size ${esc(i.size)}</small></div>
  <div class="q"><button onclick="chg(${k},-1)" aria-label="Less">−</button>${i.qty}<button onclick="chg(${k},1)" aria-label="More">+</button></div><b>${tk(i.price * i.qty)}</b></div>`).join("")}</div>
  <div class="box"><div class="tot"><span>Subtotal</span><span>${tk(sub())}</span></div><button class="btn full" onclick="choices()">Place Order</button><div id="oc"></div></div>`;
}
function copyThen(url) { navigator.clipboard?.writeText(orderText()).catch(() => {}); toast("Order details copied. Paste them in the chat."); window.open(url, "_blank"); }
function choices() {
  if (!user) { toast("Please log in to order"); return login(); }
  document.getElementById("oc").innerHTML = `<p class="lbl" style="margin-top:14px">How would you like to order?</p><div class="dm">
  <button class="btn alt" onclick="copyThen(IG)">Instagram DM</button><button class="btn alt" onclick="copyThen(FB)">Facebook DM</button>
  <button class="btn alt" onclick="window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(orderText()),'_blank')">WhatsApp DM</button></div>
  <button class="btn full" onclick="showForm()">Order through the website</button>`;
}
function showForm() {
  document.getElementById("oc").innerHTML = `<form onsubmit="submitOrder(event)"><label class="f">Full name</label><input class="i" id="on" required value="${esc(user.displayName || "")}">
  <label class="f">Mobile number</label><input class="i" id="op" type="tel" required pattern="01[0-9]{9}" placeholder="01XXXXXXXXX">
  <label class="f">Full address</label><textarea class="i" id="oa" rows="3" required></textarea>
  <label class="f">Delivery area</label>
  <label class="rad"><input type="radio" name="ar" value="in" checked onchange="upd()"> Inside Dhaka (${tk(IN_DHAKA)})</label>
  <label class="rad"><input type="radio" name="ar" value="out" onchange="upd()"> Outside Dhaka (${tk(OUT_DHAKA)})</label>
  <label class="f">Payment method</label>
  <label class="rad"><input type="radio" name="py" value="cod" checked onchange="upd()"> Cash on Delivery</label>
  <label class="rad"><input type="radio" name="py" value="mfs" onchange="upd()"> bKash / Nagad</label>
  <label class="rad"><input type="radio" name="py" value="bank" onchange="upd()"> Bank payment</label>
  <div id="pi"></div><div class="tot"><span>Delivery</span><span id="dl"></span></div><div class="tot big"><span>Total</span><span id="tt"></span></div>
  <button class="btn full" id="sb">Confirm Order</button></form>`; upd();
}
function upd() {
  area = document.querySelector("[name=ar]:checked").value; pay = document.querySelector("[name=py]:checked").value;
  document.getElementById("dl").textContent = tk(ship()); document.getElementById("tt").textContent = tk(sub() + ship());
  const amt = tk(sub() + ship());
  document.getElementById("pi").innerHTML = pay === "cod" ? "" : `<div class="note">${pay === "mfs" ? `Send ${amt} to ${PHONE} (bKash/Nagad)` : esc(BANK_INFO) + `<br>Send ${amt}`}, then enter the Transaction ID below.</div><label class="f">Transaction ID</label><input class="i" id="ox" required>`;
}
async function submitOrder(e) {
  e.preventDefault(); const b = document.getElementById("sb"); b.disabled = true; b.textContent = "Placing order...";
  try {
    await db.collection("orders").add({ uid: user.uid, email: user.email, name: document.getElementById("on").value.trim(), phone: document.getElementById("op").value.trim(),
      address: document.getElementById("oa").value.trim(), area, delivery: ship(), payment: pay, trxId: document.getElementById("ox")?.value.trim() || "",
      items: cart, subtotal: sub(), total: sub() + ship(), done: false, createdAt: firebase.firestore.FieldValue.serverTimestamp() });
    cart = []; saveCart(); app.innerHTML = '<div class="page"><h2 class="t">Order placed</h2><p>Thank you. We will contact you on your mobile number to confirm delivery.</p><p style="margin-top:14px"><a class="btn" href="/products/">Continue shopping</a></p></div>';
  } catch (err) { b.disabled = false; b.textContent = "Confirm Order"; toast("Order failed. Please try again."); }
}
(async () => { await loadAll(); show(); })();
