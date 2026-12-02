
import React,{ useState } from 'react';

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
    seleccionada = false,
    modoSeleccion = false,
    onSeleccionar,
    onPortada,
    onEliminar
}) => {

    const [errorImagen, setErrorImagen] =
        useState(false);

    const esPortada =
        Number(imagen.es_portada) === 1;

    const urlImagen =
        `${SERVER_URL}${imagen.ruta_archivo}`;

    return (

        <article
            className={`group overflow-hidden rounded-xl border bg-white shadow-sm transition ${
                seleccionada
                    ? 'border-[#E11D2E] ring-2 ring-[#E11D2E]/20'
                    : esPortada
                        ? 'border-amber-400'
                        : 'border-gray-200 hover:shadow-md'
            }`}
        >

            {/* Imagen */}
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

                    <div className="flex h-full w-full items-center justify-center text-gray-400">

                        <ImageOff size={40} />

                    </div>

                )}

                {/* Checkbox de selección */}
                <label
                    className={`absolute left-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg border shadow-sm transition ${
                        seleccionadoEstilo(seleccionada)
                    } ${
                        ocupado
                            ? 'cursor-not-allowed opacity-60'
                            : 'cursor-pointer'
                    }`}
                >

                    <input
                        type="checkbox"
                        checked={seleccionada}
                        disabled={ocupado}
                        onChange={() =>
                            onSeleccionar(imagen.id_imagen)
                        }
                        aria-label={`Seleccionar ${imagen.nombre_original || 'imagen'}`}
                        className="h-4 w-4 cursor-pointer accent-[#E11D2E] disabled:cursor-not-allowed"
                    />

                </label>

                {/* Indicador de portada */}
                {esPortada && (

                    <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1.5 text-xs font-semibold text-amber-700 shadow-sm">

                        <Star
                            size={14}
                            fill="currentColor"
                        />

                        Portada

                    </div>

                )}

                {/* Indicador de procesamiento */}
                {procesando && (

                    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-2 bg-black/50 text-white">

                        <LoaderCircle
                            size={30}
                            className="animate-spin"
                        />

                        <span className="text-xs font-medium">
                            Procesando...
                        </span>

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
                        {imagen.nombre_original || 'Imagen de propiedad'}
                    </p>

                    <p className="mt-1 text-xs text-gray-500">
                        {esPortada
                            ? 'Imagen principal'
                            : 'Imagen de galería'}
                    </p>

                </div>

                {/* Acciones individuales */}
                <div className="flex items-center gap-2">

                    <button
                        type="button"
                        disabled={
                            ocupado ||
                            esPortada ||
                            modoSeleccion
                        }
                        onClick={() => onPortada(imagen)}
                        className={`flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${
                            esPortada
                                ? 'bg-amber-50 text-amber-600'
                                : 'bg-gray-100 text-gray-600 hover:bg-amber-50 hover:text-amber-600'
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
                        disabled={ocupado || modoSeleccion}
                        onClick={() => onEliminar(imagen)}
                        title="Eliminar imagen"
                        aria-label="Eliminar imagen"
                        className="flex cursor-pointer items-center justify-center rounded-lg bg-red-50 p-2.5 text-[#E11D2E] transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        <Trash2 size={17} />

                    </button>

                </div>

            </div>

        </article>

    );
};

const seleccionadoEstilo = (seleccionada) => {

    return seleccionada
        ? 'border-[#E11D2E] bg-red-50'
        : 'border-gray-200 bg-white';

};

export default ImagenPropiedadCard;
