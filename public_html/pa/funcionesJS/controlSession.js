// Redirige al login cuando la sesión del servidor ya no está activa,
// y la renueva mientras el usuario use el teclado, el mouse o la pantalla táctil.
(function ($) {
    // Rutas relativas a este archivo, para poder incluirlo desde cualquier carpeta
    var BASE = document.currentScript.src;
    var URL_VERIFICAR = new URL("../../negocio/verificarSession.php", BASE).href;
    var URL_LOGIN = new URL("../../index.php", BASE).href;
    var INTERVALO = 60000; // revisión periódica
    var ESPERA_MINIMA = 5000; // evita una verificación por cada llamada AJAX

    var verificando = false;
    var ultimaVerificacion = 0;
    var huboActividad = false; // desde la última verificación

    function verificarSession() {
        if (verificando) {
            return;
        }
        verificando = true;
        ultimaVerificacion = Date.now();

        var renovar = huboActividad;
        huboActividad = false;

        // global: false evita que esta llamada dispare ajaxComplete
        $.ajax({url: URL_VERIFICAR, type: "POST", data: {renovar: renovar ? 1 : 0}, dataType: "json", global: false})
                .done(function (r) {
                    // Solo ante respuesta explícita: un error de red no debe sacar al usuario
                    if (r && r.activa === false) {
                        window.location.replace(URL_LOGIN);
                    }
                })
                .fail(function () {
                    // No se alcanzó a renovar: se reintenta en la próxima verificación
                    huboActividad = huboActividad || renovar;
                })
                .always(function () {
                    verificando = false;
                });
    }

    $(document).ajaxError(verificarSession);
    $(document).ajaxComplete(function () {
        if (Date.now() - ultimaVerificacion > ESPERA_MINIMA) {
            verificarSession();
        }
    });

    // Al volver a la pestaña o al usar el botón "atrás" del navegador
    document.addEventListener("visibilitychange", function () {
        if (!document.hidden) {
            verificarSession();
        }
    });
    window.addEventListener("pageshow", function (e) {
        if (e.persisted) {
            verificarSession();
        }
    });

    // capture: true detecta la actividad aunque otro script detenga el evento
    ["keydown", "input", "mousemove", "mousedown", "wheel", "touchstart"].forEach(function (evento) {
        document.addEventListener(evento, function () {
            huboActividad = true;
        }, {capture: true, passive: true});
    });

    setInterval(verificarSession, INTERVALO);
})(jQuery);
