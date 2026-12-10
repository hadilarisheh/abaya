/* ==========================================================================
   Home page banner slideshow (scripts/carousel.js)
   Modified by Hadil Arisheh for COMP266 Unit 4, 10 December 2026.

   CREDIT - this script is adapted from "JavaScript Carousel" by Rahul C.
   Original source: https://github.com/rahuldotdev/js-carousel (carousel.js)
   Date downloaded: 10 December 2026
   Licence: MIT. Full licence text: scripts/LICENSE-js-carousel.txt

   MIT licence notice (must stay with the code):
   Copyright (c) 2024 Rahul C.
   Permission is hereby granted, free of charge, to any person obtaining a copy of this
   software and associated documentation files (the "Software"), to deal in the Software
   without restriction, including without limitation the rights to use, copy, modify, merge,
   publish, distribute, sublicense, and/or sell copies of the Software, subject to the
   conditions in the full licence file. THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY
   OF ANY KIND.

   WHAT I KEPT from the original: moving every slide sideways with translateX, a current
   slide number that wraps around, pagination dots, autoplay with a timer that pauses on
   hover, and left/right arrow keys.

   WHAT I CHANGED (details are in my Unit 4 diary):
   1. The controls are real button elements written in the HTML. The original made "btn"
      elements, which are not real HTML, so keyboard users could not reach them.
   2. The page works without JavaScript: slides are plain stacked content until this script
      adds the class has-js.
   3. Autoplay also stops when a control has keyboard focus, and there is a Pause/Play button.
   4. Autoplay stays off for visitors who ask their device for reduced motion.
   5. Slides that are off screen are marked (class is-current) so CSS can hide them.
   6. The slide animation is switched on after the page has loaded, so nothing slides at start-up.
   7. Accessibility attributes are added here, while the page runs, because my pages use
      XHTML 1.0 Strict, which does not allow them in the markup.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  var carousel = document.getElementById("hero-carousel");
  if (!carousel) { return; }                       // not on this page, so do nothing

  var slides = carousel.querySelectorAll(".slide");
  var dots = carousel.querySelectorAll(".carousel-dot");
  var prevBtn = document.getElementById("carousel-prev");
  var nextBtn = document.getElementById("carousel-next");
  var pauseBtn = document.getElementById("carousel-pause");
  var inner = carousel.querySelector(".carousel-inner");
  if (!slides.length || !prevBtn || !nextBtn || !pauseBtn || !inner) { return; }

  var currentSlideIndex = 0;
  var autoplayInterval = 6000;                     // milliseconds between slides
  var autoplayTimer = null;
  // Start paused when the visitor prefers reduced motion
  var userPaused = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Add the accessibility information that XHTML Strict will not allow in the markup
  carousel.classList.add("has-js");
  carousel.setAttribute("role", "region");
  carousel.setAttribute("aria-roledescription", "carousel");
  carousel.setAttribute("aria-label", "Featured collections");

  // Show one slide: move every slide so the chosen one is in view (from the original)
  function showSlide(index) {
    currentSlideIndex = (index + slides.length) % slides.length;   // wraps around at both ends
    slides.forEach(function (slide, i) {
      slide.style.transform = "translateX(" + 100 * (i - currentSlideIndex) + "%)";
      slide.classList.toggle("is-current", i === currentSlideIndex);
    });
    dots.forEach(function (dot, i) {
      dot.classList.toggle("carousel-dot--active", i === currentSlideIndex);
      dot.setAttribute("aria-current", i === currentSlideIndex ? "true" : "false");
    });
  }

  // Move forward (1) or back (-1)
  function moveSlide(direction) { showSlide(currentSlideIndex + direction); }

  // Autoplay (from the original), with checks for the pause button
  function startAutoplay() {
    if (userPaused || autoplayTimer) { return; }
    autoplayTimer = setInterval(function () { moveSlide(1); }, autoplayInterval);
  }
  function stopAutoplay() { clearInterval(autoplayTimer); autoplayTimer = null; }

  // Keep the Pause/Play button text and the screen reader setting up to date
  function updatePauseButton() {
    pauseBtn.textContent = userPaused ? "Play" : "Pause";
    pauseBtn.setAttribute("title", userPaused ? "Start the slideshow" : "Pause the slideshow");
    inner.setAttribute("aria-live", userPaused ? "polite" : "off");
  }

  // Events
  prevBtn.addEventListener("click", function () { moveSlide(-1); });
  nextBtn.addEventListener("click", function () { moveSlide(1); });
  dots.forEach(function (dot, i) {
    dot.addEventListener("click", function () { showSlide(i); });
  });
  pauseBtn.addEventListener("click", function () {
    userPaused = !userPaused;
    if (userPaused) { stopAutoplay(); } else { startAutoplay(); }
    updatePauseButton();
  });
  carousel.addEventListener("mouseenter", stopAutoplay);
  carousel.addEventListener("mouseleave", startAutoplay);
  carousel.addEventListener("focusin", stopAutoplay);
  carousel.addEventListener("focusout", function (event) {
    if (!carousel.contains(event.relatedTarget)) { startAutoplay(); }
  });
  carousel.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { moveSlide(-1); event.preventDefault(); }
    if (event.key === "ArrowRight") { moveSlide(1); event.preventDefault(); }
  });

  showSlide(0);
  // Turn the slide animation on only after the first layout, so the page does not animate when it loads
  setTimeout(function () { inner.classList.add("carousel-ready"); }, 50);
  updatePauseButton();
  startAutoplay();
});
