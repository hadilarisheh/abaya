/* Shopping bag (scripts/bag.js)
  

   What it does:
   - keeps the bag in the browser (localStorage), so it survives moving between pages
   - shows the number of items in the header on every page
   - product pages: "Add to bag" checks the size and quantity, then saves the item
   - bag.html: lists items, lets you change quantity or remove, and works out the totals
   The prices below are the same sample prices as the pages.



// The shop's products. In a real shop this would come from a server.
var CATALOGUE = {
  "layla-open-abaya":     { name: "Layla Open Abaya",     price: 240, image: "product-layla.png" },
  "classic-closed-abaya": { name: "Classic Closed Abaya", price: 180, image: "product-classic.png" },
  "winter-cape-abaya":    { name: "Winter Cape Abaya",    price: 260, image: "product-winter-cape.png" }
};
var FREE_DELIVERY_OVER = 200;   // sample policy, same as the announcement bar
var DELIVERY_FEE = 15;          // sample fee when the subtotal is under the limit
var GST_RATE = 0.05;            // Alberta has GST only

// The Bag class holds the list of items and the rules for changing it.
class Bag {
  constructor(storageKey) {
    this.storageKey = storageKey;
    this.items = this.load();          // array of { id, size, qty }
  }
  load() {
    try { return JSON.parse(localStorage.getItem(this.storageKey)) || []; }
    catch (e) { return []; }           // storage blocked or broken data: start with an empty bag
  }
  save() {
    try { localStorage.setItem(this.storageKey, JSON.stringify(this.items)); }
    catch (e) { /* private mode: the bag still works on this page */ }
  }
  add(id, size, qty) {
    // Same design and size already in the bag? Then just add to its quantity.
    var found = this.items.find(function (it) { return it.id === id && it.size === size; });
    if (found) { found.qty += qty; } else { this.items.push({ id: id, size: size, qty: qty }); }
    this.save();
  }
  setQty(index, qty) {
    if (qty < 1) { this.items.splice(index, 1); } else { this.items[index].qty = qty; }
    this.save();
  }
  remove(index) { this.items.splice(index, 1); this.save(); }
  count() {                            // total pieces, for the number in the header
    return this.items.reduce(function (sum, it) { return sum + it.qty; }, 0);
  }
  subtotal() {
    return this.items.reduce(function (sum, it) { return sum + CATALOGUE[it.id].price * it.qty; }, 0);
  }
}

var bag = new Bag("abayaLineBag");

function money(n) { return "CAD " + n.toFixed(2); }

// Header number, on every page
function updateCount() {
  var el = document.getElementById("bag-count");
  if (el) { el.textContent = bag.count(); }
}

// ---- Product page: the add to bag form ----
function setupAddForm() {
  var form = document.getElementById("add-form");
  if (!form) { return; }
  var page = document.querySelector(".product-page");
  var id = page.id.replace("product-", "");
  var message = document.getElementById("add-message");

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var size = document.getElementById("size-pick").value;
    var qtyText = document.getElementById("qty").value.trim();
    // Quantity must be a whole number from 1 to 10
    if (size === "") { message.textContent = "Please choose a size first."; return; }
    if (!/^([1-9]|10)$/.test(qtyText)) { message.textContent = "Quantity must be a whole number from 1 to 10."; return; }
    bag.add(id, size, parseInt(qtyText, 10));
    updateCount();
    // Unit 6: tell the jQuery scripts that something was added (they show a message and refresh the bag preview)
    document.dispatchEvent(new CustomEvent("bag-added", { detail: { id: id, size: size } }));
    message.textContent = "";
    var button = document.getElementById("add-button");
    button.textContent = "Added. View your bag";
    button.onclick = function () { window.location.href = "bag.html"; };
  });
}

// ---- Bag page: draw the table and totals ----
function cell(text) { var td = document.createElement("td"); td.textContent = text; return td; }

function drawBag() {
  var body = document.getElementById("bag-rows");
  if (!body) { return; }
  body.innerHTML = "";                  // clear, then rebuild every row

  document.getElementById("bag-empty").style.display = bag.items.length ? "none" : "block";
  document.getElementById("bag-full").style.display = bag.items.length ? "block" : "none";

  bag.items.forEach(function (it, index) {
    var product = CATALOGUE[it.id];
    var row = document.createElement("tr");

    var name = document.createElement("td");
    var link = document.createElement("a");
    link.href = it.id + ".html";
    link.textContent = product.name;
    name.appendChild(link);
    row.appendChild(name);
    row.appendChild(cell(it.size));
    row.appendChild(cell(money(product.price)));

    // quantity: minus, number, plus
    var qtyCell = document.createElement("td");
    [["−", -1], [String(it.qty), 0], ["+", 1]].forEach(function (part) {
      if (part[1] === 0) { qtyCell.appendChild(document.createTextNode(" " + part[0] + " ")); return; }
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = part[0];
      b.title = part[1] < 0 ? "One fewer" : "One more";
      b.addEventListener("click", function () { bag.setQty(index, it.qty + part[1]); updateCount(); drawBag(); });
      qtyCell.appendChild(b);
    });
    row.appendChild(qtyCell);
    row.appendChild(cell(money(product.price * it.qty)));

    var removeCell = document.createElement("td");
    var rb = document.createElement("button");
    rb.type = "button";
    rb.textContent = "Remove";
    rb.addEventListener("click", function () { bag.remove(index); updateCount(); drawBag(); });
    removeCell.appendChild(rb);
    row.appendChild(removeCell);
    body.appendChild(row);
  });

  // Totals
  var sub = bag.subtotal();
  var ship = (sub === 0 || sub > FREE_DELIVERY_OVER) ? 0 : DELIVERY_FEE;
  var tax = (sub + ship) * GST_RATE;
  document.getElementById("t-sub").textContent = money(sub);
  document.getElementById("t-ship").textContent = ship === 0 ? "Free" : money(ship);
  document.getElementById("t-tax").textContent = money(tax);
  document.getElementById("t-total").textContent = money(sub + ship + tax);
  document.getElementById("ship-note").textContent = ship === 0 ? "You get free delivery in Calgary (sample policy)."
    : "Add " + money(FREE_DELIVERY_OVER - sub + 0.01) + " more for free delivery in Calgary (sample policy).";
}

document.addEventListener("DOMContentLoaded", function () {
  updateCount();
  setupAddForm();
  drawBag();
});
