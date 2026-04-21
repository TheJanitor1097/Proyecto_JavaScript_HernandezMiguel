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
const storage = JSON.parse(localStorage.getItem("appData")) || {
    proyectos:{},
    recursos:{}
};
// asegurar estructura
if(!storage.recursos){
    storage.recursos = {};
}
const lista = document.getElementById("listaRecursos");

//  CREAR RECURSO
document.getElementById("crearRecurso").onclick = () => {
    const nombre = document.getElementById("nombreRecurso").value.trim();
    const ocupacion = document.getElementById("ocupacionRecurso").value.trim();
    const id = document.getElementById("idRecurso").value.trim();
    const sangre = document.getElementById("sangreRecurso").value;
    const genero = document.getElementById("generoRecurso").value;
    const nacimiento = document.getElementById("nacimientoRecurso").value;
    const costo = document.getElementById("costo").value;
    const costoTotal = 0
    
    const hoy = new Date();
    const fechaNac = new Date(nacimiento);
    //  Fecha futura
    if (fechaNac > hoy) {
        alert("Birth date cannot be in the future");
        return;
    }
    //  Menor de edad
    let edad = hoy.getFullYear() - fechaNac.getFullYear();
    const m = hoy.getMonth() - fechaNac.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
        edad--;
    }
if (edad < 18) {
    alert("Resource must be at least 18 years old");
    return;
}
    if(!nombre || !ocupacion || !id){
        alert("Complete required fields");
        return;
    }
    //  evitar ID duplicado
    const existeID = Object.values(storage.recursos)
        .some(r => r.id === id);
    if(existeID){
        alert("ID already exists");
        return;
    }
    storage.recursos[nombre] = {
        id,
        ocupacion,
        sangre,
        genero,
        nacimiento,
        costo,
        costoTotal
    };
    localStorage.setItem("appData", JSON.stringify(storage));
    renderRecursos();
};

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

const inputFecha = document.getElementById("nacimientoRecurso");
// hoy en formato YYYY-MM-DD
const hoy = new Date().toISOString().split("T")[0];
inputFecha.max = hoy;

//  RENDER
function renderRecursos(){
    lista.innerHTML = "";
    Object.keys(storage.recursos).forEach(nombre => {
        const div = document.createElement("div");
        div.classList.add("resource-card");
        const ocupacion = storage.recursos[nombre].ocupacion;
        //  buscar proyectos donde participa
        const proyectos = [];
        Object.keys(storage.proyectos).forEach(p => {
            const recs = storage.proyectos[p].recursos || [];
            if(recs.includes(nombre)){
                proyectos.push(p);
            }
        });
        const inicial = nombre.charAt(0).toUpperCase();
        div.innerHTML = `
            <div class="resource-header">
                <div class="avatar">${inicial}</div>
                <div>
                    <h3>${nombre}</h3>
                    <p>${ocupacion}</p>
                </div>
            </div>
            <small>ID: ${storage.recursos[nombre].id}</small><br>
            <small>Blood: ${storage.recursos[nombre].sangre || "-"}</small><br>
            <small>Gender: ${storage.recursos[nombre].genero || "-"}</small><br>
            <small>Birth: ${storage.recursos[nombre].nacimiento || "-"}</small><br>
            <small>Cost: ${storage.recursos[nombre].costo || "-"}</small><br>
            <small>Total Cost (Projects): ${storage.recursos[nombre].costo}
            <small>Projects: ${proyectos.join(", ") || "None"}</small>
            <div class="resource-actions">
                <button class="btn-edit">Edit</button>
                <button class="btn-delete">Delete</button>
            </div>
        `;
        //  color avatar
        const avatar = div.querySelector(".avatar");
        avatar.style.backgroundColor = getColor(nombre);
        //  EDITAR
        div.querySelector(".btn-edit").onclick = () => {
            const data = storage.recursos[nombre];
            const nuevoNombre = prompt("Name", nombre);
            if(!nuevoNombre) return;
            const nuevaOcupacion = prompt("Occupation", data.ocupacion);
            const nuevoID = prompt("ID", data.id);
            const nuevaSangre = prompt("Blood Type", data.sangre);
            const nuevoGenero = prompt("Gender", data.genero);
            const nuevaFecha = prompt("Birth date (YYYY-MM-DD)", data.nacimiento);
            //  validar ID duplicado
            const existeID = Object.values(storage.recursos)
                .some(r => r.id === nuevoID && r !== data);
                const hoy = new Date();
            const fechaNac = new Date(nuevaFecha);

            if (fechaNac > hoy) {
                alert("Birth date cannot be in the future");
                return;
            }
            let edad = hoy.getFullYear() - fechaNac.getFullYear();
            const m = hoy.getMonth() - fechaNac.getMonth();
            if (m < 0 || (m === 0 && hoy.getDate() < fechaNac.getDate())) {
                edad--;
            }
            if (edad < 18) {
                alert("Resource must be at least 18 years old");
                return;
            }
            if(existeID){
                alert("ID already exists");
                return;
            }
            storage.recursos[nuevoNombre] = {
                id: nuevoID,
                ocupacion: nuevaOcupacion,
                sangre: nuevaSangre,
                genero: nuevoGenero,
                nacimiento: nuevaFecha
            };
            delete storage.recursos[nombre];
            //  actualizar proyectos
            Object.keys(storage.proyectos).forEach(p => {
                const recs = storage.proyectos[p].recursos || [];
                storage.proyectos[p].recursos = recs.map(r =>
                    r === nombre ? nuevoNombre : r
                );
            });
            localStorage.setItem("appData", JSON.stringify(storage));
            renderRecursos();
        };
        //  ELIMINAR
        div.querySelector(".btn-delete").onclick = () => {
            if(!confirm(`Delete ${nombre}?`)) return;
            //  borrar de recursos
            delete storage.recursos[nombre];
            //  quitar de proyectos
            Object.keys(storage.proyectos).forEach(p => {
                const recs = storage.proyectos[p].recursos || [];
                storage.proyectos[p].recursos =
                    recs.filter(r => r !== nombre);
            });
            localStorage.setItem("appData", JSON.stringify(storage));
            renderRecursos();
        };
        lista.appendChild(div);
    });
}

renderRecursos();;