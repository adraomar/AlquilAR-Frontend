import React, { useState } from 'react'
import {
    Star,
    Trash2,
    ImageOff,
    LoaderCircle
} from 'lucide-react';

const SERVER_URL = import.meta.env.VITE_SERVER_URL;

const ImagenPropiedadCard = ({
    imagen,
    ocupado = false,
    procesando = false,
    onPortada,
    onEliminar
}) => {
    const [errorImagen, setErrorImagen] = useState(false);
    const esPortada = Number(imagen.es_portada) === 1;
    const urlImagen = `${SERVER_URL}${imagen.ruta_archivo}`;

    return (
        <article
            className={`group overflow-hidden rounded-xl border bg-white shadow-sm transition hover:shadow-md ${esPortada
                    ? 'border-amber-400'
                    : 'border-gray-200'
                }`}
        >

            {/* Fotografía */}
            <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">

                {!errorImagen ? (

                    <img
                        src={urlImagen}
                        alt={imagen.nombre_original || 'Imagen de propiedad'}
                        loading="lazy"
                        onError={() => setErrorImagen(true)}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />

                ) : (

                    <div className="flex h-full flex-col items-center justify-center gap-2 text-gray-400">

                        <ImageOff size={32} />

                        <span className="text-xs">
                            Imagen no disponible
                        </span>

                    </div>

                )}

                {/* Indicador de portada */}
                {esPortada && (

                    <div className="absolute left-3 top-3 flex items-center gap-1.5 rounded-full bg-amber-500 px-3 py-1.5 text-xs font-semibold text-white shadow-sm">

                        <Star
                            size={14}
                            fill="currentColor"
                        />

                        Portada

                    </div>

                )}

                {/* Estado de procesamiento */}
                {procesando && (

                    <div className="absolute inset-0 flex items-center justify-center bg-black/50">

                        <LoaderCircle
                            size={32}
                            className="animate-spin text-white"
                        />

                    </div>

                )}

            </div>

            {/* Información */}
            <div className="space-y-3 p-4">

                <div>

                    <p
                        title={imagen.nombre_original}
                        className="truncate text-sm font-semibold text-[#111827]"
                    >
                        {imagen.nombre_original || 'Fotografía'}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">

                        {esPortada
                            ? 'Imagen principal de la propiedad'
                            : 'Imagen de galería'}

                    </p>

                </div>

                {/* Acciones */}
                <div className="flex items-center gap-2 border-t border-gray-100 pt-3">

                    <button
                        type="button"
                        disabled={ocupado || esPortada}
                        onClick={() => onPortada(imagen)}
                        title={
                            esPortada
                                ? 'Imagen de portada actual'
                                : 'Establecer como portada'
                        }
                        className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition ${esPortada
                                ? 'cursor-default bg-amber-50 text-amber-600'
                                : 'cursor-pointer bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-600 disabled:cursor-not-allowed disabled:opacity-50'
                            }`}
                    >

                        <Star
                            size={16}
                            fill={esPortada ? 'currentColor' : 'none'}
                        />

                        {esPortada
                            ? 'Portada'
                            : 'Hacer portada'}

                    </button>

                    <button
                        type="button"
                        onClick={() => onEliminar(imagen)}
                        disabled={ocupado}
                        title="Eliminar imagen"
                        aria-label={`Eliminar ${imagen.nombre_original || 'imagen'}`}
                        className="cursor-pointer rounded-lg bg-red-50 p-2.5 text-[#E11D2E] transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        <Trash2 size={17} />
                    </button>
                </div>
            </div>
        </article>
    )
}

export default ImagenPropiedadCard