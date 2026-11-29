import React, { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    LoaderCircle,
    AlertCircle,
    RefreshCw
} from 'lucide-react';

import useAuth from '../../../hooks/useAuth';
import useDocumentTitle from '../../../hooks/useDocumentTitle';

import FormularioPropiedad from '../../../components/Admin/Propiedades/FormularioPropiedad/FormularioPropiedad';

import { obtenerPropiedad, actualizarPropiedad } from '../../../services/propiedades.api';

const EditarPropiedad = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { token, logout } = useAuth();

    const [propiedad, setPropiedad] = useState(null);
    const [cargando, setCargando] = useState(null);
    const [error, setError] = useState('');
    const [actualizacion, setActualizacion] = useState(0);

    useDocumentTitle('Editar propiedad');

    // Obtener los datos de la propiedad
    useEffect(() => {

        const controller = new AbortController();

        const cargarPropiedad = async () => {
            try {
                setCargando(true);
                setError('');
                setPropiedad(null);

                const datos = await obtenerPropiedad(
                    token,
                    id,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setPropiedad(datos);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                if (error.status === 401) {
                    logout();
                    return;
                }

                setError(
                    error.message || 'No se pudo cargar la propiedad'
                );

            } finally {
                if (!controller.signal.aborted) {
                    setCargando(false);
                }
            }
        };

        cargarPropiedad();

        return () => controller.abort();

    }, [id, token, actualizacion, logout]);

    // Guardar modificaciones
    const guardarCambios = async (datos) => {
        try {

            await actualizarPropiedad(token, id, datos);

            navigate('/admin/propiedades', {
                replace: true,
                state: {
                    mensaje: 'Propiedad actualizada correctamente',
                    idPropiedad: id
                }
            });

        } catch (error) {

            if (error.status === 401) {
                logout();
                return;
            }

            throw error;
        }
    };

    // Adaptar los datos de MySQL al formulario
    const datosIniciales = propiedad ? {
        titulo: propiedad.titulo ?? '',
        descripcion: propiedad.descripcion ?? '',
        tipo: propiedad.tipo ?? '',
        direccion: propiedad.direccion ?? '',
        ciudad: propiedad.ciudad ?? '',
        provincia: propiedad.provincia ?? '',

        habitaciones: String(propiedad.habitaciones ?? 0),
        banios: String(propiedad.banios ?? 0),

        superficie_total: String(
            propiedad.superficie_total ?? ''
        ),

        superficie_cubierta: String(
            propiedad.superficie_cubierta ?? ''
        ),

        cochera: Number(propiedad.cochera) === 1,
        balcon: Number(propiedad.balcon) === 1,
        patio: Number(propiedad.patio) === 1,
        piscina: Number(propiedad.piscina) === 1

    } : null;

    return (
        <div className="mx-auto max-w-6xl space-y-6">

            {/* Volver al listado */}
            <Link
                to="/admin/propiedades"
                className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-[#E11D2E]"
            >
                <ArrowLeft size={18} />
                Volver a propiedades
            </Link>

            {/* Encabezado */}
            <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#E11D2E]">
                    Gestión inmobiliaria
                </span>

                <h1 className="mt-2 text-3xl font-extrabold text-[#111827]">
                    Editar propiedad
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Modificá la información del inmueble seleccionado.
                </p>
            </div>

            {/* Cargando */}
            {cargando && (
                <div className="rounded-2xl border border-gray-200 bg-white py-20 text-center shadow-sm">

                    <LoaderCircle
                        size={36}
                        className="mx-auto mb-4 animate-spin text-[#E11D2E]"
                    />

                    <p className="text-sm text-gray-500">
                        Cargando información de la propiedad...
                    </p>

                </div>
            )}

            {/* Error */}
            {!cargando && error && (
                <div
                    role="alert"
                    className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm"
                >
                    <AlertCircle
                        size={36}
                        className="mx-auto mb-4 text-[#E11D2E]"
                    />

                    <h3 className="text-lg font-bold text-[#111827]">
                        No pudimos cargar la propiedad
                    </h3>

                    <p className="mt-2 text-sm text-gray-500">
                        {error}
                    </p>

                    <button
                        type="button"
                        onClick={() => setActualizacion(prev => prev + 1)}
                        className="mx-auto mt-5 flex cursor-pointer items-center gap-2 rounded-xl bg-[#E11D2E] px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
                    >
                        <RefreshCw size={18} />
                        Reintentar
                    </button>
                </div>
            )}

            {/* Propiedad inactiva */}
            {!cargando && !error && propiedad?.estado === 'inactiva' && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6">

                    <h3 className="font-bold text-amber-800">
                        Propiedad inactiva
                    </h3>

                    <p className="mt-2 text-sm text-amber-700">
                        No es posible modificar una propiedad desactivada.
                    </p>

                </div>
            )}

            {/* Formulario de edición */}
            {!cargando && !error && propiedad?.estado === 'activa' && (
                <FormularioPropiedad
                    key={id}
                    datosIniciales={datosIniciales}
                    onGuardar={guardarCambios}
                    textoBoton="Guardar cambios"
                    modo="editar"
                />
            )}

        </div>
    )
}

export default EditarPropiedad