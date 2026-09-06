/**
 * Jeevan Raja - Portfolio Interactive Script (2026 Edition)
 * Modular, performance-optimized, zero heavy dependencies.
 */

(function ($) {
  "use strict";

  $(document).ready(function () {
    
    /* ----------------------------------------------------------------------
       1. COLOR MODE TOGGLE (WITH LOCALSTORAGE MEMORY)
       ---------------------------------------------------------------------- */
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      $("body").addClass("dark-mode");
    }

    $(".color-mode").on("click", function () {
      $("body").toggleClass("dark-mode");
      if ($("body").hasClass("dark-mode")) {
        localStorage.setItem("theme", "dark");
      } else {
        localStorage.setItem("theme", "light");
      }
    });

    /* ----------------------------------------------------------------------
       2. SCROLL PROGRESS BAR & BACK-TO-TOP BUTTON
       ---------------------------------------------------------------------- */
    $(window).on("scroll", function () {
      const scrollTop = $(window).scrollTop();
      const docHeight = $(document).height() - $(window).height();
      const scrollPercent = (scrollTop / docHeight) * 100;
      
      $(".scroll-progress-bar").css("width", scrollPercent + "%");

      if (scrollTop > 300) {
        $(".back-to-top").addClass("visible");
      } else {
        $(".back-to-top").removeClass("visible");
      }

      // Highlight Active Nav Item
      $("section[id]").each(function () {
        const targetTop = $(this).offset().top - 90;
        const targetBottom = targetTop + $(this).outerHeight();
        const id = $(this).attr("id");

        if (scrollTop >= targetTop && scrollTop < targetBottom) {
          $(".navbar-nav .nav-item").removeClass("active");
          $('.navbar-nav a[href="#' + id + '"]').parent().addClass("active");
        }
      });
    });

    $(".back-to-top").on("click", function (e) {
      e.preventDefault();
      $("html, body").animate({ scrollTop: 0 }, 600);
    });

    /* ----------------------------------------------------------------------
       4. ANIMATED TYPING EFFECT
       ---------------------------------------------------------------------- */
    const roles = [
      "PLM Engineer",
      "ECM Specialist",
      "Product Data Manager",
      "BOM & NPDM Specialist"
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    const typingElement = document.getElementById("typing-text");

    function typeEffect() {
      if (!typingElement) return;

      const currentRole = roles[roleIndex];
      if (isDeleting) {
        typingElement.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
      } else {
        typingElement.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
      }

      let typeSpeed = isDeleting ? 40 : 80;

      if (!isDeleting && charIndex === currentRole.length) {
        typeSpeed = 1800; // Pause at full word
        isDeleting = true;
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 400;
      }

      setTimeout(typeEffect, typeSpeed);
    }

    typeEffect();

    /* ----------------------------------------------------------------------
       5. PROJECT FILTERING TABS
       ---------------------------------------------------------------------- */
    $(".filter-btn").on("click", function () {
      $(".filter-btn").removeClass("active");
      $(this).addClass("active");

      const filterValue = $(this).attr("data-filter");

      if (filterValue === "all") {
        $(".project-item").fadeIn(300);
      } else {
        $(".project-item").hide();
        $('.project-item[data-category="' + filterValue + '"]').fadeIn(300);
      }
    });

    /* ----------------------------------------------------------------------
       6. SCROLL REVEAL & SKILL BAR FILL ANIMATIONS
       ---------------------------------------------------------------------- */
    function checkReveal() {
      const windowHeight = $(window).height();
      const windowTop = $(window).scrollTop();

      $(".reveal").each(function () {
        const elementTop = $(this).offset().top;
        if (windowTop + windowHeight - 80 > elementTop) {
          $(this).addClass("active");
        }
      });

      // Animate Skill Bars when section comes into view
      $(".skill-bar-fill").each(function () {
        const elementTop = $(this).offset().top;
        if (windowTop + windowHeight - 50 > elementTop) {
          const width = $(this).attr("data-percentage");
          $(this).css("width", width + "%");
        }
      });
    }

    $(window).on("scroll resize", checkReveal);
    checkReveal(); // Trigger once on load

    /* ----------------------------------------------------------------------
       7. SMOOTH SCROLLING FOR NAVIGATION LINKS
       ---------------------------------------------------------------------- */
    $('.nav-link, .custom-btn-link, a[href^="#"]').on("click", function (event) {
      const targetHash = this.hash;
      if (targetHash && $(targetHash).length) {
        event.preventDefault();
        const offset = targetHash === "#hero" ? 0 : $(targetHash).offset().top - 70;
        $("html, body").stop().animate({
          scrollTop: Math.max(0, offset)
        }, 800);

        // Collapse mobile navbar if open
        if ($(".navbar-collapse").hasClass("show")) {
          $(".navbar-toggler").click();
        }
      }
    });

    /* ----------------------------------------------------------------------
       7. SCROLL-CONTROLLED HERO VIDEO ANIMATION & NAVBAR VISIBILITY
       ---------------------------------------------------------------------- */
    (function initHeroScrollVideo() {
      const video = document.getElementById("hero-scroll-video");
      const heroSection = document.getElementById("hero");
      const indicator = document.getElementById("hero-scroll-indicator");
      const navbar = document.querySelector(".navbar");

      if (!video || !heroSection) return;

      function updateNavbarVisibility(p) {
        if (!navbar) return;
        // Reveal navbar smoothly when user reaches end of video / Section 2 approaches (>= 92%)
        // Hide navbar smoothly when scrolling back up into video hero (< 85%)
        // Hysteresis prevents rapid flicker around threshold
        if (p >= 0.92) {
          navbar.classList.add("navbar-revealed");
        } else if (p < 0.85) {
          navbar.classList.remove("navbar-revealed");
        }
      }

      // Respect prefers-reduced-motion
      const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (prefersReducedMotion) {
        if (navbar) navbar.classList.add("navbar-revealed");
        video.addEventListener("loadedmetadata", function () {
          video.currentTime = 4.0;
        });
        return;
      }

      // Ensure video is initially paused and muted
      video.pause();
      video.muted = true;

      let targetProgress = 0;
      let currentProgress = 0;
      let isTicking = false;
      let videoDuration = 8.0;

      function updateDuration() {
        if (video.duration && !isNaN(video.duration) && video.duration > 0) {
          videoDuration = video.duration;
        }
        updateScrollProgress();
      }

      if (video.readyState >= 1) {
        updateDuration();
      } else {
        video.addEventListener("loadedmetadata", updateDuration);
      }

      function calculateProgress() {
        const rect = heroSection.getBoundingClientRect();
        const maxScroll = heroSection.offsetHeight - window.innerHeight;

        if (maxScroll > 15) {
          const scrolled = -rect.top;
          const p = scrolled / maxScroll;
          return Math.max(0, Math.min(1, p));
        } else {
          const heroHeight = heroSection.offsetHeight;
          const scrolled = -rect.top;
          if (heroHeight <= 0) return 0;
          const p = scrolled / heroHeight;
          return Math.max(0, Math.min(1, p));
        }
      }

      function renderFrame() {
        // Smooth linear interpolation (lerp)
        const diff = targetProgress - currentProgress;

        if (Math.abs(diff) > 0.002) {
          currentProgress += diff * 0.22;
        } else {
          currentProgress = targetProgress;
        }

        // Synchronize video time
        if (video.readyState >= 1) {
          const maxTime = Math.max(0.1, videoDuration - 0.04);
          const targetTime = currentProgress * maxTime;

          if (Math.abs(video.currentTime - targetTime) > 0.02 && !video.seeking) {
            video.currentTime = targetTime;
          }
        }

        // Smoothly fade out scroll indicator as user scrolls down
        if (indicator) {
          const indOpacity = Math.max(0, 1 - currentProgress * 3.5);
          indicator.style.opacity = indOpacity;
          indicator.style.pointerEvents = indOpacity < 0.1 ? "none" : "auto";
        }

        // Keep loop running if still interpolating
        if (Math.abs(targetProgress - currentProgress) > 0.002) {
          requestAnimationFrame(renderFrame);
        } else {
          isTicking = false;
        }
      }

      function updateScrollProgress() {
        targetProgress = calculateProgress();
        updateNavbarVisibility(targetProgress);
        if (!isTicking) {
          isTicking = true;
          requestAnimationFrame(renderFrame);
        }
      }

      window.addEventListener("scroll", updateScrollProgress, { passive: true });
      window.addEventListener("resize", updateScrollProgress, { passive: true });

      // Initial call to sync on load
      updateNavbarVisibility(calculateProgress());
      setTimeout(updateScrollProgress, 100);
    })();

  });

})(jQuery);
