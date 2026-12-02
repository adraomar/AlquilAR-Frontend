import React, { useEffect, useRef, useState } from 'react'
import {
    ImagePlus,
    CloudUpload,
    FolderOpen,
    Upload,
    X,
    AlertCircle,
    LoaderCircle,
    Info
} from 'lucide-react';
import ModalConfirmacion from '../../../ModalConfirmacion/ModalConfirmacion';

const formatearPeso = (bytes) => {

    if (bytes < 1024 * 1024) {
        return `${(bytes / 1024).toFixed(1)} KB`;
    }

    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

// Previsualización individual
const VistaPreviaImagen = ({
    archivo,
    onEliminar,
    disabled
}) => {

    const [url, setUrl] = useState('');

    useEffect(() => {

        const objectUrl = URL.createObjectURL(archivo);

        setUrl(objectUrl);

        return () => URL.revokeObjectURL(objectUrl);

    }, [archivo]);

    return (
        <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">

            <div className="relative aspect-video bg-gray-100">

                {url && (
                    <img
                        src={url}
                        alt={archivo.name}
                        className="h-full w-full object-cover"
                    />
                )}

                <button
                    type="button"
                    onClick={onEliminar}
                    disabled={disabled}
                    aria-label={`Quitar ${archivo.name}`}
                    className="absolute right-2 top-2 cursor-pointer rounded-full bg-black/60 p-2 text-white transition hover:bg-[#E11D2E] disabled:opacity-50"
                >
                    <X size={16} />
                </button>

            </div>

            <div className="p-3">

                <p
                    title={archivo.name}
                    className="truncate text-sm font-medium text-gray-800"
                >
                    {archivo.name}
                </p>

                <p className="mt-1 text-xs text-gray-500">
                    {formatearPeso(archivo.size)}
                </p>

            </div>

        </div>
    );
};

const CargaImagenes = ({
    disponibles,
    maxImagenes = 10,
    subiendo = false,
    ocupado = false,
    validarArchivos,
    onSubir
}) => {
    const inputRef = useRef(null);

    const [archivos, setArchivos] = useState([]);
    const [arrastrando, setArrastrando] = useState(false);
    const [error, setError] = useState('');

    const [confirmacionAbierta, setConfirmacionAbierta] =
        useState(false);

    const cantidadActual = maxImagenes - disponibles;

    const porcentaje =
        (cantidadActual / maxImagenes) * 100;

    const bloqueado = ocupado || subiendo;

    // Agregar archivos a la selección
    const agregarArchivos = (nuevosArchivos) => {

        if (bloqueado || disponibles === 0) return;

        setError('');

        const nuevos = Array.from(nuevosArchivos || []);

        if (nuevos.length === 0) return;

        const seleccion = [...archivos];

        for (const archivo of nuevos) {

            const duplicado = seleccion.some(
                existente =>
                    existente.name === archivo.name &&
                    existente.size === archivo.size &&
                    existente.lastModified === archivo.lastModified
            );

            if (!duplicado) {
                seleccion.push(archivo);
            }
        }

        const errorValidacion = validarArchivos(seleccion);

        if (errorValidacion) {

            setError(errorValidacion);

            return;
        }

        setArchivos(seleccion);
    };

    // Selección mediante input
    const manejarSeleccion = (e) => {

        agregarArchivos(e.target.files);

        e.target.value = '';
    };

    // Drag & Drop
    const manejarDragOver = (e) => {

        e.preventDefault();

        if (!bloqueado && disponibles > 0) {
            setArrastrando(true);
        }
    };

    const manejarDragLeave = (e) => {

        e.preventDefault();

        if (!e.currentTarget.contains(e.relatedTarget)) {
            setArrastrando(false);
        }
    };

    const manejarDrop = (e) => {

        e.preventDefault();

        setArrastrando(false);

        agregarArchivos(e.dataTransfer.files);
    };

    // Quitar una imagen seleccionada
    const quitarArchivo = (indice) => {

        if (bloqueado) return;

        setArchivos(prev =>
            prev.filter((_, i) => i !== indice)
        );

        setError('');
    };

    // Limpiar selección completa
    const limpiarSeleccion = () => {

        if (bloqueado) return;

        setArchivos([]);
        setError('');

        if (inputRef.current) {
            inputRef.current.value = '';
        }
    };

    // Solicitar confirmación
    const solicitarConfirmacion = () => {

        if (bloqueado) return;

        const errorValidacion = validarArchivos(archivos);

        if (errorValidacion) {

            setError(errorValidacion);

            return;
        }

        setError('');
        setConfirmacionAbierta(true);
    };

    // Enviar archivos al backend
    const confirmarCarga = async () => {

        if (bloqueado) return;

        const resultado = await onSubir(archivos);

        setConfirmacionAbierta(false);

        if (resultado) {

            setArchivos([]);
            setError('');

            if (inputRef.current) {
                inputRef.current.value = '';
            }
        }
    };

    return (
        <section className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">

            {/* Encabezado */}
            <div className="flex items-center gap-4">

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-red-50 text-[#E11D2E]">
                    <ImagePlus size={24} />
                </div>

                <div>

                    <h2 className="text-lg font-bold text-[#111827]">
                        Subir nuevas imágenes
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Agregá fotografías de la propiedad.
                    </p>

                </div>

            </div>

            {/* Capacidad de la galería */}
            <div className="space-y-2">

                <div className="flex items-center justify-between gap-3 text-sm">

                    <span className="font-medium text-gray-700">
                        Capacidad de la galería
                    </span>

                    <span className="text-gray-500">
                        {cantidadActual} de {maxImagenes} imágenes
                    </span>

                </div>

                <div
                    role="progressbar"
                    aria-label="Capacidad de la galería"
                    aria-valuenow={cantidadActual}
                    aria-valuemin={0}
                    aria-valuemax={maxImagenes}
                    className="h-2 overflow-hidden rounded-full bg-gray-200"
                >

                    <div
                        style={{ width: `${porcentaje}%` }}
                        className="h-full rounded-full bg-[#E11D2E] transition-all duration-300"
                    />

                </div>

                <p className="text-xs text-gray-500">
                    {disponibles} espacios disponibles
                </p>

            </div>

            {/* Input oculto */}
            <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                hidden
                disabled={bloqueado || disponibles === 0}
                onChange={manejarSeleccion}
            />

            {/* Área de carga */}
            {disponibles > 0 ? (

                <div
                    onDragOver={manejarDragOver}
                    onDragLeave={manejarDragLeave}
                    onDrop={manejarDrop}
                    className={`flex flex-col items-center rounded-2xl border-2 border-dashed px-5 py-10 text-center transition ${arrastrando
                        ? 'border-[#E11D2E] bg-red-50'
                        : 'border-gray-300 bg-gray-50 hover:border-red-300'
                        } ${bloqueado ? 'opacity-60' : ''}`}
                >

                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#E11D2E]">
                        <CloudUpload size={32} />
                    </div>

                    <h3 className="font-semibold text-[#111827]">

                        {arrastrando
                            ? 'Soltá las imágenes aquí'
                            : 'Arrastrá y soltá tus imágenes aquí'}

                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        O seleccioná archivos desde tu dispositivo
                    </p>

                    <button
                        type="button"
                        onClick={() => inputRef.current?.click()}
                        disabled={bloqueado}
                        className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FolderOpen size={18} />
                        Seleccionar imágenes
                    </button>

                    <p className="mt-4 text-xs text-gray-400">
                        JPG, PNG o WEBP · Máximo 5 MB por imagen
                    </p>

                </div>

            ) : (

                <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">

                    <Info size={20} className="shrink-0" />

                    Alcanzaste el máximo de imágenes permitidas.
                    Eliminá alguna fotografía para agregar otra.

                </div>

            )}

            {/* Errores de validación */}
            {error && (

                <div
                    role="alert"
                    className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                    <AlertCircle size={20} className="shrink-0" />

                    <span className="flex-1">{error}</span>

                    <button
                        type="button"
                        onClick={() => setError('')}
                        aria-label="Cerrar error"
                        className="cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {/* Previsualización */}
            {archivos.length > 0 && (

                <div className="space-y-4">

                    <div className="flex items-center justify-between gap-3">

                        <h3 className="font-semibold text-[#111827]">
                            Imágenes seleccionadas
                        </h3>

                        <span className="text-sm text-gray-500">
                            {archivos.length} archivos
                        </span>

                    </div>

                    <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">

                        {archivos.map((archivo, indice) => (

                            <VistaPreviaImagen
                                key={`${archivo.name}-${archivo.size}-${archivo.lastModified}`}
                                archivo={archivo}
                                disabled={bloqueado}
                                onEliminar={() => quitarArchivo(indice)}
                            />

                        ))}

                    </div>

                    {/* Acciones */}
                    <div className="flex flex-col justify-end gap-3 border-t border-gray-100 pt-5 sm:flex-row">

                        <button
                            type="button"
                            onClick={limpiarSeleccion}
                            disabled={bloqueado}
                            className="cursor-pointer rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 disabled:opacity-50"
                        >
                            Limpiar selección
                        </button>

                        <button
                            type="button"
                            onClick={solicitarConfirmacion}
                            disabled={
                                bloqueado ||
                                archivos.length > disponibles
                            }
                            className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >

                            {subiendo ? (

                                <>
                                    <LoaderCircle
                                        size={18}
                                        className="animate-spin"
                                    />
                                    Subiendo imágenes...
                                </>

                            ) : (

                                <>
                                    <Upload size={18} />

                                    Subir {archivos.length}{' '}
                                    {archivos.length === 1
                                        ? 'imagen'
                                        : 'imágenes'}
                                </>

                            )}

                        </button>

                    </div>

                </div>

            )}

            {/* Confirmación de carga */}
            <ModalConfirmacion
                abierto={confirmacionAbierta}
                titulo="¿Subir imágenes?"
                mensaje={`Se cargarán ${archivos.length} imágenes en la galería de esta propiedad. ¿Deseás continuar?`}
                textoConfirmar="Subir imágenes"
                textoCancelar="Cancelar"
                variante="imagen"
                procesando={subiendo}
                onConfirmar={confirmarCarga}
                onCancelar={() => setConfirmacionAbierta(false)}
            />

        </section>
    )
}

export default CargaImagenes