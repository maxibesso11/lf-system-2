(() => {
  document.documentElement.classList.add("js");

  // ---------- Enlaces viejos de la portada (/#productor, etc.) -> sus páginas nuevas ----------
  const MOVIDAS = { "#productor": "/productores", "#transportista": "/transportistas", "#parador": "/transportistas#parador",
    "#numeros": "/nosotros", "#sucursales": "/sucursales", "#contacto": "/contacto", "#preguntas": "/preguntas-frecuentes" };
  if (location.pathname === "/" && MOVIDAS[location.hash]) { location.replace(MOVIDAS[location.hash]); return; }

  // ---------- Menú móvil ----------
  const toggle = document.querySelector(".nav__toggle");
  const menu = document.getElementById("menu");
  if (toggle && menu) {
    const cerrar = () => { menu.classList.remove("abierto"); toggle.setAttribute("aria-expanded", "false"); };
    toggle.addEventListener("click", () => {
      const abierto = menu.classList.toggle("abierto");
      toggle.setAttribute("aria-expanded", String(abierto));
    });
    menu.addEventListener("click", (e) => { if (e.target.closest("a")) cerrar(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });
  }

  // ---------- Sombra del menú al hacer scroll ----------
  const nav = document.querySelector(".nav");
  if (nav) {
    const alScroll = () => nav.classList.toggle("con-sombra", window.scrollY > 8);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
  }

  // ---------- Animación de entrada ----------
  const revelables = document.querySelectorAll(
    ".encabezado, .perfil, .beneficio, .paso, .ventaja, .calendario, .parador, .grafico, .sucursal, .franja-cargas, .sumate__cta"
  );
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const io = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revelables.forEach((el) => { el.classList.add("revelar"); io.observe(el); });
  }

  // ---------- Formulario de contacto ----------
  const form = document.querySelector("[data-form-contacto]");
  const detalle = form && form.querySelector("[data-detalle]");
  const detalleLabel = form && form.querySelector("[data-detalle-label]");
  const soloCliente = form ? form.querySelectorAll("[data-solo-cliente]") : [];
  const ajustarPerfil = () => {
    if (!form) return;
    const transportista = form.perfil.value === "transportista";
    detalleLabel.textContent = transportista ? "Unidades y zona" : "Carga y ruta";
    detalle.placeholder = transportista
      ? "Ej: 3 semirremolques cerealeros, zona Villa Huidobro"
      : "Ej: 300 t de maíz, Huinca Renancó a Rosario";
    soloCliente.forEach((el) => { el.hidden = transportista; });
  };
  const elegirPerfil = (valor) => {
    if (!form) return;
    const radio = form.querySelector(`input[name="perfil"][value="${valor}"]`);
    if (radio) { radio.checked = true; ajustarPerfil(); }
  };

  // ---------- Cotizador del hero ----------
  const cotizador = document.querySelector("[data-cotizador]");
  if (cotizador) {
    const resumen = () => {
      const v = (n) => cotizador.elements[n].value.trim();
      const partes = [];
      if (v("toneladas")) partes.push(`${v("toneladas")} t de ${v("carga").toLowerCase()}`);
      else partes.push(v("carga").toLowerCase());
      if (v("origen")) partes.push(`desde ${v("origen")}`);
      if (v("destino")) partes.push(`hasta ${v("destino")}`);
      return partes.join(" ");
    };
    cotizador.addEventListener("submit", (e) => {
      e.preventDefault();
      const texto = `Hola, quiero cotizar un flete: ${resumen()}.`;
      window.open(`https://wa.me/5493544589105?text=${encodeURIComponent(texto)}`, "_blank", "noopener");
    });
    const alt = cotizador.querySelector("[data-cotizador-form]");
    if (alt && !form) {
      // El formulario está en /contacto: se pasa lo que cargó en el cotizador
      alt.addEventListener("click", () => {
        location.href = "/contacto?perfil=cliente&detalle=" + encodeURIComponent(resumen().replace(/^./, (c) => c.toUpperCase())) + "#contacto";
      });
    }
    if (alt && form) {
      alt.addEventListener("click", () => {
        elegirPerfil("cliente");
        detalle.value = resumen().replace(/^./, (c) => c.toUpperCase());
        document.getElementById("contacto").scrollIntoView({ behavior: "smooth" });
        setTimeout(() => form.nombre.focus({ preventScroll: true }), 600);
      });
    }
  }

  if (!form) return;
  form.querySelectorAll('input[name="perfil"]').forEach((r) => r.addEventListener("change", ajustarPerfil));
  document.querySelectorAll("[data-perfil]").forEach((a) => {
    a.addEventListener("click", () => elegirPerfil(a.dataset.perfil));
  });
  ajustarPerfil();

  const estado = form.querySelector("[data-form-estado]");
  const mostrar = (texto, tipo) => {
    estado.hidden = false;
    estado.textContent = texto;
    estado.className = `form__aviso form__aviso--${tipo}`;
  };

  form.addEventListener("submit", async (e) => {
    const requeridos = [form.nombre, form.telefono, form.email];
    let primeroInvalido = null;
    requeridos.forEach((campo) => {
      const ok = campo.checkValidity() && (campo !== form.telefono || campo.value.replace(/\D/g, "").length >= 6);
      campo.setAttribute("aria-invalid", ok ? "false" : "true");
      if (!ok && !primeroInvalido) primeroInvalido = campo;
    });
    if (primeroInvalido) {
      e.preventDefault();
      mostrar("Completá tu nombre y un teléfono válido (y revisá el correo si lo cargaste).", "error");
      primeroInvalido.focus();
      return;
    }
    if (!window.fetch) return; // envío tradicional

    e.preventDefault();
    const boton = form.querySelector('button[type="submit"]');
    boton.disabled = true;
    boton.textContent = "Enviando…";
    try {
      const resp = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams(new FormData(form)),
      });
      const data = await resp.json().catch(() => ({}));
      if (resp.ok && data.ok) {
        form.reset();
        ajustarPerfil();
        mostrar("¡Gracias! Recibimos tu mensaje y te vamos a contactar pronto.", "ok");
      } else {
        mostrar(data.mensaje || "No pudimos enviar tu mensaje. Escribinos por WhatsApp.", "error");
      }
    } catch {
      mostrar("No pudimos enviar tu mensaje. Revisá tu conexión o escribinos por WhatsApp.", "error");
    } finally {
      boton.disabled = false;
      boton.textContent = "Enviar consulta";
      estado.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  });
})();
