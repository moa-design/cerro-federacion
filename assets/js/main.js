(function () {
  "use strict";

  var PRODUCTOS = typeof PRODUCTOS_DATA !== "undefined" ? PRODUCTOS_DATA : [];

  function fotoUrl(slug, n) {
    var num = n < 10 ? "0" + n : String(n);
    return "assets/img/productos/" + slug + "/" + num + ".webp";
  }

  function renderGrid() {
    var grid = document.getElementById("productosGrid");
    var html = PRODUCTOS.map(function (p, index) {
      return (
        '<article class="producto-card reveal" data-index="' + index + '" tabindex="0" style="transition-delay:' + (index % 4) * 70 + 'ms">' +
        '<img src="' + fotoUrl(p.slug, 1) + '" alt="' + p.nombre + '" loading="lazy">' +
        (p.pdf ? '<span class="producto-card__badge">Análisis</span>' : "") +
        '<span class="producto-card__label">' + p.nombre + "</span>" +
        "</article>"
      );
    }).join("");
    grid.innerHTML = html;

    grid.querySelectorAll(".producto-card").forEach(function (card) {
      card.addEventListener("click", function () {
        openModal(Number(card.dataset.index));
      });
      card.addEventListener("keypress", function (e) {
        if (e.key === "Enter") openModal(Number(card.dataset.index));
      });
      observeReveal(card);
    });
  }

  var modal = document.getElementById("productoModal");
  var modalGallery = document.getElementById("modalGallery");
  var modalTitle = document.getElementById("modalTitle");
  var modalUso = document.getElementById("modalUso");
  var modalDownload = document.getElementById("modalDownload");
  var galleryTimer = null;

  function openModal(index) {
    var p = PRODUCTOS[index];
    modalTitle.textContent = p.nombre;
    modalUso.textContent = p.uso;

    var imgsHtml = "";
    for (var i = 1; i <= p.fotos; i++) {
      imgsHtml +=
        '<img src="' + fotoUrl(p.slug, i) + '" alt="' + p.nombre + " foto " + i + '" class="' +
        (i === 1 ? "is-active" : "") + '">';
    }
    var dotsHtml = "";
    for (var j = 0; j < p.fotos; j++) {
      dotsHtml += '<span class="modal__gallery-dot' + (j === 0 ? " is-active" : "") + '" data-dot="' + j + '"></span>';
    }
    modalGallery.innerHTML = imgsHtml + '<div class="modal__gallery-nav">' + dotsHtml + "</div>";

    if (p.pdf) {
      modalDownload.href = "assets/docs/" + p.pdf;
      modalDownload.classList.remove("is-disabled");
      modalDownload.textContent = "Descargar análisis";
      modalDownload.setAttribute("download", "");
    } else {
      modalDownload.href = "#";
      modalDownload.classList.add("is-disabled");
      modalDownload.textContent = "Análisis no disponible";
      modalDownload.removeAttribute("download");
    }

    modal.classList.add("is-open");
    requestAnimationFrame(function () {
      modal.classList.add("is-visible");
    });
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    startGalleryAutoplay(p.fotos);
  }

  function closeModal() {
    modal.classList.remove("is-visible");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    clearInterval(galleryTimer);
    setTimeout(function () {
      modal.classList.remove("is-open");
    }, 250);
  }

  function startGalleryAutoplay(total) {
    clearInterval(galleryTimer);
    if (total <= 1) return;
    var current = 0;
    galleryTimer = setInterval(function () {
      current = (current + 1) % total;
      setActiveSlide(current);
    }, 3200);
  }

  function setActiveSlide(idx) {
    var imgs = modalGallery.querySelectorAll("img");
    var dots = modalGallery.querySelectorAll(".modal__gallery-dot");
    imgs.forEach(function (img, i) { img.classList.toggle("is-active", i === idx); });
    dots.forEach(function (dot, i) { dot.classList.toggle("is-active", i === idx); });
  }

  modalGallery.addEventListener("click", function (e) {
    if (e.target.classList.contains("modal__gallery-dot")) {
      clearInterval(galleryTimer);
      setActiveSlide(Number(e.target.dataset.dot));
    }
  });

  modal.querySelectorAll("[data-close]").forEach(function (el) {
    el.addEventListener("click", closeModal);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
  });

  /* Hero slideshow */
  function startHeroSlideshow() {
    var slides = document.querySelectorAll(".hero__slide");
    if (slides.length <= 1) return;
    var i = 0;
    setInterval(function () {
      slides[i].classList.remove("is-active");
      i = (i + 1) % slides.length;
      slides[i].classList.add("is-active");
    }, 6000);
  }

  /* Mobile nav */
  function initNav() {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    toggle.addEventListener("click", function () {
      var isOpen = menu.classList.toggle("is-open");
      toggle.classList.toggle("is-active", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    });
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        menu.classList.remove("is-open");
        toggle.classList.remove("is-active");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Header shrink on scroll */
  function initHeaderScroll() {
    var header = document.getElementById("header");
    window.addEventListener("scroll", function () {
      header.classList.toggle("is-scrolled", window.scrollY > 20);
    });
  }

  /* Scroll-reveal animations */
  var revealObserver = null;
  function getRevealObserver() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );
    }
    return revealObserver;
  }
  function observeReveal(el) {
    getRevealObserver().observe(el);
  }
  function initReveal() {
    document.querySelectorAll(".reveal").forEach(observeReveal);
  }

  document.getElementById("year").textContent = new Date().getFullYear();

  renderGrid();
  startHeroSlideshow();
  initNav();
  initHeaderScroll();
  initReveal();
})();
