// Culqi de mentira para probar en la computadora. local.mjs es el único que lo usa: nunca se publica.
export function crearSimulado() {
  const pagos = [];
  return { pagos, buscar: async correo => pagos.filter(p => p.correo === correo),
    async cobrar(c) {
      if (c.token === 'sim_rechazar') return { estado: 'rechazado' };
      if (c.token === 'sim_banco' && !c.autenticacion) return { estado: 'autenticar' };
      const p = { id: 'chr_simulado_' + (pagos.length + 1), correo: c.correo, clave: c.clave, centavos: c.centavos }; pagos.push(p); return { estado: 'pagado', id: p.id };
    } };
}
