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
       2. HEADROOM NAVIGATION PINNING
       ---------------------------------------------------------------------- */
    if ($(".navbar").length) {
      $(".navbar").headroom({
        offset: 50,
        tolerance: 5,
        classes: {
          initial: "animated",
          pinned: "headroom--pinned",
          unpinned: "headroom--unpinned"
        }
      });
    }

    /* ----------------------------------------------------------------------
       3. SCROLL PROGRESS BAR & BACK-TO-TOP BUTTON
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
        $("html, body").stop().animate({
          scrollTop: $(targetHash).offset().top - 70
        }, 800);

        // Collapse mobile navbar if open
        if ($(".navbar-collapse").hasClass("show")) {
          $(".navbar-toggler").click();
        }
      }
    });

  });

})(jQuery);
