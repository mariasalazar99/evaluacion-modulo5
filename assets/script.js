// Título escrito en máquina de escribir
function typeWriter(element, text, speed = 100) {
  let i = 0;
  element.textContent = '';
  function type() {
    if (i < text.length) {
      element.textContent += text.charAt(i);
      i++;
      setTimeout(type, speed);
    }
  }
  type();
}

const titulo = document.querySelector('.titulo-app');
typeWriter(titulo, 'Lista de tareas', 80);

class Tarea {
    constructor(descripcion, fechaLimite = null) {
        this.id = crypto.randomUUID();
        this.descripcion = descripcion;
        this.estado = "pendiente";
        this.fechaCreacion = new Date().toISOString();
        this.fechaLimite = fechaLimite;
    }

    cambiarEstado() {
        this.estado =
            this.estado === "pendiente"
                ? "completada"
                : "pendiente";
    }
}


class GestorTareas {
    #storageKey = "tareas";

    constructor() {
        this.tareas = this.#cargar();
    }

    #cargar() {
        try {
            const datos =
                JSON.parse(
                    localStorage.getItem(this.#storageKey)
                ) || [];

            return datos.map((t) =>
                Object.assign(
                    new Tarea(
                        t.descripcion,
                        t.fechaLimite
                    ),
                    t
                )
            );

        } catch (error) {
            console.error(
                "Error al leer tareas del localStorage:",
                error
            );

            return [];
        }
    }

    #guardar() {
        localStorage.setItem(
            this.#storageKey,
            JSON.stringify(this.tareas)
        );
    }

    agregarTarea(descripcion, fechaLimite) {
        const nueva = new Tarea(
            descripcion,
            fechaLimite
        );

        this.tareas.push(nueva);

        this.#guardar();

        return nueva;
    }

    editarTarea(id, descripcion, fechaLimite) {
        const tarea = this.tareas.find(
            (t) => t.id === id
        );

        if (!tarea) return;

        tarea.descripcion = descripcion;
        tarea.fechaLimite = fechaLimite;

        this.#guardar();
    }

    cambiarEstado(id) {
        const tarea = this.tareas.find(
            (t) => t.id === id
        );

        if (!tarea) return;

        tarea.cambiarEstado();

        this.#guardar();
    }

    eliminarTarea(id) {
        this.tareas = this.tareas.filter(
            (t) => t.id !== id
        );

        this.#guardar();
    }

    obtenerTareas() {
        return [...this.tareas];
    }
}


const formTarea =
    document.getElementById("formTarea");

const txtTarea =
    document.getElementById("txtTarea");

const txtFechaLimite =
    document.getElementById("txtFechaLimite");

const btnGuardar =
    document.getElementById("btnGuardar");

const lista =
    document.getElementById("lista");

const notificacionDiv =
    document.getElementById("notificacion");


const gestor = new GestorTareas();

let idEditar = null;



if (gestor.obtenerTareas().length === 0) {
    gestor.agregarTarea(
        "Hola, soy una tarea de ejemplo 😁"
    );
}

const formatearFecha = (isoString) => {
    const fecha = new Date(isoString);

    return fecha.toLocaleDateString(
        "es-AR",
        {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        }
    );
};

const calcularTiempoRestante = (fechaLimite) => {

    const diferencia =
        new Date(fechaLimite).getTime()
        - Date.now();

    const vencido = diferencia <= 0;

    const abs = Math.abs(diferencia);

    const dias =
        Math.floor(
            abs / (1000 * 60 * 60 * 24)
        );

    const horas =
        Math.floor(
            (abs / (1000 * 60 * 60)) % 24
        );

    const minutos =
        Math.floor(
            (abs / (1000 * 60)) % 60
        );

    const segundos =
        Math.floor(
            (abs / 1000) % 60
        );

    return {
        dias,
        horas,
        minutos,
        segundos,
        vencido
    };
};


const cancelarEdicion = () => {

    idEditar = null;

    txtTarea.value = "";
    txtFechaLimite.value = "";

    btnGuardar.textContent = "Guardar";

    txtTarea.focus();
};


const API_URL =
    "https://jsonplaceholder.typicode.com/todos";


const obtenerTareasDesdeAPI = async () => {

    try {

        const respuesta =
            await fetch(
                `${API_URL}?_limit=5`
            );

        if (!respuesta.ok) {
            throw new Error(
                "No se pudieron obtener las tareas desde la API."
            );
        }

        const datos =
            await respuesta.json();

        console.log(
            "Tareas obtenidas desde la API:",
            datos
        );

        return datos;

    } catch (error) {

        console.error(
            "Error al consumir la API:",
            error
        );

        return [];
    }
};

const guardarTareaEnAPI = async (tarea) => {

    try {

        const respuesta =
            await fetch(API_URL, {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify({
                    title: tarea.descripcion,
                    completed:
                        tarea.estado === "completada",
                    userId: 1
                })
            });

        if (!respuesta.ok) {
            throw new Error(
                "No se pudo guardar la tarea en la API."
            );
        }

        const datos =
            await respuesta.json();

        console.log(
            "Tarea enviada correctamente a la API:",
            datos
        );

        return datos;

    } catch (error) {

        console.error(
            "Error al guardar la tarea en la API:",
            error
        );

        return null;
    }
};


const simularRetardo = (ms = 600) =>
    new Promise((resolve) =>
        setTimeout(resolve, ms)
    );


const mostrarNotificacion = (mensaje) => {

    notificacionDiv.textContent = mensaje;

    notificacionDiv.classList.add("visible");

    setTimeout(() => {
        notificacionDiv.classList.remove("visible");
    }, 3000);
};


setInterval(() => {

    gestor.obtenerTareas().forEach(
        ({ id, fechaLimite, estado }) => {

            const span =
                lista.querySelector(
                    `.contador[data-id="${id}"]`
                );

            if (!span || !fechaLimite) {
                return;
            }

            if (estado === "completada") {

                span.textContent = "✓ Completada";

                span.classList.remove(
                    "vencido"
                );

                return;
            }

            const {
                dias,
                horas,
                minutos,
                segundos,
                vencido
            } =
                calcularTiempoRestante(
                    fechaLimite
                );

            span.textContent = vencido
                ? "⏰ Vencida"
                : `Faltan ${dias}d ${horas}h ${minutos}m ${segundos}s`;

            span.classList.toggle(
                "vencido",
                vencido
            );
        }
    );

}, 1000);

const renderizar = () => {

    lista.replaceChildren();

    const tareas =
        gestor.obtenerTareas();


    if (tareas.length === 0) {

        const vacio =
            document.createElement("li");

        vacio.className = "vacio";

        vacio.textContent =
            "No hay tareas cargadas todavía";

        lista.appendChild(vacio);

        return;
    }


    tareas.forEach(
        ({
            id,
            descripcion,
            estado,
            fechaCreacion,
            fechaLimite
        }) => {

            const li =
                document.createElement("li");

            li.dataset.id = id;

            li.className =
                estado === "completada"
                    ? "completada"
                    : "";


            const contenido =
                document.createElement("div");

            contenido.className =
                "contenido";


            const checkbox =
                document.createElement("input");

            checkbox.type = "checkbox";

            checkbox.checked =
                estado === "completada";

            checkbox.title =
                "Marcar como completada";


            const textoFecha =
                document.createElement("div");

            textoFecha.className =
                "texto-fecha";


            const span =
                document.createElement("span");

            span.className = "texto";

            span.textContent =
                descripcion;

            span.title =
                `Creada el ${formatearFecha(
                    fechaCreacion
                )}`;


            textoFecha.appendChild(span);


            if (fechaLimite) {

                const contador =
                    document.createElement("small");

                contador.className =
                    "contador";

                contador.dataset.id = id;

                textoFecha.appendChild(
                    contador
                );
            }


            contenido.append(
                checkbox,
                textoFecha
            );


            const acciones =
                document.createElement("div");

            acciones.className =
                "acciones";


            const btnEditar =
                document.createElement("button");

            btnEditar.className =
                "btn btn-sm editar";

            btnEditar.dataset.id = id;

            btnEditar.textContent =
                "Editar";


            const btnEliminar =
                document.createElement("button");

            btnEliminar.className =
                "btn btn-sm eliminar";

            btnEliminar.dataset.id = id;

            btnEliminar.textContent =
                "Eliminar";


            acciones.append(
                btnEditar,
                btnEliminar
            );


            li.append(
                contenido,
                acciones
            );

            lista.appendChild(li);
        }
    );
};

formTarea.addEventListener(
    "submit",
    async (e) => {

        e.preventDefault();


        const descripcion =
            txtTarea.value.trim();


        if (descripcion === "") {

            alert("Ingrese una tarea");

            txtTarea.focus();

            return;
        }


        btnGuardar.disabled = true;

        btnGuardar.textContent =
            "Guardando...";


        await simularRetardo();


        const fechaLimite =
            txtFechaLimite.value || null;

        if (idEditar === null) {

            const nuevaTarea =
                gestor.agregarTarea(
                    descripcion,
                    fechaLimite
                );


            await guardarTareaEnAPI(
                nuevaTarea
            );


            mostrarNotificacion(
                "Tarea agregada correctamente ✅"
            );


        } else {

            gestor.editarTarea(
                idEditar,
                descripcion,
                fechaLimite
            );


            const tareaActualizada =
                gestor.obtenerTareas().find(
                    (t) =>
                        t.id === idEditar
                );

            if (tareaActualizada) {

                await guardarTareaEnAPI(
                    tareaActualizada
                );
            }


            idEditar = null;


            mostrarNotificacion(
                "Tarea actualizada ✏️"
            );
        }


        btnGuardar.disabled = false;

        btnGuardar.textContent =
            "Guardar";

        txtTarea.value = "";

        txtFechaLimite.value = "";


        renderizar();

        txtTarea.focus();
    }
);


txtTarea.addEventListener(
    "keydown",
    (e) => {

        if (
            e.key === "Escape" &&
            idEditar !== null
        ) {
            cancelarEdicion();
        }
    }
);


txtTarea.addEventListener("input", () => {
    btnGuardar.disabled =
        txtTarea.value.trim() === "";
});

lista.addEventListener(
    "click",
    (e) => {

        const { id } =
            e.target.dataset;


        if (!id) return;

        if (
            e.target.classList.contains(
                "eliminar"
            )
        ) {

            if (
                confirm(
                    "¿Eliminar esta tarea?"
                )
            ) {

                gestor.eliminarTarea(id);


                if (idEditar === id) {
                    cancelarEdicion();
                }


                renderizar();
            }
        }


        if (
            e.target.classList.contains(
                "editar"
            )
        ) {

            const tarea =
                gestor.obtenerTareas().find(
                    (t) => t.id === id
                );


            if (!tarea) return;


            txtTarea.value =
                tarea.descripcion;


            txtFechaLimite.value =
                tarea.fechaLimite ?? "";


            idEditar = id;


            btnGuardar.textContent =
                "Actualizar";


            txtTarea.focus();
        }
    }
);


lista.addEventListener(
    "change",
    (e) => {

        if (
            e.target.type !== "checkbox"
        ) {
            return;
        }


        const li =
            e.target.closest("li");


        if (!li) return;


        gestor.cambiarEstado(
            li.dataset.id
        );


        renderizar();
    }
);


lista.addEventListener("mouseover", (e) => {

    const li = e.target.closest("li");

    if (!li || li.classList.contains("vacio")) {
        return;
    }

    li.style.borderColor = "var(--lavanda-osc)";
});

lista.addEventListener("mouseout", (e) => {

    const li = e.target.closest("li");

    if (!li || li.classList.contains("vacio")) {
        return;
    }

    li.style.borderColor = "";
});

renderizar();

obtenerTareasDesdeAPI()
    .then((tareasAPI) => {

        console.log(
            `La API respondió con ${tareasAPI.length} tareas.`
        );

    });