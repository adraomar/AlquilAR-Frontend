import React from 'react'
import { Link, useParams } from 'react-router-dom';

import {
    ArrowLeft,
    Building2,
    MapPin,
    Images,
    LoaderCircle,
    AlertCircle,
    CheckCircle2,
    RefreshCw,
    X,
    Info
} from 'lucide-react';

import useDocumentTitle from "../../../hooks/useDocumentTitle";
import useImagenesPropiedad from '../../../hooks/useImagenesPropiedad';

import CargaImagenes from '../../../components/Admin/Propiedades/CargaImagenes/CargaImagenes';
import GaleriaImagenes from '../../../components/Admin/Propiedades/GaleriaImagenes/GaleriaImagenes';

const ImagenesPropiedadContenido = ({ id }) => {

    useDocumentTitle('Administrar imágenes');

    const {
        propiedad,
        imagenes,
        cargando,
        subiendo,
        imagenProcesando,
        eliminandoMultiples,
        imagenesProcesando,
        ocupado,
        error,
        errorOperacion,
        mensaje,
        disponibles,
        maxImagenes,
        validarArchivos,
        cargarImagenes,
        establecerPortada,
        borrarImagen,
        borrarMultiplesImagenes,
        recargar,
        limpiarMensaje,
        limpiarError
    } = useImagenesPropiedad(id);

    return (
        <div className="space-y-6">

            {/* Navegación */}
            <Link
                to="/admin/propiedades"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#E11D2E]"
            >
                <ArrowLeft size={18} />
                Volver a propiedades
            </Link>

            {/* Encabezado */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div>

                    <h1 className="text-2xl font-bold text-[#111827] md:text-3xl">
                        Administrar imágenes
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Gestioná las fotografías y la portada de la propiedad.
                    </p>

                </div>

                <button
                    type="button"
                    onClick={recargar}
                    disabled={cargando || ocupado}
                    className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                >

                    <RefreshCw
                        size={17}
                        className={cargando ? 'animate-spin' : ''}
                    />

                    Actualizar

                </button>

            </div>

            {/* Mensaje de éxito */}
            {mensaje && (

                <div
                    role="status"
                    className="flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
                >

                    <CheckCircle2
                        size={21}
                        className="shrink-0"
                    />

                    <span className="flex-1">
                        {mensaje}
                    </span>

                    <button
                        type="button"
                        onClick={limpiarMensaje}
                        aria-label="Cerrar mensaje"
                        className="cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {/* Error de operación */}
            {errorOperacion && (

                <div
                    role="alert"
                    className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >

                    <AlertCircle
                        size={21}
                        className="shrink-0"
                    />

                    <span className="flex-1">
                        {errorOperacion}
                    </span>

                    <button
                        type="button"
                        onClick={limpiarError}
                        aria-label="Cerrar error"
                        className="cursor-pointer"
                    >
                        <X size={18} />
                    </button>

                </div>

            )}

            {/* Estado de carga */}
            {cargando ? (

                <div className="flex min-h-72 flex-col items-center justify-center gap-4 rounded-2xl border border-gray-200 bg-white shadow-sm">

                    <LoaderCircle
                        size={36}
                        className="animate-spin text-[#E11D2E]"
                    />

                    <p className="text-sm text-gray-500">
                        Cargando información de la propiedad...
                    </p>

                </div>

            ) : error ? (

                /* Error de carga inicial */
                <div className="flex flex-col items-center rounded-2xl border border-gray-200 bg-white px-6 py-12 text-center shadow-sm">

                    <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-50 text-[#E11D2E]">

                        <AlertCircle size={30} />

                    </div>

                    <h2 className="text-lg font-bold text-[#111827]">
                        No pudimos cargar la propiedad
                    </h2>

                    <p className="mt-2 max-w-md text-sm text-gray-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={recargar}
                        className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >

                        <RefreshCw size={17} />

                        Reintentar

                    </button>

                </div>

            ) : propiedad ? (

                <>

                    {/* Información de la propiedad */}
                    <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-6">

                        <div className="flex min-w-0 items-center gap-4">

                            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-[#E11D2E]">

                                <Building2 size={30} />

                            </div>

                            <div className="min-w-0">

                                <div className="flex flex-wrap items-center gap-2">

                                    <h2 className="text-lg font-bold text-[#111827]">
                                        {propiedad.titulo}
                                    </h2>

                                    <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-500">
                                        ID #{propiedad.id_propiedad}
                                    </span>

                                </div>

                                <div className="mt-2 flex items-center gap-1.5 text-sm text-gray-500">

                                    <MapPin
                                        size={15}
                                        className="shrink-0"
                                    />

                                    <span>
                                        {propiedad.direccion}, {propiedad.ciudad}, {propiedad.provincia}
                                    </span>

                                </div>

                                <div className="mt-3 flex flex-wrap items-center gap-2">

                                    <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium capitalize text-gray-600">
                                        {propiedad.tipo}
                                    </span>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${propiedad.estado === 'activa'
                                            ? 'bg-green-50 text-green-700'
                                            : 'bg-gray-100 text-gray-500'
                                            }`}
                                    >
                                        {propiedad.estado === 'activa'
                                            ? 'Activa'
                                            : 'Inactiva'}
                                    </span>

                                </div>

                            </div>

                        </div>

                        {propiedad.estado === 'activa' && (

                            <div className="flex items-center gap-3 rounded-xl bg-gray-50 px-4 py-3">

                                <Images
                                    size={23}
                                    className="text-[#E11D2E]"
                                />

                                <div>

                                    <p className="text-lg font-bold text-[#111827]">
                                        {imagenes.length}/{maxImagenes}
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Fotografías
                                    </p>

                                </div>

                            </div>

                        )}

                    </section>

                    {/* Validación de propiedad activa */}
                    {propiedad.estado !== 'activa' ? (

                        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-700">

                            <Info
                                size={21}
                                className="shrink-0"
                            />

                            <div>

                                <p className="font-semibold">
                                    Propiedad inactiva
                                </p>

                                <p className="mt-1">
                                    No se pueden administrar las imágenes
                                    de una propiedad que fue desactivada.
                                </p>

                            </div>

                        </div>

                    ) : (

                        <>

                            {/* Carga de imágenes */}
                            <CargaImagenes
                                disponibles={disponibles}
                                maxImagenes={maxImagenes}
                                subiendo={subiendo}
                                ocupado={ocupado}
                                validarArchivos={validarArchivos}
                                onSubir={cargarImagenes}
                            />

                            {/* Galería de imágenes */}
                            <GaleriaImagenes
                                imagenes={imagenes}
                                maxImagenes={maxImagenes}
                                ocupado={ocupado}
                                imagenProcesando={imagenProcesando}
                                imagenesProcesando={imagenesProcesando}
                                eliminandoMultiples={eliminandoMultiples}
                                onPortada={establecerPortada}
                                onEliminar={borrarImagen}
                                onEliminarMultiples={borrarMultiplesImagenes}
                            />


                        </>

                    )}

                </>

            ) : null}

        </div>
    );
};

const ImagenesPropiedad = () => {
    const { id } = useParams();

    return (
        <ImagenesPropiedadContenido
            key={id}
            id={id}
        />
    );
}

export default ImagenesPropiedad