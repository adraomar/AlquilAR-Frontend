
import { useState } from 'react';

import {
    validarPropiedad,
    prepararDatosPropiedad
} from '../utils/validarPropiedad';

const VALORES_INICIALES = {
    titulo: '',
    descripcion: '',
    tipo: '',
    direccion: '',
    ciudad: '',
    provincia: '',
    habitaciones: '0',
    banios: '0',
    superficie_total: '',
    superficie_cubierta: '',
    cochera: false,
    balcon: false,
    patio: false,
    piscina: false
};

const useFormularioPropiedad = ({
    datosIniciales = {},
    onGuardar,
    confirmarGuardado = false,
    requiereCambios = false
}) => {

    const [valoresOriginales] = useState(() => ({
        ...VALORES_INICIALES,
        ...datosIniciales
    }));

    const [formulario, setFormulario] = useState(
        () => ({ ...valoresOriginales })
    );

    const [errores, setErrores] = useState({});
    const [error, setError] = useState('');
    const [guardando, setGuardando] = useState(false);

    const [confirmacionAbierta, setConfirmacionAbierta] =
        useState(false);

    // Detectar modificaciones
    const hayCambios = Object.keys(VALORES_INICIALES).some(
        campo => formulario[campo] !== valoresOriginales[campo]
    );

    const manejarCambio = (e) => {

        const { name, value, type, checked } = e.target;

        setFormulario(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));

        setErrores(prev => ({
            ...prev,
            [name]: ''
        }));

        setError('');
    };

    // Ejecutar el guardado definitivo
    const ejecutarGuardado = async () => {

        if (guardando) return;

        setConfirmacionAbierta(false);

        try {

            setGuardando(true);
            setError('');

            const datos = prepararDatosPropiedad(formulario);

            await onGuardar(datos);

        } catch (error) {

            setError(
                error.message ||
                'Ocurrió un error al guardar la propiedad'
            );

        } finally {

            setGuardando(false);

        }
    };

    // Validar antes de solicitar confirmación
    const manejarSubmit = async (e) => {

        e.preventDefault();

        if (guardando) return;

        if (requiereCambios && !hayCambios) return;

        setError('');

        const nuevosErrores = validarPropiedad(formulario);

        setErrores(nuevosErrores);

        if (Object.keys(nuevosErrores).length > 0) {

            setError(
                'Revisá los campos indicados antes de continuar.'
            );

            return;
        }

        if (confirmarGuardado) {

            setConfirmacionAbierta(true);

        } else {

            await ejecutarGuardado();

        }
    };

    const cancelarConfirmacion = () => {
        setConfirmacionAbierta(false);
    };

    return {
        formulario,
        errores,
        error,
        guardando,
        hayCambios,
        confirmacionAbierta,
        manejarCambio,
        manejarSubmit,
        ejecutarGuardado,
        cancelarConfirmacion
    };
};

export default useFormularioPropiedad;
