console.log("JavaScript conectado al panel");
const lista = document.querySelector("main ul");
const formulario = document.querySelector("form");
const campoTitulo = document.querySelector("#titulo");
const campoDescripcion = document.querySelector("#descripcion");
const campoPrioridad = document.querySelector("#prioridad");
const botonCrear = formulario.querySelector('button[type="submit"]');

const aviso = document.createElement("p");
aviso.setAttribute("role", "status");
formulario.before(aviso);

let tareas = [];

function renderTareas() {
    lista.replaceChildren();

    if (tareas.length === 0) {
        const mensaje = document.createElement("li");
        mensaje.textContent = "Todavía no hay tareas.";
        lista.append(mensaje);
        return;
    }

    for (const [indice, tarea] of tareas.entries()) {
        const elemento = document.createElement("li");
        elemento.dataset.indice = indice;

        const completada = tarea.estado === "completada";
        elemento.classList.toggle("tarea-completada", completada);

        const titulo = document.createElement("strong");
        titulo.className = "titulo-tarea";
        titulo.textContent = tarea.titulo;

        const prioridad = document.createElement("span");
        prioridad.className = "badge-prioridad";
        prioridad.textContent = tarea.prioridad;

        elemento.append(titulo, " ", prioridad);

        if (tarea.descripcion) {
            const descripcion = document.createElement("p");
            descripcion.textContent = tarea.descripcion;
            elemento.append(descripcion);
        }

        const acciones = document.createElement("p");

        const completar = document.createElement("button");
        completar.type = "button";
        completar.dataset.accion = "completar";
        completar.textContent = completada ? "Marcar pendiente" : "Completar";

        const borrar = document.createElement("button");
        borrar.type = "button";
        borrar.dataset.accion = "borrar";
        borrar.textContent = "Borrar";

        acciones.append(completar, " ", borrar);
        elemento.append(acciones);
        lista.append(elemento);
    }
}

formulario.noValidate = true;

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    aviso.textContent = "";
    campoTitulo.removeAttribute("aria-invalid");

    const titulo = campoTitulo.value.trim();

    if (titulo.length < 3 || titulo.length > 80) {
        aviso.textContent = "El título debe tener entre 3 y 80 caracteres.";
        campoTitulo.setAttribute("aria-invalid", "true");
        campoTitulo.focus();
        return;
    }

    tareas.push({
        titulo,
        descripcion: campoDescripcion.value.trim(),
        prioridad: campoPrioridad.value,
        estado: "pendiente"
    });

    renderTareas();
    formulario.reset();
    campoTitulo.focus();
    aviso.textContent = "Tarea creada.";
});

lista.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const elemento = boton.closest("li[data-indice]");
    const indice = Number(elemento.dataset.indice);
    const tarea = tareas[indice];

    if (boton.dataset.accion === "borrar") {
        tareas.splice(indice, 1);
        renderTareas();
        campoTitulo.focus();
        aviso.textContent = `Tarea borrada: ${tarea.titulo}.`;
        return;
    }

    tarea.estado = tarea.estado === "pendiente" ? "completada" : "pendiente";
    renderTareas();
    lista.children[indice].querySelector('[data-accion="completar"]').focus();
    aviso.textContent = `${tarea.titulo}: ${tarea.estado}.`;
});

async function cargarTareas() {
    botonCrear.disabled = true;
    lista.replaceChildren();
    aviso.textContent = "Cargando tareas…";

    try {
        const respuesta = await fetch("datos/actividades.json");

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error("El archivo debe contener una lista de tareas.");
        }

        tareas = datos;
        renderTareas();
        aviso.textContent = "";
    } catch (error) {
        renderTareas();
        aviso.textContent = "No se pudieron cargar las tareas. Revisa el archivo y recarga la página.";
        console.error(error);
    } finally {
        botonCrear.disabled = false;
    }
}

cargarTareas();