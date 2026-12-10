/* ==========================================================================
   Price slider and fade effects for the collection (scripts/collection-ui.js)
   COMP266 Unit 6, jQuery features 4 and 6


   WHAT IT DOES
   - A two-handled price slider (jQuery UI slider). It writes the chosen range into two hidden
     boxes, #price-min and #price-max, then tells the filter in shop.js to run again.
   - Designs that come back after a filter change fade in instead of just popping up.
   shop.js still does the hiding and showing; this file adds the slider and the fade.
   A short touch bridge (pointer events) lets a finger drag the handles, because jQuery UI 1.14 only
   understands the mouse.
   ========================================================================== */
(function ($) {
  "use strict";

  var LOWEST = 100;                                        // slider limits in CAD (the sample prices are 180 to 260)
  var HIGHEST = 300;

  $(function () {
    var $slider = $("#price-slider");
    if ($slider.length === 0) { return; }                  // not the collection page

    var $form = $("#filter-form");
    var $minBox = $("#price-min");
    var $maxBox = $("#price-max");
    var $output = $("#price-output");

    // Show the range as words, for example "CAD 150 to CAD 250"
    function showRange(low, high) { $output.text("CAD " + low + " to CAD " + high); }

    // The slider has no accessibility roles of its own, so add them to each handle
    function describeHandles(low, high) {
      var values = [low, high];
      var names = ["Minimum price", "Maximum price"];
      $slider.find(".ui-slider-handle").each(function (index) {
        $(this).attr({ role: "slider", "aria-label": names[index], "aria-valuemin": LOWEST, "aria-valuemax": HIGHEST, "aria-valuenow": values[index] });
      });
    }

    $slider.slider({
      range: true,                                         // two handles with a coloured bar between them
      min: LOWEST,
      max: HIGHEST,
      step: 10,
      values: [LOWEST, HIGHEST],
      slide: function (event, ui) {                        // runs while dragging: update the words only
        showRange(ui.values[0], ui.values[1]);
      },
      change: function (event, ui) {                       // runs when a handle is let go (or moved by the keyboard)
        $minBox.val(ui.values[0]);
        $maxBox.val(ui.values[1]);
        showRange(ui.values[0], ui.values[1]);
        describeHandles(ui.values[0], ui.values[1]);
        $form[0].dispatchEvent(new Event("change", { bubbles: true }));   // wakes up the filter in shop.js
      }
    });
    describeHandles(LOWEST, HIGHEST);

    // ---- Touch screens ----
    // jQuery UI 1.14 only listens for the mouse, so a finger cannot drag the handles. Rather than add an
    // old plug-in, this small bridge uses pointer events: while a finger is down on a handle, work out
    // which price is under it and tell the slider. (The mouse is still handled by jQuery UI itself.)
    var STEP = 10;
    function moveHandleTo(index, clientX) {
      var track = $slider[0].getBoundingClientRect();
      var fraction = Math.min(1, Math.max(0, (clientX - track.left) / track.width));      // 0 at the left end, 1 at the right
      var price = LOWEST + Math.round(fraction * (HIGHEST - LOWEST) / STEP) * STEP;       // snap to the step
      var values = $slider.slider("values");
      // the two handles must never cross each other
      var limited = (index === 0) ? Math.min(price, values[1] - STEP) : Math.max(price, values[0] + STEP);
      if (limited !== values[index]) { $slider.slider("values", index, limited); }
    }
    $slider.find(".ui-slider-handle").each(function (index) {
      var handle = this;
      $(handle).on("pointerdown", function (event) {
        var pointer = event.originalEvent;
        if (pointer.pointerType !== "touch") { return; }       // mouse and pen: jQuery UI already copes
        handle.setPointerCapture(pointer.pointerId);           // keep getting events even if the finger leaves the handle
        $(handle).on("pointermove.touchdrag", function (moveEvent) { moveHandleTo(index, moveEvent.originalEvent.clientX); })
                 .on("pointerup.touchdrag pointercancel.touchdrag", function () { $(handle).off(".touchdrag"); });
      });
    });

    // "Clear all" resets the form's boxes; move the slider back to match
    $form.on("reset", function () {
      setTimeout(function () { $slider.slider("values", [LOWEST, HIGHEST]); }, 0);
    });

    // ---- Fade effect ----
    // Remember which designs were showing, and fade in the ones that were hidden before.
    var wasShown = {};
    $("#designs .product").each(function () { wasShown[this.id] = this.style.display !== "none"; });

    function fadeInNewlyShown() {
      $("#designs .product").each(function () {
        var isShown = this.style.display !== "none";
        if (isShown && !wasShown[this.id]) { $(this).hide().fadeIn(300); }   // hide, then fade in
        wasShown[this.id] = isShown;
      });
    }
    // These run after the filter in shop.js, because shop.js attached its listeners first
    $form.on("change", fadeInNewlyShown);
    $("#q").on("input", fadeInNewlyShown);
  });
})(jQuery);
