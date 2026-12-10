/* ==========================================================================
   Postal code check for the contact form (scripts/postal-check.js)
   Modified by Hadil Arisheh for COMP266 Unit 4, 10 December 2026.

   CREDIT - adapted from the "Postal code validation" example in
   "Using HTML form validation and the Constraint Validation API" by Mozilla Contributors,
   MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Constraint_validation
   Date retrieved: 10 December 2026
   Licence: MDN code samples are public domain (CC0):
   https://developer.mozilla.org/en-US/docs/MDN/Writing_guidelines/Attrib_copyright_license

   WHAT I KEPT from the original: one function that picks a pattern for the chosen country,
   tests the text, and uses setCustomValidity() to give the browser an error message.

   WHAT I CHANGED (details are in my Unit 4 diary):
   1. Countries are now Canada and the United States, not Switzerland, France, Germany and
      the Netherlands, because my customers are in Calgary and Alberta.
   2. The Canadian pattern follows the real rules: letter-number-letter, number-letter-number,
      with an optional space, and it never uses the letters D, F, I, O, Q or U.
   3. The field is optional: an empty box is allowed.
   4. Letters can be upper or lower case, and extra spaces at the ends are ignored.
   5. A message appears under the box while the person types, not only when they press Send.
   6. The leftover console.log() test line was removed.
   ========================================================================== */

document.addEventListener("DOMContentLoaded", function () {
  var countrySelect = document.getElementById("country");
  var postalCodeField = document.getElementById("postal-code");
  var hint = document.getElementById("postal-hint");
  if (!countrySelect || !postalCodeField || !hint) { return; }   // form is not on this page

  hint.setAttribute("aria-live", "polite");        // lets screen readers announce the message

  function checkPostalCode() {
    // For each country: the pattern to follow, and the message to show if it does not match
    var constraints = {
      ca: ["^[ABCEGHJ-NPRSTVXY]\\d[ABCEGHJ-NPRSTV-Z][ -]?\\d[ABCEGHJ-NPRSTV-Z]\\d$",
           "Canadian postal codes look like T2P 1J9: letter, number, letter, number, letter, number."],
      us: ["^\\d{5}(-\\d{4})?$",
           "ZIP codes have 5 digits, for example 90210."]
    };

    var country = countrySelect.value;
    var text = postalCodeField.value.trim();                      // ignore spaces at the ends
    var constraint = new RegExp(constraints[country][0], "i");    // "i" = upper or lower case
    var message = "";

    if (text !== "" && !constraint.test(text)) {                  // an empty box is allowed
      message = constraints[country][1];
    }
    postalCodeField.setCustomValidity(message);                   // "" means the field is valid
    hint.textContent = message;
  }

  countrySelect.addEventListener("change", checkPostalCode);
  postalCodeField.addEventListener("input", checkPostalCode);
});
