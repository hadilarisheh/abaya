/* ==========================================================================
   FAQ that slides open and closed (scripts/faq-jquery.js)  -  COMP266 Unit 6, jQuery feature 5



   This REPLACES the plain JavaScript version in faq.js from Unit 4 (that file is still in my Unit 4
   and Unit 5 folders). It does the same job in fewer lines, and the answers now slide.
   Each question (an h2 inside #answers) becomes a button. Without JavaScript every answer is visible.
   ========================================================================== */
(function ($) {
  "use strict";

  $(function () {
    var $box = $("#answers");
    if ($box.length === 0) { return; }                     // not the FAQ page

    // Open or close one question. "open" is true or false.
    function setOpen($heading, open) {
      $heading.toggleClass("faq-open", open);
      $heading.data("button").attr("aria-expanded", open ? "true" : "false");
      var $answer = $heading.data("answer").stop(true, true);
      if (open) { $answer.slideDown(250); } else { $answer.slideUp(250); }
    }

    $box.children("h2").each(function (index) {
      var $heading = $(this);
      // Everything up to the next question is the answer. wrapAll puts it in one box, parent() gets that box.
      var $answer = $heading.nextUntil("h2").wrapAll('<div class="faq-answer"></div>').parent();
      $answer.attr("id", "faq-answer-" + index).hide();    // start closed

      var $button = $("<button>", {
        type: "button",
        "class": "faq-question",
        "aria-controls": "faq-answer-" + index,
        "aria-expanded": "false",
        text: $heading.text()
      });
      $heading.empty().append($button).addClass("faq-heading")
        .data("button", $button).data("answer", $answer);  // jQuery remembers these for later

      $button.on("click", function () { setOpen($heading, !$heading.hasClass("faq-open")); });
    });

    // Links in "Questions on this page", and links from other pages, open their answer
    function openFromHash() {
      var id = window.location.hash.replace("#", "");
      $box.children("h2").filter(function () { return this.id === id; }).each(function () {
        setOpen($(this), true);
        this.scrollIntoView();
      });
    }
    $(window).on("hashchange", openFromHash);
    openFromHash();

    // Open all and Close all buttons
    var $all = $("<p>").addClass("faq-all");
    $.each([["Open all answers", true], ["Close all answers", false]], function (i, pair) {
      $("<button>", { type: "button", text: pair[0] })
        .on("click", function () { $box.children("h2").each(function () { setOpen($(this), pair[1]); }); })
        .appendTo($all).after(" ");
    });
    $("#faq-menu").append($all);
  });
})(jQuery);
