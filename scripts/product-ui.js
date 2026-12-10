/* ==========================================================================
   Product page tabs, size guide pop-up and "added" message (scripts/product-ui.js)
   COMP266 Unit 6, jQuery features 1, 2 and 6

 

   WHAT IT DOES
   1. Tabs: Details, Size guide and Care become three tabs (jQuery UI tabs adds keyboard arrows
      and the accessibility roles). Without JavaScript the three sections are simply shown one
      after the other, and the list of tab links works as jump links.
   2. Size guide pop-up: the "Size guide" link next to the Size choice opens a dialog window with
      a copy of the size table, so the customer does not have to leave the add-to-bag area.
   3. Added message: when bag.js says an item was added, a message fades in, waits, and fades out.
   ========================================================================== */
(function ($) {
  "use strict";

  $(function () {
    var $tabs = $("#product-tabs");
    if ($tabs.length === 0) { return; }                    // not a product page

    // ---- 1. Tabs ----
    $tabs.tabs({
      show: { effect: "fade", duration: 150 },
      hide: { effect: "fade", duration: 100 }
    });

    // ---- 2. Size guide pop-up ----
    // Chaining: make the box, put it in the page, fill it with a copy of the table and a note, turn it into a dialog.
    var $sizeDialog = $("<div>").attr({ id: "size-dialog", title: "Size guide" })
      .appendTo("body")
      .append($("#size-guide-product table").clone())      // .clone() copies the table, so the original stays where it is
      .append($("<p>").addClass("small").html('If you are between two sizes, choose the larger one. <a href="collection.html#size-guide">How to measure yourself</a>.'))
      .dialog({
        autoOpen: false,
        modal: true,                                       // greys out the page behind it
        width: Math.min(520, $(window).width() - 20),
        show: { effect: "fade", duration: 150 },
        hide: { effect: "fade", duration: 150 },
        buttons: [{ text: "Close", click: function () { $(this).dialog("close"); } }]
      });

    $("#size-guide-link").on("click", function (event) {
      event.preventDefault();                              // do not jump down the page
      $sizeDialog.dialog("open");
    });

    // ---- 3. "Added to your bag" message ----
    var $toast = $("#added-toast").attr({ role: "status", "aria-live": "polite" });
    $(document).on("bag-added", function () {
      $toast.stop(true, true)                              // finish any earlier animation first
        .text("Added to your bag.")
        .fadeIn(200)
        .delay(2200)                                       // stay visible for 2.2 seconds
        .fadeOut(600);
    });
  });
})(jQuery);
