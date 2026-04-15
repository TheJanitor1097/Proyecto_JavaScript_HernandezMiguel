//  LOCAL STORAGE
const storage = JSON.parse(localStorage.getItem("appData")) || {
    proyectos: {},
    recursos: {}
};

// asegurar estructura
if(!storage.recursos){
    storage.recursos = {};
}

//  SIDEBAR
const btn = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");
if(localStorage.getItem("sidebar") === "collapsed"){
    sidebar.classList.add("collapsed");
}
btn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    localStorage.setItem(
        "sidebar",
        sidebar.classList.contains("collapsed") ? "collapsed" : "expanded"
    );
});

//  ELEMENTOS DOM
const modal = document.getElementById("modalProyecto");
const btnGuardar = document.getElementById("guardarProyecto");
const btnCancelar = document.getElementById("cancelarProyecto");
const inputNombre = document.getElementById("nombreProyecto");
const lista = document.getElementById("project-list");
const btnProject = document.getElementById("btnAgregar");
const inputInicio = document.getElementById("fechaInicio");
const inputFin = document.getElementById("fechaFin");
const selectRecursos = document.getElementById("selectRecursos");
const inputDesc = document.getElementById("descripcionProyecto");

//  LLENAR SELECT RECURSOS
if(selectRecursos){
    Object.keys(storage.recursos).forEach(nombre => {
        const option = document.createElement("option");
        option.value = nombre;
        option.textContent = nombre;
        selectRecursos.appendChild(option);
    });
}

//  VALIDAR FECHAS
inputInicio.addEventListener("change", () => {
    inputFin.min = inputInicio.value;
});

// MODAL
btnProject.addEventListener("click", () => {
    modal.style.display = "flex";
});
btnCancelar.addEventListener("click", () => {
    modal.style.display = "none";
});

// CREAR PROYECTO
btnGuardar.addEventListener("click", () => {
    const nombre = inputNombre.value.trim();
    const descripcion = inputDesc.value.trim();
    const finicio = inputInicio.value;
    const fFin = inputFin.value;
    if(!nombre){
        alert("Write a project name");
        return;
    }
    if(finicio && fFin && new Date(fFin) < new Date(finicio)){
        alert("End date cannot be earlier than start date");
        return;
    }
    const seleccionados = Array.from(selectRecursos.selectedOptions).map(o => o.value);
    if(!storage.proyectos[nombre]){
        storage.proyectos[nombre] = {
            fechaInicio: inputInicio.value || null,
            fechaFin: inputFin.value || null,
            descripcion: descripcion || "No description",
            recursos: seleccionados,
            actividades: []
        };
    }
    localStorage.setItem("appData", JSON.stringify(storage));
    inputNombre.value = "";
    modal.style.display = "none";
    renderProjects();
});

//  COLOR DINÁMICO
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

//  RENDER PROYECTOS
function renderProjects() {
    lista.innerHTML = "";
    Object.keys(storage.proyectos).forEach(nombre => {
        const proyecto = storage.proyectos[nombre];
        const card = document.createElement("div");
        card.classList.add("project-card");
        //  TITULO
        const title = document.createElement("h3");
        title.textContent = nombre;
        //  FECHAS
        const fechas = document.createElement("p");
        fechas.textContent = `${proyecto.fechaInicio || "-"} → ${proyecto.fechaFin || "-"}`;
        //  ACTIVIDADES
        const contActividades = document.createElement("div");
        contActividades.classList.add("actividades-card");
        const actividades = proyecto.actividades || [];
        card.addEventListener("click", () => {
            localStorage.setItem("proyectoActual", nombre);
            window.location.href = "/HTML/proyecto-detalle.html";
        });
        actividades.forEach(a => {
            const act = document.createElement("div");
            act.classList.add("actividad-mini");
            act.innerHTML = `
                <span style="color:${a.color}">●</span>
                ${a.nombre}
                ${a.estado === "finalizado" ? `${a.feat}` : ""}
            `;
            contActividades.appendChild(act);
        });
        //  RECURSOS (CORRECTO)
        const recs = proyecto.recursos || [];
        const contAvatares = document.createElement("div");
        contAvatares.classList.add("avatars");
        recs.slice(0,3).forEach(r => {
            const avatar = document.createElement("div");
            avatar.classList.add("avatar-mini");
            avatar.textContent = r.charAt(0).toUpperCase();
            avatar.style.backgroundColor = getColor(r);
            avatar.title = `${r} • ${storage.recursos?.[r]?.ocupacion || ""}`;
            contAvatares.appendChild(avatar);
        });
        if(recs.length > 3){
            const extra = document.createElement("div");
            extra.classList.add("avatar-extra");
            extra.textContent = "+" + (recs.length - 3);
            contAvatares.appendChild(extra);
        }
        //  BOTÓN ELIMINAR
        const btnDelete = document.createElement("button");
        btnDelete.textContent = "🗑️";
        btnDelete.addEventListener("click", (e) => {
            e.stopPropagation();
            delete storage.proyectos[nombre];
            localStorage.setItem("appData", JSON.stringify(storage));
            renderProjects();
        });
        //  ORDEN FINAL
        card.appendChild(title);
        card.appendChild(fechas);
        card.appendChild(contActividades);
        card.appendChild(contAvatares);
        card.appendChild(btnDelete);
        lista.appendChild(card);
    });
    actualizarDashboard();
}

//  DASHBOARD
function actualizarDashboard(){
    let totalProyectos = 0;
    let totalActividades = 0;
    let completadas = 0;
    Object.keys(storage.proyectos).forEach(nombre => {
        totalProyectos++;
        const actividades = storage.proyectos[nombre].actividades || [];
        totalActividades += actividades.length;
        actividades.forEach(a => {
            if(a.completado){
                completadas++;
            }
        });
    });
    const progreso = totalActividades === 0 
        ? 0 
        : Math.round((completadas / totalActividades) * 100);
    document.getElementById("totalProyectos").textContent = totalProyectos;
    document.getElementById("totalActividades").textContent = totalActividades;
    document.getElementById("totalCompletadas").textContent = completadas;
    document.getElementById("progresoGlobal").style.width = progreso + "%";
    document.getElementById("textoProgreso").textContent = progreso + "%";
}

//  INIT
renderProjects();
actualizarDashboard();