import { useIdioma } from '../idioma.jsx';

// Formulario desactivado hasta tener dónde recibir los reclamos.
export function Reclamaciones() {
  const { L } = useIdioma();
  return <>
<div className="banda angosta">
  <h1>{L("Libro de reclamaciones", "Книга жалоб")}</h1>
  <p className="nota">Este formulario todavía no está activo: esta versión de prueba no puede recibir reclamos.</p>
  <p>Un <strong>reclamo</strong> es por el servicio contratado. Una <strong>queja</strong> es por la atención recibida.</p>
  <form id="reclamo">
    <fieldset className="opciones" disabled><legend>Tipo</legend>
      <label><input disabled type="radio" name="clase" value="reclamo" defaultChecked /><span>Reclamo</span></label>
      <label><input disabled type="radio" name="clase" value="queja" /><span>Queja</span></label></fieldset>
    <label className="campo"><span>Nombre y apellido</span><input disabled id="l-nombre" name="nombre" required minLength="3" maxLength="100" autoComplete="name" /></label>
    <div className="par"><label className="campo"><span>Correo</span><input disabled id="l-correo" name="correo" type="email" required autoComplete="email" /></label>
    <label className="campo"><span>Teléfono</span><input disabled id="l-telefono" name="telefono" type="tel" required minLength="6" maxLength="30" autoComplete="tel" /></label></div>
    <label className="campo"><span>Domicilio</span><input disabled id="l-domicilio" name="domicilio" required minLength="5" maxLength="200" autoComplete="street-address" /></label>
    <label className="campo"><span>Código de viaje (opcional)</span><input disabled id="l-reserva" name="reserva" maxLength="20" /></label>
    <label className="campo"><span>Qué pasó</span><textarea disabled id="l-detalle" name="detalle" rows={5} required minLength="10" maxLength="3000"></textarea></label>
    <label className="campo"><span>Qué pides</span><textarea disabled id="l-pedido" name="pedido" rows={3} required minLength="5" maxLength="1000"></textarea></label>
    <button disabled className="boton">Registrar</button>
  </form>
</div>
  </>;
}
