const { MongoClient } = require('mongodb');

const uri = 'mongodb://127.0.0.1:27017';

const registrarTransaccion = async (cuenta, monto, tipo, sucursal) => {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('banco_nexus');
    const transacciones = db.collection('transacciones');
    const cuentas = db.collection('cuentas');

    const cuentaDoc = await cuentas.findOne({ cuenta });
    if (!cuentaDoc) { console.log(`❌ ${sucursal}: Cuenta ${cuenta} no encontrada`); return; }
    if (tipo === 'retiro' && cuentaDoc.saldo < monto) { console.log(`❌ ${sucursal}: Saldo insuficiente`); return; }

    await transacciones.insertOne({
      cuenta, monto, tipo, sucursal,
      fecha: new Date().toISOString()
    });

    const operador = tipo === 'deposito' ? 1 : -1;
    await cuentas.updateOne({ cuenta }, { $inc: { saldo: operador * monto } });

    console.log(`✅ Transacción realizada en ${sucursal}: ${tipo} de $${monto} en cuenta ${cuenta}`);
  } finally {
    await client.close();
  }
};

// Simular 5 sucursales operando al mismo tiempo
async function simularSucursales() {
  console.log('🏦 Iniciando simulación de sucursales...\n');

  await Promise.all([
    registrarTransaccion('001', 1500, 'deposito',  'CDMX'),
    registrarTransaccion('002', 800,  'retiro',    'GDL'),
    registrarTransaccion('003', 2000, 'deposito',  'MTY'),
    registrarTransaccion('004', 500,  'retiro',    'PUE'),
    registrarTransaccion('005', 1000, 'deposito',  'TIJ'),
  ]);

  console.log('\n✅ Simulación completada.');
}

simularSucursales();