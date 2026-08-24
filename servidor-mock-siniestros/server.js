// ==================================================================
// SeguriTech - API simulada del módulo de evaluación de siniestros
// Provee: autenticación por rol, listado maestro de siniestros y
// cálculo de liquidación de referencia.
//
// USUARIOS DE PRUEBA:
//   gestor_campo       -> Rol GESTOR
//   supervisor_siniestros -> Rol SUPERVISOR
//   admin_seguritech   -> Rol ADMIN
//   (todos con contraseña: password123)
// ==================================================================
const express = require('express');
const cors = require('cors');

const app = express();
const PUERTO = 3000;

app.use(cors());
app.use(express.json());

// ------------------------- Base de datos simulada -------------------------
const USUARIOS = [
  { id: 1, username: 'gestor_campo', nombre: 'Camilo Restrepo', rol: 'GESTOR' },
  { id: 2, username: 'supervisor_siniestros', nombre: 'Diana Ospina', rol: 'SUPERVISOR' },
  { id: 3, username: 'admin_seguritech', nombre: 'Laura Ramírez', rol: 'ADMIN' }
];

// Catálogo de siniestros. NOTA: el frontend consulta este catálogo una sola
// vez; las actualizaciones en tiempo real de montos y estados se simulan en
// el cliente para demostrar trackBy sin depender de polling.
const SINIESTROS = [
  {
    id: 101,
    poliza: 'ST-2024-0001',
    asegurado: 'Textiles Manizales S.A.S.',
    tipo: 'INCENDIO',
    descripcion: 'Incendio en bodega principal de almacenamiento de telas.',
    montoEstimado: 12500000,
    clasificacionRiesgo: 'ALTO',
    estado: 'EN_EVALUACION',
    asignadoA: 'gestor_campo'
  },
  {
    id: 102,
    poliza: 'ST-2024-0002',
    asegurado: 'Comercializadora El Cable',
    tipo: 'HURTO',
    descripcion: 'Hurto de mercancía en punto de venta del Centro de Manizales.',
    montoEstimado: 1800000,
    clasificacionRiesgo: 'MEDIO',
    estado: 'EN_EVALUACION',
    asignadoA: 'gestor_campo'
  },
  {
    id: 103,
    poliza: 'ST-2024-0003',
    asegurado: 'Finca La Esperanza',
    tipo: 'VENDAVAL',
    descripcion: 'Pérdida de cubierta de invernadero por vendaval.',
    montoEstimado: 4200000,
    clasificacionRiesgo: 'MEDIO',
    estado: 'PENDIENTE',
    asignadoA: null
  },
  {
    id: 104,
    poliza: 'ST-2024-0004',
    asegurado: 'Transportes Andes',
    tipo: 'COLISION',
    descripcion: 'Colisión de tractomula en variante Cafetera.',
    montoEstimado: 8700000,
    clasificacionRiesgo: 'ALTO',
    estado: 'EN_EVALUACION',
    asignadoA: 'supervisor_siniestros'
  },
  {
    id: 105,
    poliza: 'ST-2024-0005',
    asegurado: 'Laboratorios BioSalud',
    tipo: 'ROBO',
    descripcion: 'Robo de equipos de cómputo en sede administrativa.',
    montoEstimado: 3200000,
    clasificacionRiesgo: 'MEDIO',
    estado: 'CERRADO',
    asignadoA: 'gestor_campo'
  },
  {
    id: 106,
    poliza: 'ST-2024-0006',
    asegurado: 'Hotel Termales del Ruiz',
    tipo: 'INUNDACION',
    descripcion: 'Inundación en zona de calderas por rotura de tubería.',
    montoEstimado: 6400000,
    clasificacionRiesgo: 'ALTO',
    estado: 'EN_EVALUACION',
    asignadoA: 'gestor_campo'
  }
];

// ------------------------------- Utilidades -------------------------------
const DEMORA_BASE = 700;

function demoraAleatoria() {
  return DEMORA_BASE + Math.floor(Math.random() * 500);
}

function generarToken(username, rol) {
  const carga = {
    username: username,
    rol: rol,
    expiracion: Date.now() + 3600000
  };
  return Buffer.from(JSON.stringify(carga)).toString('base64') + '.firma-simulada';
}

function verificarAutenticacion(req, res, next) {
  const cabecera = req.headers.authorization;
  if (!cabecera || !cabecera.startsWith('Bearer ')) {
    return res.status(401).json({
      exito: false,
      mensaje: 'No se encontró un token de acceso válido.',
      datos: null,
      codigoHttp: 401
    });
  }
  next();
}

// ---------------------------- Endpoints: auth ----------------------------
// POST /auth/login  { username, password }
app.post('/auth/login', (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  if (!username || !password) {
    return res.status(400).json({
      exito: false,
      mensaje: 'El usuario y la contraseña son obligatorios.',
      datos: null,
      codigoHttp: 400
    });
  }

  const usuarioEncontrado = USUARIOS.find((u) => u.username === username);

  if (!usuarioEncontrado || password !== 'password123') {
    return res.status(401).json({
      exito: false,
      mensaje: 'Credenciales inválidas.',
      datos: null,
      codigoHttp: 401
    });
  }

  const token = generarToken(username, usuarioEncontrado.rol);

  setTimeout(() => {
    res.status(200).json({
      exito: true,
      mensaje: 'Autenticación exitosa.',
      datos: {
        access_token: token,
        token_type: 'Bearer',
        expires_in: 3600,
        usuario: {
          id: usuarioEncontrado.id,
          username: usuarioEncontrado.username,
          nombre: usuarioEncontrado.nombre,
          rol: usuarioEncontrado.rol
        }
      },
      codigoHttp: 200
    });
  }, demoraAleatoria());
});

// --------------------------- Endpoints: siniestros --------------------------
// GET /siniestros  (público para el taller)
// NOTA: en un ambiente real este endpoint exigiría autenticación. Para la
// demostración del taller (que evalúa directivas, trackBy, InjectionToken y
// jerarquía de inyectores), los GET de consulta quedan abiertos. El endpoint
// /auth/login queda como referencia de los usuarios y roles de prueba.
app.get('/siniestros', (req, res) => {
  setTimeout(() => {
    res.status(200).json({
      exito: true,
      mensaje: 'Siniestros obtenidos correctamente.',
      datos: SINIESTROS,
      codigoHttp: 200
    });
  }, demoraAleatoria());
});

// --------------------------- Endpoints: liquidación -------------------------
// GET /liquidacion/:idSiniestro  (público para el taller)
// Devuelve el valor de referencia de liquidación, equivalente al que produce
// el LiquidacionCalculadorService del frontend con la configuración base.
app.get('/liquidacion/:idSiniestro', (req, res) => {
  const idSiniestro = Number(req.params.idSiniestro);
  const siniestro = SINIESTROS.find((s) => s.id === idSiniestro);

  if (!siniestro) {
    return res.status(404).json({
      exito: false,
      mensaje: 'El siniestro indicado no existe.',
      datos: null,
      codigoHttp: 404
    });
  }

  const configBase = { tasaDeducible: 10, topeCobertura: 0.9, minimoLiquidable: 500000 };
  const montoLiquidable = Math.max(
    siniestro.montoEstimado * configBase.topeCobertura,
    configBase.minimoLiquidable
  );
  const deducible = montoLiquidable * (configBase.tasaDeducible / 100);
  const valorLiquidacion = montoLiquidable - deducible;

  setTimeout(() => {
    res.status(200).json({
      exito: true,
      mensaje: 'Liquidación de referencia calculada.',
      datos: {
        idSiniestro: siniestro.id,
        valorLiquidacion: Math.round(valorLiquidacion),
        deducible: Math.round(deducible),
        montoLiquidable: Math.round(montoLiquidable),
        configUsada: configBase,
        fechaCalculo: new Date().toISOString()
      },
      codigoHttp: 200
    });
  }, demoraAleatoria());
});

// ------------------------------- 404 genérico -------------------------------
app.use((req, res) => {
  res.status(404).json({
    exito: false,
    mensaje: 'El recurso solicitado no existe.',
    datos: null,
    codigoHttp: 404
  });
});

app.listen(PUERTO, () => {
  console.log(`API de SeguriTech escuchando en http://localhost:${PUERTO}`);
});