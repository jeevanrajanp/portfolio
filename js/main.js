/**
 * Jeevan Raja - Portfolio Interactive Script (2026 Edition)
 * Modular, performance-optimized, zero heavy dependencies.
 */

(function ($) {
  "use strict";

  $(document).ready(function () {
    
    /* ----------------------------------------------------------------------
       1. COLOR MODE TOGGLE (OPTION A: LIGHT DEFAULT WITH LOCALSTORAGE MEMORY)
       ---------------------------------------------------------------------- */
    const savedTheme = localStorage.getItem("theme");
    if (savedTheme === "dark") {
      $("body").addClass("dark-mode");
    } else {
      $("body").removeClass("dark-mode");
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
       3. SCROLL REVEAL ANIMATIONS
       ---------------------------------------------------------------------- */
    function checkReveal() {
      const windowHeight = $(window).height();
      const windowTop = $(window).scrollTop();

      $(".reveal").each(function () {
        const elementTop = $(this).offset().top;
        if (windowTop + windowHeight - 60 > elementTop) {
          $(this).addClass("active");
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
          $(".navbar-collapse").collapse("hide");
        }
      }
    });

    // Close mobile navbar on tap outside
    $(document).on("click", function (e) {
      if ($(".navbar-collapse").hasClass("show") && !$(e.target).closest(".navbar").length) {
        $(".navbar-collapse").collapse("hide");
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

    /* ----------------------------------------------------------------------
       8. INTERACTIVE PLM GATE & PROTOCOL INSPECTOR + EBOM DIFF SIMULATOR
       ---------------------------------------------------------------------- */
    (function initPlmSandbox() {
      const stageData = {
        "01": {
          tag: "GATE 01 · WORKFLOW STAGE",
          system: "ENOVIA · Oracle Agile PLM",
          title: "01. Change Request Initiation",
          desc: "Captures the engineering problem statement, affected assemblies, reason code, and urgency classification before formal review.",
          input: "Redlined 2D Drawing / ECR Ticket",
          criteria: "Complete Part Master & Effectivity Scope",
          output: "Validated Change Package Ready for CCB"
        },
        "02": {
          tag: "GATE 02 · WORKFLOW STAGE",
          system: "ENOVIA · BAAN IV & V",
          title: "02. Cross-Functional Impact Analysis",
          desc: "Assesses downstream impact across EBOM parent/child assemblies, tooling, supplier lead times, and existing WIP inventory.",
          input: "Where-Used Query & Multi-Level BOM",
          criteria: "Engineering, Manufacturing & Quality Sign-off",
          output: "Disposition Plan (Scrap / Rework / Use-As-Is)"
        },
        "03": {
          tag: "GATE 03 · WORKFLOW STAGE",
          system: "ENOVIA · Oracle Agile PLM",
          title: "03. Data & EBOM Reconfiguration",
          desc: "Executes part master updates, EBOM quantity/structure edits, attribute alignment, and 2D CAD drawing redline revisions.",
          input: "Approved Markup & Redline Package",
          criteria: "Zero Orphan Parts & Attribute Compliance",
          output: "Updated Draft BOM & Revision Candidate"
        },
        "04": {
          tag: "GATE 04 · WORKFLOW STAGE",
          system: "ENOVIA · 2D CAD Validation",
          title: "04. Validation & Drawing Verification",
          desc: "Performs multi-level BOM integrity audits, 2D drawing title-block/GD&T verification, and part master completeness checks.",
          input: "Draft EBOM & Revised 2D Drawing",
          criteria: "100% Quality & Drawing Compliance Check",
          output: "Verified Release-Ready Engineering Data"
        },
        "05": {
          tag: "GATE 05 · WORKFLOW STAGE",
          system: "ENOVIA · BAAN ERP",
          title: "05. Formal Engineering Release",
          desc: "Secures Change Control Board (CCB) sign-off, promotes lifecycle states to Released, and synchronizes BOM data to ERP.",
          input: "CCB Approval Signatures & Effective Date",
          criteria: "All Functional Approvers Cleared SLA/TAT",
          output: "Published Engineering Release & ERP Sync"
        },
        "06": {
          tag: "GATE 06 · WORKFLOW STAGE",
          system: "ENOVIA · NPDM · Configuration Control",
          title: "06. Configuration & Effectivity Control",
          desc: "Locks revision baselines, tracks serial/date effectivity, and maintains audit-ready lifecycle traceability across plants.",
          input: "Released Revision & Plant Effectivity",
          criteria: "Revision Traceability & Baseline Lock",
          output: "Audit-Ready Production Configuration"
        }
      };

      const protocolData = {
        ECO: {
          tag: "PROTOCOL · ECO",
          system: "ENOVIA · Agile PLM · BAAN",
          title: "ECO — Engineering Change Order",
          desc: "Authorizes formal permanent modifications to released products, EBOM structures, drawings, and part specifications.",
          input: "Approved ECR & Redlined BOM/Drawings",
          criteria: "CCB Sign-off & Disposition Verification",
          output: "New Part Revision & Released BOM Update"
        },
        ECR: {
          tag: "PROTOCOL · ECR",
          system: "ENOVIA · Oracle Agile PLM",
          title: "ECR — Engineering Change Request",
          desc: "Initiates and evaluates proposed design, quality, or cost-reduction changes before committing engineering resources.",
          input: "Issue Description & Affected Part IDs",
          criteria: "Feasibility & Cross-Functional Impact",
          output: "Approved Request Promoted to ECO"
        },
        MCO: {
          tag: "PROTOCOL · MCO",
          system: "Oracle Agile PLM · BAAN IV & V",
          title: "MCO — Manufacturing Change Order",
          desc: "Controls manufacturing-only updates such as tooling, routings, work instructions, or alternate approved vendors without altering form/fit/function.",
          input: "Shop-Floor / Process Engineering Request",
          criteria: "Manufacturing & Quality Sign-off",
          output: "Updated Routing / Manufacturing Setup"
        },
        DCO: {
          tag: "PROTOCOL · DCO",
          system: "Agile PLM · Document Control",
          title: "DCO — Document Change Order",
          desc: "Governs revisions to controlled engineering specifications, SOPs, test procedures, and technical documentation.",
          input: "Redlined Specification / SOP Draft",
          criteria: "Document Owner & QA Compliance Review",
          output: "Released Document Revision Baseline"
        },
        DECO: {
          tag: "PROTOCOL · DECO",
          system: "Oracle Agile PLM",
          title: "DECO — Document & Engineering Change",
          desc: "Combined change vehicle synchronizing both technical documentation updates and engineering item revisions in one release.",
          input: "Synchronized Drawing + Spec Redlines",
          criteria: "Dual Engineering & Doc Control Sign-off",
          output: "Aligned Item & Document Release"
        },
        DEV: {
          tag: "PROTOCOL · DEV",
          system: "PLM · Quality & Materials",
          title: "DEV — Deviation Authorization",
          desc: "Grants temporary, time- or quantity-bounded approval to use alternate materials or tolerances without permanent BOM revision.",
          input: "Supplier / Line Shortage Deviation Request",
          criteria: "Engineering Risk & Quality Containment",
          output: "Lot-Bounded Deviation Expiry Record"
        },
        EWI: {
          tag: "PROTOCOL · EWI",
          system: "Manufacturing · Shop Floor",
          title: "EWI — Engineering Work Instruction",
          desc: "Provides controlled interim or assembly-level technical guidance to production lines during transitions and NPI builds.",
          input: "Assembly Sequence & Visual Aid Markup",
          criteria: "Process Engineering & Line Lead Review",
          output: "Controlled Line-Side Work Instruction"
        }
      };

      const $tag = $("#inspector-tag");
      const $sys = $("#inspector-system");
      const $title = $("#inspector-title");
      const $desc = $("#inspector-desc");
      const $input = $("#inspector-input");
      const $criteria = $("#inspector-criteria");
      const $output = $("#inspector-output");

      function renderInspector(data) {
        if (!data || !$tag.length) return;
        $tag.text(data.tag);
        $sys.text(data.system);
        $title.text(data.title);
        $desc.text(data.desc);
        $input.text(data.input);
        $criteria.text(data.criteria);
        $output.text(data.output);
      }

      $(".lifecycle-node[data-stage]").on("click keydown", function (e) {
        if (e.type === "keydown" && e.key !== "Enter" && e.key !== " ") return;
        if (e.type === "keydown") e.preventDefault();
        const stage = $(this).attr("data-stage");
        $(".lifecycle-node").removeClass("active").attr("aria-selected", "false");
        $(".change-badge").removeClass("active");
        $(this).addClass("active").attr("aria-selected", "true");
        renderInspector(stageData[stage]);
      });

      $(".change-badge[data-protocol]").on("click", function () {
        const protocol = $(this).attr("data-protocol");
        $(".change-badge").removeClass("active");
        $(".lifecycle-node").removeClass("active").attr("aria-selected", "false");
        $(this).addClass("active");
        renderInspector(protocolData[protocol]);
      });

      // Simulated EBOM Revision Diff (Rev A -> Rev B)
      const $ebomBtn = $("#ebom-toggle-btn");
      const $ebomNote = $("#ebom-footer-note");
      $ebomBtn.on("click", function () {
        const isRevB = $(this).attr("aria-pressed") === "true";
        const nextRevB = !isRevB;
        $(this).attr("aria-pressed", String(nextRevB));
        $(this).find("span").text(nextRevB ? "Reset to Rev A" : "Simulate Rev B Release");

        $("#ebom-tbody [data-qty-a]").each(function () {
          $(this).text(nextRevB ? $(this).attr("data-qty-b") : $(this).attr("data-qty-a"));
        });
        $("#ebom-tbody [data-rev-a]").each(function () {
          $(this).text(nextRevB ? $(this).attr("data-rev-b") : $(this).attr("data-rev-a"));
        });
        $("#ebom-tbody [data-state-a]").each(function () {
          const stateText = nextRevB ? $(this).attr("data-state-b") : $(this).attr("data-state-a");
          $(this).text(stateText);
          if (stateText === "Released") {
            $(this).removeClass("state-inwork").addClass("state-released");
          } else {
            $(this).removeClass("state-released").addClass("state-inwork");
          }
        });

        $(".ebom-row-tracked").toggleClass("rev-b-active", nextRevB);

        if ($ebomNote.length) {
          $ebomNote.html(
            nextRevB
              ? "Status: <strong>Released Rev B</strong> — ECO-2025-041 approved; CMP-4108 qty updated (2 → 4) &amp; 2D drawing promoted."
              : "Status: <strong>Baseline Rev A</strong> — Pending ECO sign-off &amp; 2D drawing validation."
          );
        }
      });
    })();

    /* ----------------------------------------------------------------------
       9. ANIMATED METRIC COUNTERS
       ---------------------------------------------------------------------- */
    (function initMetricCounters() {
      const counters = document.querySelectorAll("[data-count-target]");
      if (!counters.length) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      function animateCounter(el) {
        if (el.dataset.counted === "true") return;
        el.dataset.counted = "true";
        const target = parseInt(el.getAttribute("data-count-target"), 10);
        const suffix = el.getAttribute("data-count-suffix") || "";
        if (isNaN(target) || reducedMotion) {
          el.textContent = target + suffix;
          return;
        }
        const duration = 900;
        const start = performance.now();
        function step(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = Math.round(eased * target) + suffix;
          if (progress < 1) {
            requestAnimationFrame(step);
          }
        }
        requestAnimationFrame(step);
      }

      if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                animateCounter(entry.target);
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.35 }
        );
        counters.forEach(function (c) {
          observer.observe(c);
        });
      } else {
        counters.forEach(animateCounter);
      }
    })();

    /* ----------------------------------------------------------------------
       10. ONE-CLICK COPY TO CLIPBOARD + TOAST
       ---------------------------------------------------------------------- */
    (function initCopyButtons() {
      const toast = document.getElementById("copy-toast");
      let toastTimer = null;

      function showToast(msg) {
        if (!toast) return;
        toast.textContent = msg;
        toast.classList.add("show");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () {
          toast.classList.remove("show");
        }, 2200);
      }

      $(".copy-btn[data-copy]").on("click", function () {
        const text = $(this).attr("data-copy");
        if (!text) return;

        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            showToast("Copied: " + text);
          }).catch(function () {
            showToast("Copied: " + text);
          });
        } else {
          const temp = document.createElement("textarea");
          temp.value = text;
          document.body.appendChild(temp);
          temp.select();
          document.execCommand("copy");
          document.body.removeChild(temp);
          showToast("Copied: " + text);
        }
      });
    })();

    /* ----------------------------------------------------------------------
       11. RESUME PREVIEW MODAL (LAZY LOAD PDF)
       ---------------------------------------------------------------------- */
    $("#resumePreviewModal").on("show.bs.modal", function () {
      const frame = document.getElementById("resume-preview-frame");
      if (frame && !frame.getAttribute("src")) {
        frame.setAttribute("src", frame.getAttribute("data-src"));
      }
    });

    /* ----------------------------------------------------------------------
       12. EXPERIENCE SCOPE EXPAND/COLLAPSE TOGGLE
       ---------------------------------------------------------------------- */
    $(".exp-scope-toggle").on("click", function () {
      const targetSel = $(this).attr("data-target");
      const $target = $(targetSel);
      if (!$target.length) return;

      const isCollapsed = $target.hasClass("is-collapsed");
      $target.toggleClass("is-collapsed", !isCollapsed);
      $(this).attr("aria-expanded", isCollapsed ? "true" : "false");
      $(this).find("span").text(isCollapsed ? "Show Less" : "View Full Scope (+4)");
      $(this).find("i").toggleClass("uil-angle-down", !isCollapsed).toggleClass("uil-angle-up", isCollapsed);
    });

    /* ----------------------------------------------------------------------
       13. CAPABILITY MATRIX FILTER TABS
       ---------------------------------------------------------------------- */
    $(".cap-filter-btn[data-filter]").on("click", function () {
      const filter = $(this).attr("data-filter");
      $(".cap-filter-btn").removeClass("active");
      $(this).addClass("active");

      $("#capabilities-grid .matrix-col").each(function () {
        const cats = ($(this).attr("data-cat") || "").split(/\s+/);
        if (filter === "all" || cats.indexOf(filter) !== -1) {
          $(this).removeClass("is-hidden");
        } else {
          $(this).addClass("is-hidden");
        }
      });
    });

    /* ----------------------------------------------------------------------
       14. CASE STUDY WORKFLOW DRAWER MODAL
       ---------------------------------------------------------------------- */
    const caseStudyData = {
      vba: {
        tag: "AUTOMATION · VBA & MACROS",
        title: "VBA Macro Automation for Engineering Data",
        summary: "Built practical Excel VBA automation macros to streamline repetitive BOM and engineering data checks.",
        problem: "Manual formatting, cross-checking, and repetitive copy-paste updates across engineering sheets consumed significant analyst effort and risked human typos.",
        action: "Designed and implemented structured VBA-based Excel macros and validation helpers to standardize inputs and automate repetitive data processing.",
        outcome: "Reduced manual effort, improved engineering data accuracy, and increased daily process efficiency across engineering workflows."
      },
      validation: {
        tag: "ENOVIA · 2D DRAWING & EBOM VALIDATION",
        title: "2D Drawing & Multi-Level EBOM Validation",
        summary: "Independent engineering validation ensuring drawing-to-BOM parity and clean part master records prior to release.",
        problem: "Discrepancies between 2D drawings, part master attributes, and multi-level EBOM structures can delay engineering releases or cause downstream manufacturing rework.",
        action: "Executed thorough 2D drawing verification, part master reviews, lifecycle/effectivity checks, and cross-functional discrepancy resolution with Design, Manufacturing, and Quality teams.",
        outcome: "Maintained 100% quality compliance while meeting SLA/TAT commitments across 100+ processed engineering requests."
      },
      transitions: {
        tag: "FLEX GBS INDIA · MILPITAS & MANAUS",
        title: "Customer Process Transitions & Standardization",
        summary: "Supported two major global customer transitions as Process Trainer and ECM specialist.",
        problem: "Transitioning engineering change ownership across global sites (Milpitas and Manaus) required consistent documentation, clear handoffs, and uniform compliance.",
        action: "Served as Process Trainer during transitions and contributed to SOP, SOW, FMEA, Control Plan, Kaizen, Gemba, and Time Study standardization initiatives.",
        outcome: "Delivered smooth ownership transfers for 2 major customer transitions while maintaining consistent engineering data practices."
      }
    };

    $(".case-inspect-btn[data-case]").on("click", function () {
      const key = $(this).attr("data-case");
      const item = caseStudyData[key];
      if (!item) return;

      $("#case-modal-tag").text(item.tag);
      $("#caseModalTitle").text(item.title);
      $("#case-modal-summary").text(item.summary);
      $("#case-modal-problem").text(item.problem);
      $("#case-modal-action").text(item.action);
      $("#case-modal-outcome").text(item.outcome);
      $("#caseStudyModal").modal("show");
    });

    /* ----------------------------------------------------------------------
       15. QUICK JUMP COMMAND PALETTE (CTRL+K / BUTTON)
       ---------------------------------------------------------------------- */
    (function initCommandPalette() {
      const $backdrop = $("#cmdPalette");
      const $input = $("#cmd-search-input");
      if (!$backdrop.length) return;

      function openCmd() {
        $backdrop.addClass("open");
        $input.val("").trigger("input");
        setTimeout(function () { $input.trigger("focus"); }, 40);
      }

      function closeCmd() {
        $backdrop.removeClass("open");
      }

      $("#nav-cmd-trigger").on("click", openCmd);

      $(document).on("keydown", function (e) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
          e.preventDefault();
          $backdrop.hasClass("open") ? closeCmd() : openCmd();
        } else if (e.key === "Escape" && $backdrop.hasClass("open")) {
          closeCmd();
        }
      });

      $backdrop.on("click", function (e) {
        if (e.target === this) closeCmd();
      });

      $input.on("input", function () {
        const q = ($(this).val() || "").toLowerCase().trim();
        $("#cmd-results .cmd-item").each(function () {
          const text = $(this).text().toLowerCase();
          $(this).toggle(!q || text.indexOf(q) !== -1);
        });
      });

      $("#cmd-results .cmd-item").on("click", function () {
        const cmd = $(this).attr("data-cmd");
        closeCmd();
        if (cmd === "scroll") {
          const target = $(this).attr("data-target");
          if (target && $(target).length) {
            $("html, body").stop().animate({ scrollTop: Math.max(0, $(target).offset().top - 70) }, 650);
          }
        } else if (cmd === "resume") {
          $("#resumePreviewModal").modal("show");
        } else if (cmd === "theme") {
          $(".color-mode").first().trigger("click");
        } else if (cmd === "copy") {
          const val = $(this).attr("data-copy");
          $('.copy-btn[data-copy="' + val + '"]').first().trigger("click");
        }
      });
    })();

  });

})(jQuery);
