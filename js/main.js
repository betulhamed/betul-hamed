/* ==========================================================================
   Batool Hamed Portfolio — Navigation, Motion, Parallax, Transitions & Form
   ========================================================================== */

(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!prefersReduced) {
    document.documentElement.classList.add("js-motion");
  }

  // Smooth fade-in on page load & reset on browser back/forward cache restore
  window.addEventListener("pageshow", function () {
    document.body.classList.remove("is-leaving");
    document.body.classList.remove("is-entering");
  });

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

  // Shrinking & blurring navigation bar on scroll
  var header = document.querySelector(".site-header");
  var updateHeader = function () {
    if (!header) return;
    if (window.scrollY > 24) {
      header.classList.add("is-scrolled");
    } else {
      header.classList.remove("is-scrolled");
    }
  };
  updateHeader();

  // Rotating hero phrases
  var rotatingEl = document.querySelector(".rotating-phrase");
  if (rotatingEl && !prefersReduced) {
    var phrases = [
      "Media Research",
      "Digital Content",
      "Strategic Communication"
    ];
    var phraseIdx = 0;

    setInterval(function () {
      rotatingEl.classList.add("is-switching");
      setTimeout(function () {
        phraseIdx = (phraseIdx + 1) % phrases.length;
        rotatingEl.textContent = phrases[phraseIdx];
        rotatingEl.classList.remove("is-switching");
      }, 380);
    }, 3200);
  }

  // Scroll reveal for cards & sections (IntersectionObserver with stagger)
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length > 0) {
    if (prefersReduced || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) {
        el.classList.add("is-visible");
      });
    } else {
      var observer = new IntersectionObserver(
        function (entries, obs) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
      );

      revealItems.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.95) {
          el.classList.add("is-visible");
        } else {
          observer.observe(el);
        }
      });
    }
  }

  // Gentle watercolor scroll shift & transform-only parallax (<= 36px, disabled < 768px)
  var washes = document.querySelector(".watercolor-washes");
  var parallaxEls = document.querySelectorAll("[data-parallax]");
  var scrollTicking = false;

  var clamp = function (val, min, max) {
    return Math.max(min, Math.min(max, val));
  };

  var updateScrollEffects = function () {
    updateHeader();

    if (!prefersReduced) {
      var isDesktop = window.innerWidth >= 768;

      if (washes) {
        var shift = clamp(-window.scrollY * 0.045, -80, 0);
        washes.style.setProperty("--scroll-shift", shift.toFixed(1) + "px");
      }

      parallaxEls.forEach(function (el) {
        if (!isDesktop) {
          el.style.transform = "";
          return;
        }
        var speed = parseFloat(el.getAttribute("data-parallax") || "0.08");
        var scaleVal = el.classList.contains("card-media-inner") ? " scale(1.06)" : "";
        var parent = el.parentElement || el;
        var rect = parent.getBoundingClientRect();
        var centerOffset = rect.top + rect.height / 2 - window.innerHeight / 2;
        var py = clamp(centerOffset * -speed, -26, 26);
        el.style.transform = "translate3d(0, " + py.toFixed(1) + "px, 0)" + scaleVal;
      });
    }

    scrollTicking = false;
  };

  window.addEventListener(
    "scroll",
    function () {
      if (!scrollTicking) {
        window.requestAnimationFrame(updateScrollEffects);
        scrollTicking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener("resize", updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Smooth fade transitions between internal pages
  if (!prefersReduced) {
    document.addEventListener("click", function (event) {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      var link = event.target.closest ? event.target.closest("a") : null;
      if (!link) return;
      var href = link.getAttribute("href");
      if (
        !href ||
        link.target === "_blank" ||
        href.charAt(0) === "#" ||
        href.indexOf("mailto:") === 0 ||
        href.indexOf("tel:") === 0 ||
        /^https?:\/\//i.test(href)
      ) {
        return;
      }
      event.preventDefault();
      document.body.classList.add("is-leaving");
      setTimeout(function () {
        window.location.href = href;
      }, 240);
    });
  }

  // YouTube click-to-play facade (keeps page fast & light with real thumbnails)
  var ytButtons = document.querySelectorAll("[data-yt-facade]");
  ytButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var videoId = btn.getAttribute("data-yt-id");
      var title = btn.getAttribute("data-yt-title") || "YouTube video";
      if (!videoId || !btn.parentElement) return;
      var iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" +
        encodeURIComponent(videoId) +
        "?autoplay=1&rel=0";
      iframe.title = title;
      iframe.allow =
        "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
      iframe.allowFullscreen = true;
      btn.parentElement.innerHTML = "";
      btn.parentElement.appendChild(iframe);
    });
  });

  // Contact form submission (AJAX via FormSubmit)
  var form = document.getElementById("contact-form");
  var statusBox = document.getElementById("form-status");

  if (form && statusBox) {
    var submitBtn = form.querySelector('button[type="submit"]');
    var defaultBtnText = submitBtn ? submitBtn.textContent : "Send message";

    var showStatus = function (type, message) {
      statusBox.textContent = message;
      statusBox.className =
        "form-status is-visible " +
        (type === "success" ? "is-success" : "is-error");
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
        showStatus(
          "error",
          "Please fill in your name, email address, and message before sending."
        );
        return;
      }

      var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        showStatus(
          "error",
          "Please enter a valid email address so I can reply to you."
        );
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
            showStatus(
              "success",
              "Thank you! Your message has been sent. I will reply as soon as possible."
            );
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
