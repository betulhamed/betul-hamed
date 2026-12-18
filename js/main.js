/* ==========================================================================
   Batool Hamed Portfolio — Navigation, Watercolor Scroll, & Contact Form
   ========================================================================== */

(function () {
  "use strict";

  // Mobile navigation toggle
  var toggle = document.querySelector("[data-nav-toggle]");
  var menu = document.querySelector("[data-nav-menu]");

  if (toggle && menu) {
    var closeMenu = function () {
      menu.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && menu.classList.contains("is-open")) {
        closeMenu();
        toggle.focus();
      }
    });

    document.addEventListener("click", function (event) {
      if (
        menu.classList.contains("is-open") &&
        !menu.contains(event.target) &&
        !toggle.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // Subtle watercolor wash movement on scroll (disabled when reduced motion is preferred)
  var washes = document.querySelector(".watercolor-washes");
  var prefersReduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (washes && !prefersReduced) {
    var ticking = false;
    var updateScrollShift = function () {
      var shift = Math.max(-90, Math.min(0, -window.scrollY * 0.045));
      washes.style.setProperty("--scroll-shift", shift.toFixed(1) + "px");
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(updateScrollShift);
          ticking = true;
        }
      },
      { passive: true }
    );
  }

  // Contact form submission (AJAX via FormSubmit)
  var form = document.getElementById("contact-form");
  var statusBox = document.getElementById("form-status");

  if (form && statusBox) {
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultBtnText = submitBtn ? submitBtn.textContent : "Send message";

    var showStatus = function (type, message) {
      statusBox.textContent = message;
      statusBox.className = "form-status is-visible " + (type === "success" ? "is-success" : "is-error");
    };

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      var nameInput = form.querySelector("#contact-name");
      var emailInput = form.querySelector("#contact-email");
      var messageInput = form.querySelector("#contact-message");
      var honeyInput = form.querySelector('input[name="_honey"]');

      var name = nameInput ? nameInput.value.trim() : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var message = messageInput ? messageInput.value.trim() : "";

      if (honeyInput && honeyInput.value.trim() !== "") {
        showStatus("success", "Thank you! Your message has been received.");
        form.reset();
        return;
      }

      if (!name || !email || !message) {
        showStatus("error", "Please fill in your name, email address, and message before sending.");
        return;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showStatus("error", "Please enter a valid email address so I can reply to you.");
        if (emailInput) emailInput.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Sending...";
      }
      statusBox.className = "form-status";
      statusBox.textContent = "";

      fetch("https://formsubmit.co/ajax/betool.9898@gmail.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: JSON.stringify({
          name: name,
          email: email,
          message: message,
          _subject: "New portfolio message from " + name,
          _captcha: "false"
        })
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error("Request failed with status " + response.status);
          }
          return response.json();
        })
        .then(function (data) {
          if (data && (data.success === "true" || data.success === true)) {
            showStatus("success", "Thank you! Your message has been sent. I will reply as soon as possible.");
            form.reset();
          } else {
            throw new Error("Unexpected response from form service");
          }
        })
        .catch(function () {
          showStatus(
            "error",
            "Unable to send the message right now. Please email me directly at betool.9898@gmail.com."
          );
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = defaultBtnText;
          }
        });
    });
  }
})();
