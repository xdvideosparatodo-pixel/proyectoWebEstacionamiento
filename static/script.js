const API_URL = "";

function obtenerToken() {
    return localStorage.getItem("token");
}

function obtenerRol() {
    return localStorage.getItem("rol");
}

function guardarSesion(data) {
    localStorage.setItem("token", data.access_token);
    localStorage.setItem("rol", data.rol);
    localStorage.setItem("username", data.username);
}

function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("rol");
    localStorage.removeItem("username");
    window.location.href = "/login";
}

async function apiFetch(endpoint, options = {}) {
    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    const token = obtenerToken();
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (response.status === 401 && endpoint !== "/api/login") {
        cerrarSesion();
        return null;
    }

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
        throw new Error(data.error || `Error ${response.status}`);
    }
    return data;
}

function mostrarAlerta(mensaje, tipo = "info", contenedorId = "alerta") {
    const contenedor = document.getElementById(contenedorId);
    if (!contenedor) {
        alert(mensaje);
        return;
    }
    contenedor.innerHTML = `
        <div class="alert alert-${tipo} alert-dismissible fade show" role="alert">
            ${mensaje}
            <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
        </div>
    `;
}

function protegerRuta() {
    if (!obtenerToken() && window.location.pathname !== "/login" && window.location.pathname !== "/") {
        window.location.href = "/login";
    }
}

function initLogin() {
    const form = document.getElementById("formLogin");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("username").value.trim();
        const password = document.getElementById("password").value;

        try {
            const data = await apiFetch("/api/login", {
                method: "POST",
                body: JSON.stringify({ username, password })
            });
            guardarSesion(data);
            window.location.href = "/registros";
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

async function cargarVehiculos() {
    const tabla = document.getElementById("tablaVehiculos");
    const selectVehiculo = document.getElementById("selectVehiculo");
    if (!tabla && !selectVehiculo) return;

    try {
        const vehiculos = await apiFetch("/api/vehiculos");
        if (!vehiculos) return;

        if (tabla) {
            tabla.innerHTML = vehiculos.map(v => `
                <tr>
                    <td>${v.id_vehiculo}</td>
                    <td>${v.placa}</td>
                    <td>${v.tipo}</td>
                    <td>${v.marca || ""}</td>
                    <td>${v.modelo || ""}</td>
                    <td>${v.ci_propietario || ""}</td>
                </tr>
            `).join("");
        }

        if (selectVehiculo) {
            selectVehiculo.innerHTML = `<option value="">Seleccione un vehículo</option>` +
                vehiculos.map(v => `<option value="${v.id_vehiculo}">${v.placa} (${v.tipo})</option>`).join("");
        }
    } catch (err) {
        mostrarAlerta(err.message, "danger");
    }
}

function initVehiculos() {
    const form = document.getElementById("formVehiculo");
    cargarVehiculos();
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            placa: document.getElementById("placa").value.trim().toUpperCase(),
            tipo: document.getElementById("tipo").value,
            marca: document.getElementById("marca").value.trim(),
            modelo: document.getElementById("modelo").value.trim(),
            ci_propietario: document.getElementById("ci_propietario").value.trim()
        };

        try {
            const res = await apiFetch("/api/vehiculos", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            mostrarAlerta(res.mensaje, "success");
            form.reset();
            cargarVehiculos();
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

async function cargarEspacios() {
    const tabla = document.getElementById("tablaEspacios");
    if (!tabla) return;

    const soloDisponibles = document.getElementById("soloDisponibles")?.checked;
    const endpoint = soloDisponibles ? "/api/espacios/disponibles" : "/api/espacios";

    try {
        const espacios = await apiFetch(endpoint);
        if (!espacios) return;

        tabla.innerHTML = espacios.map(esp => `
            <tr>
                <td>${esp.id_espacio}</td>
                <td>${esp.codigo}</td>
                <td>${esp.zona}</td>
                <td>${esp.tipo}</td>
                <td>${esp.estado}</td>
            </tr>
        `).join("");
    } catch (err) {
        mostrarAlerta(err.message, "danger");
    }
}

function initEspacios() {
    const form = document.getElementById("formEspacio");
    const filtro = document.getElementById("soloDisponibles");

    if (filtro) {
        filtro.addEventListener("change", cargarEspacios);
    }

    cargarEspacios();
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const payload = {
            codigo: document.getElementById("codigo").value.trim().toUpperCase(),
            zona: document.getElementById("zona").value.trim(),
            tipo: document.getElementById("tipo").value,
            estado: document.getElementById("estado").value
        };

        try {
            const res = await apiFetch("/api/espacios", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            mostrarAlerta(res.mensaje, "success");
            form.reset();
            cargarEspacios();
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

async function cargarTarifas() {
    const tabla = document.getElementById("tablaTarifas");
    if (!tabla) return;

    try {
        const tarifas = await apiFetch("/api/tarifas");
        if (!tarifas) return;

        tabla.innerHTML = tarifas.map(t => `
            <tr>
                <td>${t.id_tarifa}</td>
                <td>${t.tipo}</td>
                <td>${t.precio_hora}</td>
                <td>${t.precio_dia_max ?? "-"}</td>
                <td>${t.estado}</td>
            </tr>
        `).join("");
    } catch (err) {
        mostrarAlerta(err.message, "danger");
    }
}

function initTarifas() {
    const form = document.getElementById("formTarifa");
    cargarTarifas();
    if (!form) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const topeRaw = document.getElementById("precio_dia_max").value;
        const payload = {
            tipo: document.getElementById("tipo").value,
            precio_hora: parseFloat(document.getElementById("precio_hora").value),
            precio_dia_max: topeRaw === "" ? null : parseFloat(topeRaw),
            estado: document.getElementById("estado").value
        };

        try {
            const res = await apiFetch("/api/tarifas", {
                method: "POST",
                body: JSON.stringify(payload)
            });
            mostrarAlerta(res.mensaje, "success");
            form.reset();
            cargarTarifas();
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

async function cargarActivos() {
    const tabla = document.getElementById("tablaActivos");
    if (!tabla) return;

    try {
        const activos = await apiFetch("/api/registros/activos");
        if (!activos) return;

        tabla.innerHTML = activos.map(r => `
            <tr>
                <td>${r.id_registro}</td>
                <td>${r.placa}</td>
                <td>${r.tipo}</td>
                <td>${r.espacio}</td>
                <td>${r.fecha_ingreso}</td>
                <td>
                    <button class="btn btn-sm btn-danger" onclick="registrarSalida(${r.id_registro})">
                        Registrar salida
                    </button>
                </td>
            </tr>
        `).join("");
    } catch (err) {
        mostrarAlerta(err.message, "danger");
    }
}

async function registrarSalida(idRegistro) {
    try {
        const res = await apiFetch(`/api/registros/${idRegistro}/salida`, {
            method: "PATCH"
        });
        mostrarAlerta(
            `${res.mensaje} | Horas cobradas: ${res.horas} | Importe: ${res.importe}`,
            "success"
        );
        cargarActivos();
        cargarEspacios();
    } catch (err) {
        mostrarAlerta(err.message, "danger");
    }
}

function initRegistros() {
    const formIngreso = document.getElementById("formIngreso");
    cargarVehiculos();
    cargarActivos();

    if (!formIngreso) return;
    formIngreso.addEventListener("submit", async (e) => {
        e.preventDefault();
        const idVehiculo = document.getElementById("selectVehiculo").value;

        try {
            const res = await apiFetch("/api/registros/ingreso", {
                method: "POST",
                body: JSON.stringify({ id_vehiculo: parseInt(idVehiculo, 10) })
            });
            mostrarAlerta(res.mensaje, "success");
            formIngreso.reset();
            cargarActivos();
            cargarEspacios();
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

function initReportes() {
    const form = document.getElementById("formReporte");
    const tabla = document.getElementById("tablaReportes");
    if (!form || !tabla) return;

    form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const desde = document.getElementById("desde").value;
        const hasta = document.getElementById("hasta").value;

        try {
            const params = new URLSearchParams({ desde, hasta });
            const filas = await apiFetch(`/api/reportes?${params.toString()}`);
            if (!filas) return;

            let totalVehiculos = 0;
            let totalGeneral = 0;

            tabla.innerHTML = filas.map(f => {
                totalVehiculos += Number(f.vehiculos || 0);
                totalGeneral += Number(f.total || 0);
                return `
                    <tr>
                        <td>${f.fecha}</td>
                        <td>${f.vehiculos}</td>
                        <td>${Number(f.total).toFixed(2)}</td>
                    </tr>
                `;
            }).join("");

            const resumen = document.getElementById("resumenReporte");
            if (resumen) {
                resumen.textContent = `Vehículos: ${totalVehiculos} | Total recaudado: ${totalGeneral.toFixed(2)}`;
            }
        } catch (err) {
            mostrarAlerta(err.message, "danger");
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    protegerRuta();

    const btnLogout = document.getElementById("btnLogout");
    if (btnLogout) {
        btnLogout.addEventListener("click", cerrarSesion);
    }

    const badgeUsuario = document.getElementById("infoUsuario");
    if (badgeUsuario && obtenerToken()) {
        badgeUsuario.textContent = `${localStorage.getItem("username")} (${obtenerRol()})`;
    }

    initLogin();
    initVehiculos();
    initEspacios();
    initTarifas();
    initRegistros();
    initReportes();
});
