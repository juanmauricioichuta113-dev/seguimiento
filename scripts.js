// Memoria Local para el Programa de Tuberculosis
let pacientesTB = JSON.parse(localStorage.getItem('pacientes_tb')) || [];

// 1. CONTROL DE CAMBIO DE PESTAÑAS (Navegación)
function verSeccion(id) {
    document.querySelectorAll('section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.btn-nav').forEach(b => b.classList.remove('active'));
    
    document.getElementById(`sec-${id}`).classList.add('active');
    
    // Buscar el botón correspondiente para ponerlo activo en el menú
    const botonActivo = Array.from(document.querySelectorAll('.btn-nav')).find(b => b.getAttribute('onclick').includes(id));
    if(botonActivo) botonActivo.classList.add('active');

    // Cargar datos dinámicos si entra a tablas o alertas
    if(id === 'pacientes-tb') cargarPacientesTB();
    if(id === 'alertas-tb') cargarAlertasTB();
}

// 2. LÓGICA FORMULARIO 1: ENVIAR FICHA GENERAL (Formspree con Fetch)
document.getElementById('form-ficha').addEventListener('submit', function(evento) {
    evento.preventDefault(); 
    const datos = new FormData(this);
    
    fetch(this.action, {
        method: this.method,
        body: datos,
        headers: { 'Accept': 'application/json' }
    })
    .then(respuesta => {
        if (respuesta.ok) {
            alert('¡Ficha General Registrada! Los datos se enviaron a tu correo correctamente.');
            this.reset();
        } else {
            alert('Error en el servidor de correos. Intente más tarde.');
        }
    })
    .catch(error => {
        alert('Error de conexión a internet.');
    });
});

// 3. LÓGICA FORMULARIO 2: REGISTRO DE PACIENTE TUBERCULOSIS (Local)
document.getElementById('form-tb').addEventListener('submit', function(e) {
    e.preventDefault();
    
    const nuevoPaciente = {
        id: Date.now(),
        nombre: document.getElementById('nombre-tb').value,
        ci: document.getElementById('ci-tb').value,
        fecha_inicio: document.getElementById('fecha_inicio').value,
        fase: document.getElementById('fase').value,
        asistio_hoy: true // Bandera lógica (Boolean)
    };

    pacientesTB.push(nuevoPaciente);
    localStorage.setItem('pacientes_tb', JSON.stringify(pacientesTB));
    
    alert('Paciente ingresado con éxito al programa de seguimiento TB.');
    this.reset();
    verSeccion('pacientes-tb'); // Saltamos a ver la tabla
});

// 4. TABLA: MOSTRAR PACIENTES TB
function cargarPacientesTB() {
    const body = document.getElementById('lista-body');
    body.innerHTML = '';

    if(pacientesTB.length === 0) {
        body.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay pacientes registrados en el programa TB.</td></tr>';
        return;
    }

    pacientesTB.forEach(p => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${p.nombre}</strong></td>
            <td>${p.ci}</td>
            <td>${p.fase}</td>
            <td>${p.fecha_inicio}</td>
            <td><span class="status ${p.asistio_hoy ? 'asistio' : 'falto'}">${p.asistio_hoy ? 'CONTRALADO' : 'INASISTENTE'}</span></td>
            <td>
                <button onclick="marcarFaltaTB(${p.id})" style="color:var(--danger); border:none; background:none; cursor:pointer; font-weight:600;">
                    <i class="fas fa-user-times"></i> Reportar Falta
                </button>
            </td>
        `;
        body.appendChild(tr);
    });
}

// 5. BANDERAS: CAMBIAR ESTADO A INASISTENTE
function marcarFaltaTB(id) {
    pacientesTB = pacientesTB.map(p => {
        if(p.id === id) p.asistio_hoy = false; // Activamos la bandera de falta
        return p;
    });
    localStorage.setItem('pacientes_tb', JSON.stringify(pacientesTB));
    cargarPacientesTB();
}

// 6. FILTRO: MOSTRAR SOLO PACIENTES CON ALERTA (Bandera en False)
function cargarAlertasTB() {
    const contenedor = document.getElementById('contenedor-alertas');
    contenedor.innerHTML = '';

    const faltantes = pacientesTB.filter(p => p.asistio_hoy === false);

    if(faltantes.length === 0) {
        contenedor.innerHTML = '<p style="color: var(--success); font-weight:bold;"><i class="fas fa-check-circle"></i> Excelente: Todos los pacientes asistieron a sus tratamientos hoy.</p>';
        return;
    }

    faltantes.forEach(p => {
        const div = document.createElement('div');
        div.className = 'alerta-item';
        div.innerHTML = `
            <div>
                <strong style="color:var(--danger); font-size:17px;">⚠️ PACIENTE CRÍTICO: ${p.nombre}</strong> <br>
                <small>CI: ${p.ci} | Fase: ${p.fase} | El paciente rompió la cadena de medicación diaria.</small>
            </div>
            <button onclick="alert('Iniciando protocolo de contacto para CI: ${p.ci}...')" class="btn-enviar" style="width:auto; margin:0; background:var(--dark-blue); font-size:14px; padding:8px 15px;">
                <i class="fas fa-phone"></i> Contactar Familiar
            </button>
        `;
        contenedor.appendChild(div);
    });
}