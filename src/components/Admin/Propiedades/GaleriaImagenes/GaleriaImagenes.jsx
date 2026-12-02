import React, { useState } from 'react'
import {
    Images,
    ImageOff,
    Info
} from 'lucide-react';

import ImagenPropiedadCard from '../ImagenPropiedadCard/ImagenPropiedadCard';
import ModalConfirmacion from '../../../ModalConfirmacion/ModalConfirmacion';

const GaleriaImagenes = ({
    imagenes = [],
    maxImagenes = 10,
    ocupado = false,
    imagenProcesando = null,
    onPortada,
    onEliminar
}) => {
    const [imagenSeleccionada, setImagenSeleccionada] = useState(null);
    const [imagenAEliminar, setImagenAEliminar] = useState(null);
    const [mensajeEliminacion, setMensajeEliminacion] = useState('');

    // Ordenar la portada primero
    const imagenesOrdenadas = [...imagenes].sort((a, b) => {

        const diferenciaPortada =
            Number(b.es_portada) - Number(a.es_portada);

        if (diferenciaPortada !== 0) {
            return diferenciaPortada;
        }

        return (
            Number(a.orden) - Number(b.orden) ||
            Number(a.id_imagen) - Number(b.id_imagen)
        );

    });

    // Solicitar cambio de portada
    const solicitarPortada = (imagen) => {

        if (ocupado || Number(imagen.es_portada) === 1) {
            return;
        }

        setImagenSeleccionada(imagen);
    };

    // Cancelar confirmación
    const cancelarPortada = () => {

        if (ocupado) return;

        setImagenSeleccionada(null);
    };

    // Confirmar cambio de portada
    const confirmarPortada = async () => {

        if (!imagenSeleccionada || ocupado) return;

        await onPortada(imagenSeleccionada.id_imagen);

        setImagenSeleccionada(null);
    };

    // Solicitar Eliminacion
    const solicitarEliminacion = (imagen) => {

        if (ocupado) return;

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

    // Cancelar Eliminacion
    const cancelarEliminacion = () => {

        if (ocupado) return;

        setImagenAEliminar(null);
        setMensajeEliminacion('');
    };

    // Confirmar eliminación
    const confirmarEliminacion = async () => {

        if (!imagenAEliminar || ocupado) return;

        await onEliminar(imagenAEliminar.id_imagen);

        setImagenAEliminar(null);
        setMensajeEliminacion('');
    };

    return (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">

            {/* Encabezado */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E11D2E]">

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

                    {imagenes.length} / {maxImagenes} imágenes

                </span>

            </div>

            {/* Galería vacía */}
            {imagenes.length === 0 ? (

                <div className="flex flex-col items-center rounded-xl border border-dashed border-gray-200 bg-gray-50 px-5 py-12 text-center">

                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">

                        <ImageOff size={30} />

                    </div>

                    <h3 className="font-semibold text-[#111827]">
                        Todavía no hay imágenes
                    </h3>

                    <p className="mt-2 max-w-sm text-sm text-gray-500">

                        Subí fotografías utilizando el formulario
                        de carga para comenzar a completar la galería.

                    </p>

                </div>

            ) : (

                <>

                    {/* Información sobre la portada */}
                    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">

                        <Info size={19} className="mt-0.5 shrink-0" />

                        <p>

                            La imagen seleccionada como portada será
                            la fotografía principal que se mostrará
                            en el catálogo público.

                        </p>

                    </div>

                    {/* Imágenes */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">

                        {imagenesOrdenadas.map(imagen => (

                            <ImagenPropiedadCard
                                key={imagen.id_imagen}
                                imagen={imagen}
                                ocupado={ocupado}
                                procesando={
                                    imagenProcesando === imagen.id_imagen
                                }
                                onPortada={solicitarPortada}
                                onEliminar={solicitarEliminacion}
                            />

                        ))}

                    </div>

                </>

            )}

            {/* Confirmación de portada */}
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

            {/* Confirmación de eliminación */}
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

        </section>
    )
}

export default GaleriaImagenes