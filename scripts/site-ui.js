/* ==========================================================================
   Mini bag preview (scripts/site-ui.js)  -  COMP266 Unit 6, jQuery feature 3



   WHAT IT DOES: clicking the bag icon in the menu opens a small window that lists what is in the
   bag and the subtotal, with buttons to open the full bag or keep shopping. On the bag page the
   icon just goes to the page. Without JavaScript the icon is a normal link to bag.html.

   It uses the Bag class and the CATALOGUE and money() helpers from bag.js (loaded first).
   ========================================================================== */
(function ($) {
  "use strict";

  // Fill the preview window with the current contents of the saved bag
  function buildPreview($box) {
    var savedBag = new Bag("abayaLineBag");                // read the bag again, in case another page changed it
    $box.empty();                                          // remove the old contents
    if (savedBag.items.length === 0) {
      $box.append($("<p>").text("Your bag is empty."));
      return;
    }
    var $list = $("<ul>").addClass("preview-list");
    $.each(savedBag.items, function (index, item) {        // jQuery's loop over an array
      var product = CATALOGUE[item.id];
      $list.append($("<li>").text(product.name + ", size " + item.size + ", quantity " + item.qty + ": " + money(product.price * item.qty)));
    });
    $box.append($list).append($("<p>").addClass("preview-total").text("Subtotal: " + money(savedBag.subtotal())));
  }

  // $(function () { ... }) means: run this when the page has finished loading
  $(function () {
    var $bagLink = $('#navigation a[href="bag.html"]');
    if ($bagLink.length === 0 || /bag\.html$/.test(window.location.pathname)) { return; }   // nothing to do on the bag page

    // A hidden box that becomes the dialog window. The title attribute is the window's heading.
    var $preview = $("<div>").attr({ id: "bag-preview", title: "Your bag" }).appendTo("body");
    $preview.dialog({
      autoOpen: false,
      width: Math.min(360, $(window).width() - 20),        // narrower on phones
      position: { my: "right top", at: "right bottom+6", of: $bagLink },
      show: { effect: "fade", duration: 150 },
      hide: { effect: "fade", duration: 150 },
      buttons: [
        { text: "View full bag", click: function () { window.location.href = "bag.html"; } },
        { text: "Keep shopping", click: function () { $(this).dialog("close"); } }
      ]
    });

    // Clicking the icon opens or closes the preview instead of changing page
    $bagLink.on("click", function (event) {
      event.preventDefault();
      if ($preview.dialog("isOpen")) {
        $preview.dialog("close");
      } else {
        buildPreview($preview);
        $preview.dialog("open");
      }
    });

    // If something is added while the preview is open, update it
    $(document).on("bag-added", function () {
      if ($preview.dialog("isOpen")) { buildPreview($preview); }
    });
  });
})(jQuery);
