
import { useEffect, useState } from 'react';

import {
    Images,
    ImageOff,
    Info,
    Trash2,
    X
} from 'lucide-react';

import ImagenPropiedadCard from '../ImagenPropiedadCard/ImagenPropiedadCard';
import ModalConfirmacion from '../../../ModalConfirmacion/ModalConfirmacion';

const GaleriaImagenes = ({
    imagenes = [],
    maxImagenes = 10,
    ocupado = false,
    imagenProcesando = null,
    imagenesProcesando = [],
    eliminandoMultiples = false,
    onPortada,
    onEliminar,
    onEliminarMultiples
}) => {

    // Confirmación de portada
    const [imagenSeleccionada, setImagenSeleccionada] =
        useState(null);

    // Confirmación de eliminación individual
    const [imagenAEliminar, setImagenAEliminar] =
        useState(null);

    const [mensajeEliminacion, setMensajeEliminacion] =
        useState('');

    // Selección múltiple
    const [idsSeleccionados, setIdsSeleccionados] =
        useState([]);

    // Confirmación de eliminación múltiple
    const [confirmacionMultiple, setConfirmacionMultiple] =
        useState(null);

    // Ordenar imágenes: portada primero
    const imagenesOrdenadas = [...imagenes].sort(
        (a, b) => {

            const diferenciaPortada =
                Number(b.es_portada) -
                Number(a.es_portada);

            if (diferenciaPortada !== 0) {
                return diferenciaPortada;
            }

            return (
                Number(a.orden) - Number(b.orden) ||
                Number(a.id_imagen) - Number(b.id_imagen)
            );
        }
    );

    // Selecciones que todavía existen en la galería
    const idsValidos = idsSeleccionados.filter(
        id => imagenes.some(
            imagen => Number(imagen.id_imagen) === id
        )
    );

    const cantidadSeleccionada = idsValidos.length;

    const modoSeleccion = cantidadSeleccionada > 0;

    const todasSeleccionadas =
        imagenes.length > 0 &&
        cantidadSeleccionada === imagenes.length;

    const modalAbierto = Boolean(
        imagenSeleccionada ||
        imagenAEliminar ||
        confirmacionMultiple
    );

    const bloqueado = ocupado || modalAbierto;

    // Limpiar selecciones que ya no existen
    useEffect(() => {

        setIdsSeleccionados(prev => {

            const nuevosIds = prev.filter(
                id => imagenes.some(
                    imagen => Number(imagen.id_imagen) === id
                )
            );

            return nuevosIds.length === prev.length
                ? prev
                : nuevosIds;
        });

    }, [imagenes]);

    // ==============================
    // SELECCIÓN MÚLTIPLE
    // ==============================

    const seleccionarImagen = (idImagen) => {

        if (bloqueado) return;

        const id = Number(idImagen);

        setIdsSeleccionados(prev =>

            prev.includes(id)
                ? prev.filter(item => item !== id)
                : [...prev, id]

        );
    };

    const seleccionarTodas = () => {

        if (bloqueado) return;

        if (todasSeleccionadas) {

            setIdsSeleccionados([]);

        } else {

            setIdsSeleccionados(
                imagenes.map(
                    imagen => Number(imagen.id_imagen)
                )
            );
        }
    };

    const limpiarSeleccion = () => {

        if (bloqueado) return;

        setIdsSeleccionados([]);
    };

    // ==============================
    // CAMBIO DE PORTADA
    // ==============================

    const solicitarPortada = (imagen) => {

        if (
            bloqueado ||
            modoSeleccion ||
            Number(imagen.es_portada) === 1
        ) return;

        setImagenSeleccionada(imagen);
    };

    const cancelarPortada = () => {

        if (ocupado) return;

        setImagenSeleccionada(null);
    };

    const confirmarPortada = async () => {

        if (!imagenSeleccionada || ocupado) return;

        await onPortada(imagenSeleccionada.id_imagen);

        setImagenSeleccionada(null);
    };

    // ==============================
    // ELIMINACIÓN INDIVIDUAL
    // ==============================

    const solicitarEliminacion = (imagen) => {

        if (bloqueado || modoSeleccion) return;

        const nombre =
            imagen.nombre_original || 'seleccionada';

        let mensaje =
            `Estás por eliminar permanentemente la imagen "${nombre}". Esta acción no se puede deshacer.`;

        if (imagenes.length === 1) {

            mensaje +=
                ' La propiedad quedará sin fotografías.';

        } else if (Number(imagen.es_portada) === 1) {

            mensaje +=
                ' Como es la portada actual, se asignará automáticamente otra imagen como portada.';

        }

        setMensajeEliminacion(mensaje);

        setImagenAEliminar(imagen);
    };

    const cancelarEliminacion = () => {

        if (ocupado) return;

        setImagenAEliminar(null);

        setMensajeEliminacion('');
    };

    const confirmarEliminacion = async () => {

        if (!imagenAEliminar || ocupado) return;

        await onEliminar(imagenAEliminar.id_imagen);

        setImagenAEliminar(null);

        setMensajeEliminacion('');
    };

    // ==============================
    // ELIMINACIÓN MÚLTIPLE
    // ==============================

    const solicitarEliminacionMultiple = () => {

        if (
            bloqueado ||
            cantidadSeleccionada === 0 ||
            !onEliminarMultiples
        ) return;

        const ids = [...idsValidos];

        const cantidad = ids.length;

        const incluyePortada = imagenes.some(
            imagen =>
                Number(imagen.es_portada) === 1 &&
                ids.includes(Number(imagen.id_imagen))
        );

        const eliminaTodas =
            cantidad === imagenes.length;

        const titulo = cantidad === 1
            ? '¿Eliminar 1 imagen?'
            : `¿Eliminar ${cantidad} imágenes?`;

        let mensaje = cantidad === 1
            ? 'Estás por eliminar permanentemente la imagen seleccionada.'
            : `Estás por eliminar permanentemente las ${cantidad} imágenes seleccionadas.`;

        mensaje +=
            ' Esta acción no se puede deshacer.';

        if (eliminaTodas) {

            mensaje +=
                ' La propiedad quedará sin fotografías.';

        } else if (incluyePortada) {

            mensaje +=
                ' La selección incluye la portada actual. Se asignará automáticamente otra imagen como portada.';

        }

        // Guardar una copia fija de la confirmación
        setConfirmacionMultiple({
            ids,
            titulo,
            mensaje
        });
    };

    const cancelarEliminacionMultiple = () => {

        if (ocupado) return;

        setConfirmacionMultiple(null);
    };

    const confirmarEliminacionMultiple = async () => {

        if (!confirmacionMultiple || ocupado) return;

        const eliminado = await onEliminarMultiples(
            confirmacionMultiple.ids
        );

        if (eliminado) {

            setIdsSeleccionados([]);

        }

        setConfirmacionMultiple(null);
    };

    // ==============================
    // INTERFAZ
    // ==============================

    return (

        <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">

            {/* Encabezado */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-[#E11D2E]">

                        <Images size={24} />

                    </div>

                    <div>

                        <h2 className="text-lg font-bold text-[#111827]">
                            Galería de imágenes
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            Administrá las fotografías de la propiedad.
                        </p>

                    </div>

                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-600">

                    {imagenes.length}/{maxImagenes} imágenes

                </span>

            </div>

            {imagenes.length === 0 ? (

                /* Galería vacía */
                <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 py-12 text-center">

                    <ImageOff
                        size={44}
                        className="mb-4 text-gray-400"
                    />

                    <h3 className="font-semibold text-[#111827]">
                        Todavía no hay imágenes
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        Subí fotografías para comenzar a completar la galería.
                    </p>

                </div>

            ) : (

                <>

                    {/* Información sobre la portada */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">

                        <Info
                            size={19}
                            className="shrink-0"
                        />

                        <p>
                            La imagen de portada será la fotografía principal que se mostrará en el catálogo público.
                        </p>

                    </div>

                    {/* Barra de selección múltiple */}
                    <div className={`flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4 transition ${
                        modoSeleccion
                            ? 'border-red-200 bg-red-50/50'
                            : 'border-gray-200 bg-gray-50'
                    }`}>

                        <div className="flex flex-wrap items-center gap-4">

                            <label className="flex cursor-pointer items-center gap-2">

                                <input
                                    type="checkbox"
                                    checked={todasSeleccionadas}
                                    ref={elemento => {

                                        if (elemento) {

                                            elemento.indeterminate =
                                                modoSeleccion &&
                                                !todasSeleccionadas;

                                        }
                                    }}
                                    disabled={bloqueado}
                                    onChange={seleccionarTodas}
                                    className="h-4 w-4 cursor-pointer accent-[#E11D2E] disabled:cursor-not-allowed"
                                />

                                <span className="text-sm font-medium text-gray-700">
                                    Seleccionar todas
                                </span>

                            </label>

                            <span className="text-sm font-medium text-gray-500">

                                {cantidadSeleccionada === 1
                                    ? '1 imagen seleccionada'
                                    : `${cantidadSeleccionada} imágenes seleccionadas`}

                            </span>

                        </div>

                        <div className="flex flex-wrap items-center gap-2">

                            {modoSeleccion && (

                                <button
                                    type="button"
                                    disabled={bloqueado}
                                    onClick={limpiarSeleccion}
                                    className="flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-medium text-gray-600 transition hover:bg-gray-200 disabled:cursor-not-allowed disabled:opacity-50"
                                >

                                    <X size={15} />

                                    Limpiar selección

                                </button>

                            )}

                            <button
                                type="button"
                                disabled={
                                    bloqueado ||
                                    !modoSeleccion ||
                                    !onEliminarMultiples
                                }
                                onClick={solicitarEliminacionMultiple}
                                className="flex cursor-pointer items-center gap-2 rounded-lg bg-[#E11D2E] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >

                                <Trash2 size={16} />

                                Eliminar seleccionadas
                                ({cantidadSeleccionada})

                            </button>

                        </div>

                    </div>

                    {/* Imágenes */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

                        {imagenesOrdenadas.map(imagen => (

                            <ImagenPropiedadCard
                                key={imagen.id_imagen}
                                imagen={imagen}
                                ocupado={bloqueado}
                                procesando={
                                    imagenProcesando === imagen.id_imagen ||
                                    imagenesProcesando.includes(
                                        Number(imagen.id_imagen)
                                    )
                                }
                                seleccionada={
                                    idsValidos.includes(
                                        Number(imagen.id_imagen)
                                    )
                                }
                                modoSeleccion={modoSeleccion}
                                onSeleccionar={seleccionarImagen}
                                onPortada={solicitarPortada}
                                onEliminar={solicitarEliminacion}
                            />

                        ))}

                    </div>

                </>

            )}

            {/* Modal de cambio de portada */}
            <ModalConfirmacion
                abierto={Boolean(imagenSeleccionada)}
                titulo="¿Cambiar imagen de portada?"
                mensaje={`La imagen "${imagenSeleccionada?.nombre_original || 'seleccionada'}" será la fotografía principal que se mostrará en el catálogo público. ¿Deseás continuar?`}
                textoConfirmar="Confirmar portada"
                textoCancelar="Cancelar"
                variante="portada"
                procesando={ocupado}
                onConfirmar={confirmarPortada}
                onCancelar={cancelarPortada}
            />

            {/* Modal de eliminación individual */}
            <ModalConfirmacion
                abierto={Boolean(imagenAEliminar)}
                titulo="¿Eliminar imagen?"
                mensaje={mensajeEliminacion}
                textoConfirmar="Eliminar imagen"
                textoCancelar="Cancelar"
                variante="eliminar"
                procesando={ocupado}
                onConfirmar={confirmarEliminacion}
                onCancelar={cancelarEliminacion}
            />

            {/* Modal de eliminación múltiple */}
            <ModalConfirmacion
                abierto={Boolean(confirmacionMultiple)}
                titulo={confirmacionMultiple?.titulo || ''}
                mensaje={confirmacionMultiple?.mensaje || ''}
                textoConfirmar="Eliminar seleccionadas"
                textoCancelar="Cancelar"
                variante="eliminar"
                procesando={eliminandoMultiples}
                onConfirmar={confirmarEliminacionMultiple}
                onCancelar={cancelarEliminacionMultiple}
            />

        </section>

    );
};

export default GaleriaImagenes;
