//  CARGAR STORAGE
const storage = JSON.parse(localStorage.getItem("appData")) || { proyectos:{} };

//  OBTENER PROYECTO ACTUAL
const nombre = localStorage.getItem("proyectoActual");

//  VALIDACIÓN CLAVE (evita pantalla en blanco)
if(!nombre || !storage.proyectos[nombre]){
    document.body.innerHTML = "<h2 style='color:white;padding:20px'>Project not found ⚠️</h2>";
    throw new Error("Proyecto no encontrado");
}

const proyecto = storage.proyectos[nombre];

//  ELEMENTOS
const elNombre = document.getElementById("nombreProyecto");
const elDesc = document.getElementById("descripcion");
const elFechas = document.getElementById("fechas");
const contRecursos = document.getElementById("recursos");
const valorTotal = document.getElementById("valorTotal")
const contAct = document.getElementById("actividades");
const barra = document.getElementById("barraProgreso");
const texto = document.getElementById("textoProgreso");

//  NOMBRE
if(elNombre){
    elNombre.textContent = nombre;
}

//  DESCRIPCIÓN
elDesc.textContent = proyecto.descripcion || "No description";

//  FECHAS
elFechas.textContent =
    (proyecto.fechaInicio || "-") + " → " +
    (proyecto.fechaFin || "-");

//  FUNCIÓN COLOR (AVATAR)
function getColor(nombre){
    let hash = 0;
    for(let i = 0; i < nombre.length; i++){
        hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colores = [
        "#3b82f6", "#22c55e", "#f59e0b",
        "#ef4444", "#a855f7", "#06b6d4"
    ];
    return colores[Math.abs(hash) % colores.length];
}

//  RECURSOS (AVATAR BONITO)
(proyecto.recursos || []).forEach(r => {
    const div = document.createElement("div");
    div.classList.add("avatar-mini");
    div.textContent = r.charAt(0).toUpperCase();
    div.style.backgroundColor = getColor(r);
    div.title = r;
    contRecursos.appendChild(div);
});

//  ACTIVIDADES
let total = 0;
let completadas = 0;

(proyecto.actividades || []).forEach((a, index) => {
    total++;
    const div = document.createElement("div");
    div.classList.add("activity-card");

    //  clase segura (en-progreso)
    const estadoClase = (a.estado || "pendiente").replace(" ", "-");
    div.innerHTML = `
        <div>
            <span style="color:${a.color}">●</span>
            <strong>${a.nombre}</strong>
        </div>
        <div class="estado ${estadoClase}">
            ${a.estado || "pendiente"}
        </div>
        ${
            a.estado === "finalizado"
            ? `<div class="feat">${a.feat || ""} ${a.featNombre || ""}</div>`
            : ""
        }
        <button class="btn-eliminar">❌</button>
    `;

    //  CONTAR COMPLETADAS
    if(a.estado === "finalizado"){
        completadas++;
    }

    //  ELIMINAR ACTIVIDAD
    div.querySelector(".btn-eliminar").addEventListener("click", () => {
        proyecto.actividades.splice(index, 1);
        localStorage.setItem("appData", JSON.stringify(storage));
        location.reload();
    });
    contAct.appendChild(div);
});

//  PROGRESO
const progreso = total === 0
    ? 0
    : Math.round((completadas / total) * 100);
barra.style.width = progreso + "%";
texto.textContent = progreso + "%";

//  EDITAR PROYECTO
const btnEditar = document.getElementById("btnEditarProyecto");
const modal = document.getElementById("modalEditar");
const inputNombreEdit = document.getElementById("editNombre");
const inputDescEdit = document.getElementById("editDescripcion");
const inputInicioEdit = document.getElementById("editInicio");
const inputFinEdit = document.getElementById("editFin");
const selectRecursosEdit = document.getElementById("editRecursos");
const btnGuardarEdit = document.getElementById("guardarCambios");
const btnCancelarEdit = document.getElementById("cancelarEdicion");

//  CARGAR RECURSOS EN SELECT
function cargarSelectRecursos() {
    selectRecursosEdit.innerHTML = "";
    Object.keys(storage.recursos || {}).forEach(nombreR => {
        const option = document.createElement("option");
        option.value = nombreR;
        option.textContent = nombreR;
        // marcar seleccionados actuales
        if((proyecto.recursos || []).includes(nombreR)){
            option.selected = true;
        }
        selectRecursosEdit.appendChild(option);
    });
}
//  ABRIR MODAL
btnEditar.addEventListener("click", () => {
    modal.style.display = "flex";
    inputNombreEdit.value = nombre;
    inputDescEdit.value = proyecto.descripcion || "";
    inputInicioEdit.value = proyecto.fechaInicio || "";
    inputFinEdit.value = proyecto.fechaFin || "";
    cargarSelectRecursos(); // IMPORTANTE
});

//  CERRAR MODAL
btnCancelarEdit.addEventListener("click", () => {
    modal.style.display = "none";
});

//  GUARDAR CAMBIOS
btnGuardarEdit.addEventListener("click", () => {
    const nuevoNombre = inputNombreEdit.value.trim();
    const nuevaDesc = inputDescEdit.value.trim();
    const nuevaInicio = inputInicioEdit.value;
    const nuevaFin = inputFinEdit.value;
    // validar fechas
    if(nuevaInicio && nuevaFin && new Date(nuevaFin) < new Date(nuevaInicio)){
        alert("End date cannot be earlier than start date");
        return;
    }
    // recursos seleccionados
    const nuevosRecursos = Array.from(selectRecursosEdit.selectedOptions).map(o => o.value);
     //  DEBUG (puedes verlo en consola)
    console.log("Recursos seleccionados:", nuevosRecursos);
    proyecto.recursos = nuevosRecursos;
    localStorage.setItem("appData", JSON.stringify(storage));
    modal.style.display = "none";
    location.reload();
    //  SI CAMBIA EL NOMBRE → CLAVE NUEVA
    if(nuevoNombre && nuevoNombre !== nombre){
        storage.proyectos[nuevoNombre] = {
            ...proyecto,
            descripcion: nuevaDesc,
            fechaInicio: nuevaInicio,
            fechaFin: nuevaFin,
            recursos: nuevosRecursos
        };
        delete storage.proyectos[nombre];
        localStorage.setItem("proyectoActual", nuevoNombre);
    } else {
        // actualizar mismo proyecto
        proyecto.descripcion = nuevaDesc;
        proyecto.fechaInicio = nuevaInicio;
        proyecto.fechaFin = nuevaFin;
        proyecto.recursos = nuevosRecursos;
    }
    localStorage.setItem("appData", JSON.stringify(storage));
    modal.style.display = "none";
    location.reload(); //  refrescar vista
});

//  BOTÓN VOLVER (FIX REAL)
const btnVolver = document.getElementById("btnVolver");
if(btnVolver){
    btnVolver.addEventListener("click", () => {
        window.location.href = "/HTML/proyecto.html";
    });
}