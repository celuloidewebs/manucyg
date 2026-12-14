/* Aviso de cookies y píxel de Meta.
   El píxel solo se carga si la persona pulsa «Aceptar». La elección se guarda en este navegador.
   Para reabrir el aviso: cualquier enlace con data-cookies. */
(function () {
  var PIXEL = "230104776591924";
  var KEY = "mc-cookies"; // "si" | "no"
  var cola = [];

  function elegido() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function guardar(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function cargarPixel() {
    if (window.fbq) return;
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
    n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
    n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
    t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
    document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', PIXEL);
    fbq('track', 'PageView');
    cola.forEach(function (a) { fbq.apply(null, a); });
    cola = [];
  }

  /* Para el resto de la web: mcTrack('InitiateCheckout', {...}). Si no hay permiso, no hace nada. */
  window.mcTrack = function (evento, datos, opciones) {
    var a = ['track', evento, datos || {}, opciones || {}];
    if (elegido() !== "si") return false;
    if (window.fbq) fbq.apply(null, a); else cola.push(a);
    return true;
  };
  window.mcCookiesAceptadas = function () { return elegido() === "si"; };

  var css = '#mc-ck{position:fixed;left:16px;right:16px;bottom:16px;z-index:9999;max-width:560px;margin:0 auto;background:#140e0b;color:#e6ddd6;border:1px solid rgba(176,124,87,.45);border-radius:16px;padding:18px 18px 16px;font:14px/1.5 Inter,system-ui,sans-serif;box-shadow:0 18px 50px rgba(0,0,0,.55)}'
    + '#mc-ck p{margin:0 0 14px;color:#c9b8aa}#mc-ck a{color:#d9a074;text-decoration:underline}'
    + '#mc-ck .b{display:flex;gap:10px}#mc-ck button{flex:1;cursor:pointer;border-radius:999px;padding:11px 14px;font:600 14px Inter,system-ui,sans-serif;border:1px solid rgba(176,124,87,.6)}'
    + '#mc-ck .no{background:transparent;color:#e6ddd6}#mc-ck .si{background:#d9a074;color:#1a0f08;border-color:#d9a074}';

  function aviso() {
    if (document.getElementById('mc-ck')) return;
    if (!document.getElementById('mc-ck-css')) {
      var s = document.createElement('style'); s.id = 'mc-ck-css'; s.textContent = css; document.head.appendChild(s);
    }
    var d = document.createElement('div');
    d.id = 'mc-ck'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', 'Aviso de cookies');
    d.innerHTML = '<p>Uso cookies de Meta (Facebook e Instagram) para medir mis anuncios y enseñárselos a quien ya ha visitado la web. Solo se activan si aceptas. <a href="legal.html#cookies">Más información</a></p>'
      + '<div class="b"><button class="no" type="button">Rechazar</button><button class="si" type="button">Aceptar</button></div>';
    d.querySelector('.si').onclick = function () { guardar('si'); d.remove(); cargarPixel(); };
    d.querySelector('.no').onclick = function () {
      var antes = elegido(); guardar('no'); d.remove();
      if (antes === 'si') location.reload(); // quita el píxel ya cargado
    };
    document.body.appendChild(d);
  }

  function iniciar() {
    var e = elegido();
    if (e === 'si') cargarPixel();
    else if (e !== 'no' && !document.documentElement.hasAttribute('data-sin-aviso')) aviso();
    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('[data-cookies]');
      if (a) { ev.preventDefault(); aviso(); return; }
      /* Clic en un botón de pago de Stripe: «Inicio de pago». La página puede poner window.mcProducto = {nombre, valor}. */
      var p = ev.target.closest && ev.target.closest('a[href*="buy.stripe.com"]');
      if (p) {
        var prod = window.mcProducto || {};
        var datos = { currency: 'EUR', content_name: prod.nombre || document.title };
        if (prod.valor) datos.value = prod.valor;
        window.mcTrack('InitiateCheckout', datos);
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();
