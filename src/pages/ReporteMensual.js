import { useState } from 'react';
import api from '../services/api';

const campos = [
    ['difBusto', 'Busto'], ['difCintura', 'Cintura'],
    ['difAbdomen', 'Abdomen'], ['difCadera', 'Cadera'],
    ['difMuslo', 'Muslo'], ['difBrazo', 'Brazo']
];
const formatear = (n, unidad) => `${Number(n) > 0 ? '+' : ''}${Number(n).toFixed(1)} ${unidad}`;
const formatoFecha = (fecha) => fecha ? fecha.split('-').reverse().join('/') : '—';

function TablaRanking({ titulo, filas, campo, unidad, medidas = false }) {
    return (
        <section className="bg-gray-800 rounded-2xl p-5 md:p-6 mb-6">
            <h3 className="text-xl font-bold mb-2">{titulo}</h3>
            <p className="text-gray-400 text-sm mb-5">
                Comparación entre la última y la penúltima medición de cada socia.
            </p>
            {filas.length === 0 ? (
                <p className="text-gray-300 bg-gray-700 rounded-lg p-4">
                    No hay socias con reducción registrada y dos mediciones válidas comparables.
                </p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead><tr className="text-gray-300 border-b border-gray-600">
                            <th className="text-left py-3 pr-3">Lugar</th>
                            <th className="text-left py-3 pr-3">Socia</th>
                            <th className="text-left py-3 pr-3">Comparación</th>
                            <th className="text-right py-3">Reducción</th>
                        </tr></thead>
                        <tbody>
                        {filas.map((s, i) => (
                            <tr key={s.usuarioId} className="border-b border-gray-700 align-top">
                                <td className="py-4 pr-3 font-bold text-lg">{['🥇','🥈','🥉','4.º','5.º'][i]}</td>
                                <td className="py-4 pr-3">
                                    <strong className="text-white">{s.nombre}</strong>
                                    <div className="text-gray-400 text-xs">Socia #{s.usuarioId}</div>
                                </td>
                                <td className="py-4 pr-3 text-gray-300">
                                    {formatoFecha(s.fechaAnterior)} → {formatoFecha(s.fechaUltima)}
                                    {!medidas && (
                                        <div className="text-xs text-gray-400 mt-1">
                                            {s.pesoAnterior} kg → {s.pesoUltimo} kg
                                        </div>
                                    )}
                                    {medidas && <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 mt-2">
                                        {campos.map(([clave, etiqueta]) => (
                                            <span key={clave} className="text-xs">
                          {etiqueta}: <span className={s[clave] < 0 ? 'text-green-400' : s[clave] > 0 ? 'text-red-400' : 'text-gray-300'}>
                            {formatear(s[clave], 'cm')}
                          </span>
                        </span>
                                        ))}
                                    </div>}
                                </td>
                                <td className="py-4 text-right text-green-400 font-bold text-lg whitespace-nowrap">
                                    {formatear(s[campo], unidad)}
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}

export default function ReporteMensual() {
    const [datos, setDatos] = useState({ topPeso: [], topMedidas: [] });
    const [loading, setLoading] = useState(false);
    const [generado, setGenerado] = useState(false);
    const [error, setError] = useState('');

    const generar = async () => {
        setLoading(true);
        setError('');
        try {
            const { data } = await api.get('/datos-cuerpo/reporte/top5');
            setDatos({
                topPeso: Array.isArray(data.topPeso) ? data.topPeso : [],
                topMedidas: Array.isArray(data.topMedidas) ? data.topMedidas : []
            });
            setGenerado(true);
        } catch (e) {
            setError('No se pudieron generar los reportes. Confirma que el backend actualizado esté iniciado.');
            setGenerado(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold mb-2">Top 5 de progreso corporal</h2>
            <p className="text-gray-400 mb-6">
                Dos rankings independientes: kilos perdidos y centímetros reducidos en el cuerpo.
            </p>
            <div className="bg-gray-800 rounded-2xl p-5 md:p-7 mb-6">
                <p className="text-gray-300 mb-4">
                    Se comparan los dos registros más recientes de cada socia, sin límite de 30 días.
                    El ranking de medidas utiliza busto, cintura, abdomen, cadera, muslo y brazo.
                </p>
                <button onClick={generar} disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-7 py-3 rounded-xl disabled:opacity-50">
                    {loading ? 'Generando...' : '📊 Generar los dos Top 5'}
                </button>
            </div>
            {error && <p role="alert" className="bg-red-900 text-red-200 rounded-xl p-4 mb-5">{error}</p>}
            {generado && <>
                <TablaRanking titulo="🏆 Top 5 — Mayor pérdida de peso" filas={datos.topPeso}
                              campo="difPeso" unidad="kg" />
                <TablaRanking titulo="📏 Top 5 — Mayor reducción total de medidas" filas={datos.topMedidas}
                              campo="difTotalCm" unidad="cm" medidas />
                <p className="text-gray-400 text-sm mb-6">
                    Solo aparecen reducciones netas (valores negativos). Para el Top 5 de medidas se requieren las seis
                    medidas registradas en ambos controles; cada aumento también cuenta en el total.
                </p>
            </>}
        </div>
    );
}