/* Size helper (scripts/size-helper.js)
  

   The visitor types their bust measurement. The script reads the size guide table that is
   already on the page, finds the smallest size that fits, tells the visitor, and picks that
   size in the "Size" drop-down. The table is the single source of truth, so if the numbers
   in the table change, the helper changes with them. */
document.addEventListener("DOMContentLoaded", function () {
  var input = document.getElementById("bust");
  var button = document.getElementById("bust-go");
  var result = document.getElementById("size-result");
  var table = document.querySelector("#size-guide-product table");
  if (!input || !button || !result || !table) { return; }

  // Turn the table rows into an array of objects: [{ size: "S", bust: 92 }, ...]
  function readGuide() {
    var rows = table.querySelectorAll("tbody tr");
    return Array.prototype.map.call(rows, function (row) {
      return { size: row.querySelector("th").textContent.trim(),
               bust: parseFloat(row.querySelectorAll("td")[0].textContent) };
    });
  }

  function suggest() {
    var text = input.value.trim().replace(",", ".");           // allow 98,5 as well as 98.5
    // Only numbers like 98 or 98.5 are accepted
    if (!/^\d{2,3}(\.\d)?$/.test(text)) {
      result.textContent = "Please enter your bust in centimetres, for example 98.";
      return;
    }
    var bust = parseFloat(text);
    var guide = readGuide();
    var chosen = null;

    // Selection: the smallest size whose bust is at least the measurement.
    // (The guide says: if you are between two sizes, choose the larger one.)
    for (var i = 0; i < guide.length; i++) {
      if (guide[i].bust >= bust) { chosen = guide[i]; break; }
    }

    if (chosen === null) {
      result.innerHTML = 'Your measurement is larger than our biggest size. Please <a href="contact.html">contact us</a> and we will help.';
    } else {
      var note = bust < guide[0].bust ? " (this is our smallest size)" : "";
      result.textContent = "We suggest size " + chosen.size + note + ".";
      var pick = document.getElementById("size-pick");        // fill in the drop-down for them
      if (pick) { pick.value = chosen.size; }
    }
  }

  button.addEventListener("click", suggest);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter") { e.preventDefault(); suggest(); }
  });
});
