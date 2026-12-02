
import { useEffect, useState, useRef } from 'react';

import useAuth from './useAuth';

import {
    obtenerImagenes,
    subirImagenes,
    cambiarPortada,
    eliminarImagen,
    eliminarMultiplesImagenes
} from '../services/imagenes.api';

import {
    obtenerPropiedad
} from '../services/propiedades.api';

const MAX_IMAGENES = 10;

const MAX_PESO = 5 * 1024 * 1024;

const FORMATOS_PERMITIDOS = [
    'image/jpeg',
    'image/png',
    'image/webp'
];

const useImagenesPropiedad = (idPropiedad) => {

    const { token, logout } = useAuth();

    // Datos
    const [propiedad, setPropiedad] = useState(null);
    const [imagenes, setImagenes] = useState([]);

    // Estados de carga
    const [cargando, setCargando] = useState(true);
    const [subiendo, setSubiendo] = useState(false);

    const [imagenProcesando, setImagenProcesando] = useState(null);
    const [eliminandoMultiples, setEliminandoMultiples] = useState(false);
    const [imagenesProcesando, setImagenesProcesando] = useState([]);

    // Mensajes
    const [error, setError] = useState('');
    const [errorOperacion, setErrorOperacion] = useState('');
    const [mensaje, setMensaje] = useState('');

    // Recarga de datos
    const [actualizacion, setActualizacion] = useState(0);

    // Evitar operaciones simultáneas
    const operacionEnCurso = useRef(false);

    const disponibles = Math.max(
        0,
        MAX_IMAGENES - imagenes.length
    );

    const ocupado = subiendo || imagenProcesando !== null || eliminandoMultiples;

    // Obtener propiedad e imágenes
    useEffect(() => {

        const controller = new AbortController();

        const cargarDatos = async () => {

            try {

                setCargando(true);
                setError('');
                setPropiedad(null);
                setImagenes([]);

                const datosPropiedad = await obtenerPropiedad(
                    token,
                    idPropiedad,
                    controller.signal
                );

                if (controller.signal.aborted) return;

                setPropiedad(datosPropiedad);

                if (datosPropiedad.estado !== 'activa') {
                    return;
                }

                const datosImagenes = await obtenerImagenes(
                    token,
                    idPropiedad,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setImagenes(datosImagenes);
                }

            } catch (error) {

                if (controller.signal.aborted) return;

                if (error.status === 401) {
                    logout();
                    return;
                }

                setError(
                    error.message ||
                    'No se pudieron cargar las imágenes'
                );

            } finally {

                if (!controller.signal.aborted) {
                    setCargando(false);
                }
            }
        };

        cargarDatos();

        return () => controller.abort();

    }, [token, idPropiedad, actualizacion, logout]);

    // Ocultar notificaciones de éxito
    useEffect(() => {

        if (!mensaje) return;

        const temporizador = setTimeout(() => {
            setMensaje('');
        }, 5000);

        return () => clearTimeout(temporizador);

    }, [mensaje]);

    // Validar archivos seleccionados
    const validarArchivos = (archivos) => {

        const lista = Array.from(archivos || []);

        if (lista.length === 0) {
            return 'Seleccioná al menos una imagen.';
        }

        if (lista.length > disponibles) {
            return `Solo podés agregar ${disponibles} imágenes más.`;
        }

        for (const archivo of lista) {

            if (!FORMATOS_PERMITIDOS.includes(archivo.type)) {

                return `El archivo "${archivo.name}" no tiene un formato permitido.`;
            }

            if (archivo.size > MAX_PESO) {

                return `El archivo "${archivo.name}" supera los 5 MB permitidos.`;
            }

            if (archivo.size === 0) {

                return `El archivo "${archivo.name}" está vacío.`;
            }
        }

        return '';
    };

    // Manejar errores de operaciones
    const manejarError = (error) => {

        if (error.status === 401) {
            logout();
            return;
        }

        setErrorOperacion(
            error.message ||
            'No se pudo completar la operación'
        );
    };

    // Subir imágenes
    const cargarImagenes = async (archivos) => {

        if (
            operacionEnCurso.current ||
            cargando ||
            propiedad?.estado !== 'activa'
        ) {
            return false;
        }

        setErrorOperacion('');
        setMensaje('');

        const errorValidacion = validarArchivos(archivos);

        if (errorValidacion) {

            setErrorOperacion(errorValidacion);

            return false;
        }

        operacionEnCurso.current = true;

        try {

            setSubiendo(true);

            const datos = await subirImagenes(
                token,
                idPropiedad,
                archivos
            );

            setImagenes(datos);

            setMensaje('Imágenes cargadas correctamente');

            return true;

        } catch (error) {

            manejarError(error);

            return false;

        } finally {

            setSubiendo(false);

            operacionEnCurso.current = false;
        }
    };

    // Cambiar imagen de portada
    const establecerPortada = async (idImagen) => {

        if (
            operacionEnCurso.current ||
            cargando ||
            propiedad?.estado !== 'activa'
        ) {
            return false;
        }

        operacionEnCurso.current = true;

        try {

            setImagenProcesando(idImagen);
            setErrorOperacion('');
            setMensaje('');

            const datos = await cambiarPortada(
                token,
                idPropiedad,
                idImagen
            );

            setImagenes(datos);

            setMensaje('Portada actualizada correctamente');

            return true;

        } catch (error) {

            manejarError(error);

            return false;

        } finally {

            setImagenProcesando(null);

            operacionEnCurso.current = false;
        }
    };

    // Eliminar imagen
    const borrarImagen = async (idImagen) => {

        if (
            operacionEnCurso.current ||
            cargando ||
            propiedad?.estado !== 'activa'
        ) {
            return false;
        }

        operacionEnCurso.current = true;

        try {

            setImagenProcesando(idImagen);
            setErrorOperacion('');
            setMensaje('');

            await eliminarImagen(
                token,
                idPropiedad,
                idImagen
            );

            // La eliminación ya fue confirmada por el backend
            setImagenes(prev =>
                prev.filter(
                    imagen => imagen.id_imagen !== idImagen
                )
            );

            setMensaje('Imagen eliminada correctamente');

            // Consultar nuevamente para conocer la portada actual
            try {

                const datos = await obtenerImagenes(
                    token,
                    idPropiedad
                );

                setImagenes(datos);

            } catch (error) {

                manejarError(error);

                if (error.status !== 401) {
                    setErrorOperacion(
                        'La imagen fue eliminada, pero no se pudo actualizar la galería. Reintentá la carga.'
                    );
                }
            }

            return true;

        } catch (error) {

            manejarError(error);

            return false;

        } finally {

            setImagenProcesando(null);

            operacionEnCurso.current = false;
        }
    };


    const borrarMultiplesImagenes = async (idsImagenes) => {

        // Evitar operaciones simultáneas
        if (
            operacionEnCurso.current ||
            cargando ||
            propiedad?.estado !== 'activa'
        ) {
            return false;
        }

        setErrorOperacion('');
        setMensaje('');

        // Validar selección
        if (
            !Array.isArray(idsImagenes) ||
            idsImagenes.length === 0
        ) {

            setErrorOperacion(
                'Seleccioná al menos una imagen para eliminar.'
            );

            return false;
        }

        // Normalizar identificadores
        const idsNormalizados = idsImagenes.map(Number);

        // Eliminar identificadores duplicados
        const idsUnicos = [...new Set(idsNormalizados)];

        // Validar identificadores
        if (
            idsUnicos.length > MAX_IMAGENES ||
            idsUnicos.some(
                id => !Number.isSafeInteger(id) || id <= 0
            )
        ) {

            setErrorOperacion(
                'La selección de imágenes no es válida.'
            );

            return false;
        }

        // Verificar que las imágenes pertenezcan
        // a la galería actual
        const seleccionValida = idsUnicos.every(
            id => imagenes.some(
                imagen => Number(imagen.id_imagen) === id
            )
        );

        if (!seleccionValida) {

            setErrorOperacion(
                'Una o más imágenes seleccionadas ya no están disponibles. Actualizá la galería.'
            );

            return false;
        }

        operacionEnCurso.current = true;

        try {

            setEliminandoMultiples(true);

            setImagenesProcesando(idsUnicos);

            // Ejecutar petición HTTP
            const resultado = await eliminarMultiplesImagenes(
                token,
                idPropiedad,
                idsUnicos
            );

            // Actualizar galería con la respuesta del backend
            setImagenes(resultado.data);

            // Mostrar mensaje de éxito
            setMensaje(
                resultado.message ||
                'Imágenes eliminadas correctamente'
            );

            // Advertir sobre posibles archivos físicos
            // pendientes de eliminación
            if (
                Number(resultado.archivos_pendientes_limpieza) > 0
            ) {

                setErrorOperacion(
                    'Las imágenes fueron eliminadas de la galería, pero algunos archivos físicos quedaron pendientes de limpieza.'
                );
            }

            return true;

        } catch (error) {

            manejarError(error);

            return false;

        } finally {

            setEliminandoMultiples(false);

            setImagenesProcesando([]);

            operacionEnCurso.current = false;

        }
    };

    const recargar = () => {

        if (operacionEnCurso.current) return;

        setErrorOperacion('');

        setActualizacion(prev => prev + 1);
    };

    const limpiarMensaje = () => setMensaje('');

    const limpiarError = () => setErrorOperacion('');

    return {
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
        maxImagenes: MAX_IMAGENES,
        validarArchivos,
        cargarImagenes,
        establecerPortada,
        borrarImagen,
        borrarMultiplesImagenes,
        recargar,
        limpiarMensaje,
        limpiarError
    };
};

export default useImagenesPropiedad;
