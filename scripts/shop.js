/* Search, filter and sort for the collection page (scripts/shop.js)
   My own code, written by Hadil Arisheh for COMP266, 10 December 2026. No third-party code.
   - The search box in the header sends ?q=word to collection.html; this script reads it
     and also filters while the visitor types.
   - The filter bar has checkboxes for type, colour and material, and radio buttons for sort.
   - Product information is read from the classes on each product (for example colour-black)
     and from the price text, because XHTML 1.0 Strict does not allow data- attributes.
   Without JavaScript all products are shown and the filter bar stays hidden.

   UNIT 6 CHANGE (10 December 2026, written by Claude): the filter now also reads a price range from
   the hidden boxes #price-min and #price-max, which the jQuery slider in collection-ui.js fills in. */
document.addEventListener("DOMContentLoaded", function () {
  var form = document.getElementById("filter-form");
  var list = document.querySelector("#designs .products");
  if (!form || !list) { return; }

  var products = Array.prototype.slice.call(list.querySelectorAll(".product"));
  var firstOrder = products.slice();                       // remember "Featured" order
  var searchBox = document.getElementById("q");
  var count = document.getElementById("result-count");
  var none = document.getElementById("no-results");
  var groups = form.querySelectorAll(".filter-group");
  form.classList.add("has-js");

  // Which options are ticked in one group, for example ["black", "navy"]
  function chosen(name) {
    var boxes = form.querySelectorAll('input[name="' + name + '"]:checked');
    return Array.prototype.map.call(boxes, function (b) { return b.value; });
  }
  // A product passes a group if nothing is ticked, or it has at least one ticked class
  function passes(product, prefix, values) {
    if (!values.length) { return true; }
    return values.some(function (v) { return product.classList.contains(prefix + "-" + v); });
  }
  function priceOf(product) {
    return parseFloat(product.querySelector(".price").textContent.replace(/[^0-9.]/g, ""));
  }
  function nameOf(product) { return product.querySelector("h3").textContent.toLowerCase(); }

  function update() {
    var words = searchBox ? searchBox.value.toLowerCase().split(/\s+/).filter(Boolean) : [];
    var types = chosen("type"), colours = chosen("colour"), materials = chosen("material");
    var shown = 0;
    products.forEach(function (p) {
      var text = p.textContent.toLowerCase();
      var ok = words.every(function (w) { return text.indexOf(w) !== -1; }) &&
               passes(p, "type", types) && passes(p, "colour", colours) && passes(p, "material", materials);
      // Unit 6: the jQuery price slider stores its chosen range in two hidden boxes
      var low = document.getElementById("price-min"), high = document.getElementById("price-max");
      if (ok && low && high) {
        var price = parseFloat(p.querySelector(".price").textContent.replace(/[^0-9.]/g, ""));
        ok = price >= Number(low.value) && price <= Number(high.value);
      }
      p.style.display = ok ? "" : "none";
      if (ok) { shown++; }
    });

    var sort = form.querySelector('input[name="sort"]:checked').value;
    var ordered = firstOrder.slice();
    if (sort === "low") { ordered.sort(function (a, b) { return priceOf(a) - priceOf(b); }); }
    if (sort === "high") { ordered.sort(function (a, b) { return priceOf(b) - priceOf(a); }); }
    if (sort === "name") { ordered.sort(function (a, b) { return nameOf(a) < nameOf(b) ? -1 : 1; }); }
    ordered.forEach(function (p) { list.appendChild(p); });   // moves the elements into the new order

    count.textContent = shown + (shown === 1 ? " design" : " designs") + " shown";
    none.style.display = shown ? "none" : "block";
  }

  // Open and close the dropdown panels
  function closeAll(except) {
    groups.forEach(function (g) {
      if (g !== except) {
        g.classList.remove("open");
        g.querySelector(".filter-toggle").setAttribute("aria-expanded", "false");
      }
    });
  }
  groups.forEach(function (g) {
    var button = g.querySelector(".filter-toggle");
    button.setAttribute("aria-expanded", "false");
    button.addEventListener("click", function () {
      var willOpen = !g.classList.contains("open");
      closeAll(g);
      g.classList.toggle("open", willOpen);
      button.setAttribute("aria-expanded", willOpen ? "true" : "false");
      button.querySelector(".plus").textContent = willOpen ? "−" : "+";
    });
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeAll(null); } });
  document.addEventListener("click", function (e) {
    if (!form.contains(e.target)) { closeAll(null); }
  });

  form.addEventListener("change", update);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  document.getElementById("filter-clear").addEventListener("click", function () {
    form.reset();
    if (searchBox) { searchBox.value = ""; }
    update();
  });
  if (searchBox) {
    searchBox.addEventListener("input", update);
    searchBox.form.addEventListener("submit", function (e) { e.preventDefault(); update(); });
    // Words sent from the search box on another page: collection.html?q=cape
    var match = /[?&]q=([^&]*)/.exec(window.location.search);
    if (match) { searchBox.value = decodeURIComponent(match[1].replace(/\+/g, " ")); }
  }
  update();
});
