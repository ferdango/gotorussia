import { useState } from 'react';
import { hayPagos } from '../base.js';
import { crearLink } from '../cobro.js';
import { Campo } from '../piezas.jsx';

/** Página del equipo. La clave no se guarda y la comprueba el servicio de cobro. */
export function CrearLink() {
  const [link, poner] = useState(''), [error, ponerError] = useState(''), [copiado, copiar] = useState(false);
  const enviar = async e => {
    e.preventDefault(); ponerError(''); poner(''); copiar(false);
    const { clave, ...d } = Object.fromEntries(new FormData(e.currentTarget));
    try { poner((await crearLink({ ...d, monto: +d.monto, dias: +d.dias }, clave)).link); }
    catch (x) { ponerError({ clave: 'La clave no es correcta.', datos: `Revisa este dato: ${x.detalle}.`, red: 'No hay conexión con el servicio de cobro.' }[x.message] || 'No se pudo crear el link.'); }
  };
  return <div className="banda angosta"><h1>Crear link de pago</h1>
    {!hayPagos && <p className="nota">El servicio de cobro todavía no está conectado, así que aún no se pueden crear links.</p>}
    <form onSubmit={enviar}><fieldset disabled={!hayPagos}>
      <div className="par"><Campo texto="Código de viaje"><input name="codigo" required pattern="[A-Za-z0-9\-]{4,20}" placeholder="GTR-XXXXXX" /></Campo><Campo texto="Monto en dólares"><input name="monto" type="number" min="3" max="99999" step="0.01" required /></Campo></div>
      <Campo texto="Qué se paga"><input name="concepto" required minLength="5" maxLength="70" placeholder="Saldo de Moscú y San Petersburgo" /></Campo>
      <div className="par"><Campo texto="Nombre del cliente"><input name="nombre" required minLength="3" maxLength="100" /></Campo><Campo texto="Correo del cliente"><input name="correo" type="email" required maxLength="50" /></Campo></div>
      <div className="par"><Campo texto="Días de vigencia"><input name="dias" type="number" min="1" max="30" defaultValue="3" required /></Campo><Campo texto="Clave del equipo"><input name="clave" type="password" required autoComplete="off" /></Campo></div>
      <p className="error" role="alert">{error}</p><button className="boton">Crear link</button></fieldset></form>
    {link && <div className="boleto"><Campo texto="Link para el cliente"><input readOnly value={link} onFocus={e => e.target.select()} /></Campo><p style={{ marginTop: 12 }}>Cada link se puede pagar una sola vez.</p><button className="boton" onClick={() => navigator.clipboard.writeText(link).then(() => copiar(true))}>{copiado ? 'Copiado' : 'Copiar'}</button></div>}
  </div>;
}
