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
    proyectos: {}
};
const contenedor = document.getElementById("calendario");

function getColor(nombre) {
    let hash = 0;
    for (let i = 0; i < nombre.length; i++) {
        hash = nombre.charCodeAt(i) + ((hash << 5) - hash);
    }
    const colores = [
        "#3b82f6", "#22c55e", "#f59e0b",
        "#ef4444", "#a855f7", "#06b6d4"
    ];
    return colores[Math.abs(hash) % colores.length];
}

const calendar = document.getElementById("calendar");
const mesTexto = document.getElementById("mesActual");

let currentDate = new Date();

// 🔹 Render calendario
function renderCalendar() {
    calendar.innerHTML = "";
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    mesTexto.textContent = currentDate.toLocaleString("default", {
        month: "long",
        year: "numeric"
    });
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    // Espacios vacíos inicio
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("div");
        calendar.appendChild(empty);
    }

    // Días del mes
    for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month, day);
        const div = document.createElement("div");
        div.classList.add("day");
        const span = document.createElement("span");
        span.textContent = day;
        div.appendChild(span);

        //  Verificar proyectos
        Object.keys(storage.proyectos).forEach(nombre => {
            const p = storage.proyectos[nombre];
            if (!p.fechaInicio || !p.fechaFin) {
                const aviso = document.createElement("div");
                aviso.classList.add("evento");
                aviso.style.backgroundColor = "#64748b"; // gris
                aviso.textContent = nombre + " (no date)";
                div.appendChild(aviso);
                return;
            }
            const inicio = new Date(p.fechaInicio);
            const fin = new Date(p.fechaFin);
            // Validar fechas reales
            if (isNaN(inicio) || isNaN(fin)) return;
            if (date >= inicio && date <= fin) {
                const evento = document.createElement("div");
                evento.classList.add("evento");
                evento.textContent = nombre;
                // 🎨 color dinámico
                evento.style.backgroundColor = getColor(nombre);
                div.appendChild(evento);
            }
            //  ACTIVIDADES DEL PROYECTO
            const actividades = p.actividades || [];
            actividades.forEach(a => {
                if(!a.fecha) return;
                const fechaAct = new Date(a.fecha);
                // comparar día exacto
                if (
                    fechaAct.getFullYear() === date.getFullYear() &&
                    fechaAct.getMonth() === date.getMonth() &&
                    fechaAct.getDate() === date.getDate()
                ) {
                    const evento = document.createElement("div");
                    evento.classList.add("evento");
                    //  mostrar feat + nombre
                    evento.textContent = `${a.feat || ""} ${a.nombre}`;
                    //  color
                    evento.style.backgroundColor = a.color;
                    //  tooltip
                    evento.title = `${a.nombre} (${nombre})`;
                    div.appendChild(evento);
                    evento.onclick = () => {
                        localStorage.setItem("proyectoActual", nombre);
                        window.location.href = "/HTML/proyecto.html";
                    };
                }
            });
        });
        calendar.appendChild(div);
    }
}

// 🔹 Navegación
document.getElementById("prevMonth").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() - 1);
    renderCalendar();
};
document.getElementById("nextMonth").onclick = () => {
    currentDate.setMonth(currentDate.getMonth() + 1);
    renderCalendar();
};

// 🔹 Inicializar
renderCalendar();