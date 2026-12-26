// Mensaje breve al pie, con una acción opcional: { texto, accion, alPulsar | href }.
import { useEffect, useState } from 'react';
import { useIdioma } from './idioma.jsx';

export const avisar = a => dispatchEvent(new CustomEvent('aviso', { detail: a }));
export function Aviso() {
  const { L } = useIdioma(), [a, poner] = useState(null);
  useEffect(() => { const f = e => poner({ ...e.detail }); addEventListener('aviso', f); return () => removeEventListener('aviso', f); }, []);
  useEffect(() => { if (!a) return; const t = setTimeout(() => poner(null), 9000); return () => clearTimeout(t); }, [a]);
  return <div className="flotante" role="status">{a && <div><span>{a.texto}</span>{a.href ? <a href={a.href}>{a.accion}</a> : a.accion && <button onClick={() => { a.alPulsar(); poner(null); }}>{a.accion}</button>}<button className="cerrar" aria-label={L('Cerrar', 'Закрыть')} onClick={() => poner(null)}>×</button></div>}</div>;
}
