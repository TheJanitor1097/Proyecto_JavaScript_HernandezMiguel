// JS PARA MODIFICAR LA BARRA DE TAREAS
const btn = document.getElementById("toggleSidebar");
const sidebar = document.getElementById("sidebar");
if(localStorage.getItem("sidebar") === "collapsed"){
    sidebar.classList.add("collapsed");
}
btn.addEventListener("click", () => {
    sidebar.classList.toggle("collapsed");
    if(sidebar.classList.contains("collapsed")){
        localStorage.setItem("sidebar", "collapsed");
    } else {
        localStorage.setItem("sidebar", "expanded");
    }
});

const storage = JSON.parse(localStorage.getItem("appData")) || { proyectos:{} }
const selectorProyecto = document.getElementById("selectorProyecto")
const listaActividades = document.getElementById("listaActividades")

//  Cargar proyectos
Object.keys(storage.proyectos).forEach(nombre=>{
    const option = document.createElement("option")
    option.value = nombre
    option.textContent = nombre
    selectorProyecto.appendChild(option)
})


//  Crear actividad
document.getElementById("crearActividad").onclick = () => {
    const proyecto = selectorProyecto.value;
    const nombre = document.getElementById("nombreActividad").value.trim();
    const color = document.getElementById("colorActividad").value;
    const fecha = document.getElementById("fechaActividad").value;
    const valorAct = document.getElementById("valor")
    const proyectoData = storage.proyectos[proyecto];
    if (proyectoData.fechaInicio && proyectoData.fechaFin && fecha) {
        const fActividad = new Date(fecha);
        const fInicio = new Date(proyectoData.fechaInicio);
        const fFin = new Date(proyectoData.fechaFin);
        if (fActividad < fInicio || fActividad > fFin) {
            alert("Activity must be within project dates");
            return;
        }
    }
    if(!proyecto || !nombre){
        alert("Select project and activity name");
        return;
    }
    const nuevaActividad = {
        nombre,
        color,
        fecha,
        valorAct,
        estado: "pendiente",
        feat: null,
        featNombre: null
    };
    if(!storage.proyectos[proyecto].actividades){
        storage.proyectos[proyecto].actividades = [];
    }
    storage.proyectos[proyecto].actividades.push(nuevaActividad);
    localStorage.setItem("appData", JSON.stringify(storage));
    cargarActividades();
};


//  Mostrar actividades
function cargarActividades(){
    listaActividades.innerHTML = "";
    const proyecto = selectorProyecto.value;
    if(!proyecto) return;
    const actividades = storage.proyectos[proyecto].actividades || [];
    actividades.forEach((act, index) => {
        const div = document.createElement("div");
        div.classList.add("activity-card");
        div.dataset.estado = act.estado;
        //  EDITAR
        const btnEdit = document.createElement("button");
        btnEdit.textContent = "✏️";
        btnEdit.onclick = () => {
            const nuevoNombre = prompt("Edit name", act.nombre);
            const nuevoColor = prompt("Edit color (#hex)", act.color);
            if(!nuevoNombre) return;
            act.nombre = nuevoNombre;
            if(nuevoColor) act.color = nuevoColor;
            localStorage.setItem("appData", JSON.stringify(storage));
            cargarActividades();
        };
        div.innerHTML = `
            <span style="color:${act.color}">●</span>
            ${act.nombre}
            <br>
            <small>Fecha: ${act.fecha || "-"}</small>
            <br>
            <small>Estado: ${act.estado}</small>
            ${act.estado === "finalizado" ? `<br>${act.feat} ${act.featNombre}` : ""}
        `;
        //  CAMBIAR ESTADO
        const btnEstado = document.createElement("button");
        btnEstado.textContent = "Cambiar estado";
        btnEstado.onclick = () => {
            if(act.estado === "pendiente"){
                act.estado = "progreso";
            } else if(act.estado === "progreso"){
                const emoji = prompt("Emoji del logro 🏆");
                const nombreFeat = prompt("Nombre del logro");
                const costoFeat = prompt("Valor Del Feat")
                if(!emoji || !nombreFeat){
                    alert("Feat required to finish");
                    return;
                }
                act.estado = "finalizado";
                act.feat = emoji;
                act.featNombre = nombreFeat;
                valorAct = valorAct + costoFeat
            }
            localStorage.setItem("appData", JSON.stringify(storage));
            cargarActividades();
        };
        //  ELIMINAR
        const btnDelete = document.createElement("button");
        btnDelete.textContent = "❌";
        btnDelete.onclick = () => {
            actividades.splice(index, 1);
            localStorage.setItem("appData", JSON.stringify(storage));
            cargarActividades();
        };
        div.appendChild(btnEstado);
        div.appendChild(btnEdit);
        div.appendChild(btnDelete);
        listaActividades.appendChild(div);
    });
}

function toggleActividad(index){
    const proyecto = selectorProyecto.value
    const act = storage.proyectos[proyecto].actividades[index]
    act.completado = !act.completado
    localStorage.setItem("appData", JSON.stringify(storage))
    cargarActividades()
}

function eliminarActividad(index){
    const proyecto = selectorProyecto.value
    storage.proyectos[proyecto].actividades.splice(index,1)
    localStorage.setItem("appData", JSON.stringify(storage))
    cargarActividades()
}

function editarActividad(index){
    const proyecto = selectorProyecto.value
    const act = storage.proyectos[proyecto].actividades[index]
    const nuevoNombre = prompt("Edit activity", act.nombre)
    if(!nuevoNombre) return
    act.nombre = nuevoNombre
    localStorage.setItem("appData", JSON.stringify(storage))
    cargarActividades()
}

selectorProyecto.onchange = () => {
    const proyecto = selectorProyecto.value;
    if(!proyecto) return;
    const p = storage.proyectos[proyecto];
    const inputFecha = document.getElementById("fechaActividad");
    //  limitar fechas según proyecto
    inputFecha.min = p.fechaInicio || "";
    inputFecha.max = p.fechaFin || "";
    //  recargar actividades
    cargarActividades();
};