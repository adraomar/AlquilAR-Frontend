import { useLayoutEffect, useRef, useId } from 'react';
import {
    TriangleAlert,
    Save,
    X,
    Building2,
    Trash2,
    LoaderCircle,
    ImagePlus,
    Star
} from 'lucide-react';

const VARIANTES = {
    crear: {
        icono: Building2,
        color: 'bg-green-50 text-green-600'
    },
    guardar: {
        icono: Save,
        color: 'bg-blue-50 text-blue-600'
    },
    advertencia: {
        icono: TriangleAlert,
        color: 'bg-amber-50 text-amber-600'
    },
    eliminar: {
        icono: Trash2,
        color: 'bg-red-50 text-[#E11D2E]'
    },
    imagen: {
        icono: ImagePlus,
        color: 'bg-blue-50 text-blue-600'
    },
    portada: {
        icono: Star,
        color: 'bg-amber-50 text-amber-600'
    }
};

const ModalConfirmacion = ({
    abierto,
    titulo,
    mensaje,
    textoConfirmar = 'Confirmar',
    textoCancelar = 'Cancelar',
    variante = 'advertencia',
    procesando = false,
    onConfirmar,
    onCancelar
}) => {
    const dialogRef = useRef(null);

    const tituloId = useId();
    const mensajeId = useId();

    const configuracion =
        VARIANTES[variante] || VARIANTES.advertencia;

    const Icon = configuracion.icono;

    useLayoutEffect(() => {

        const dialog = dialogRef.current;
        if (!dialog) return;

        if (abierto && !dialog.open) {
            dialog.showModal();

        }

        if (!abierto && dialog.open) {
            dialog.close();

        }

    }, [abierto]);

    const cancelar = () => {
        if (!procesando) {
            onCancelar();
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby={tituloId}
            aria-describedby={mensajeId}
            aria-busy={procesando}
            onCancel={(e) => {
                e.preventDefault();
                cancelar();
            }}
            className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-gray-200 bg-white p-0 shadow-2xl backdrop:bg-black/50"
        >

            <div className="relative p-7">

                {/* Cerrar modal */}
                <button
                    type="button"
                    onClick={cancelar}
                    disabled={procesando}
                    aria-label="Cerrar confirmación"
                    className="absolute right-4 top-4 cursor-pointer rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 disabled:opacity-50"
                >
                    <X size={20} />
                </button>

                {/* Icono */}
                <div
                    className={`mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full ${configuracion.color}`}
                >
                    <Icon size={30} />
                </div>

                {/* Título */}
                <h2
                    id={tituloId}
                    className="text-center text-xl font-bold text-[#111827]"
                >
                    {titulo}
                </h2>

                {/* Mensaje */}
                <p
                    id={mensajeId}
                    className="mt-3 text-center text-sm leading-relaxed text-gray-500"
                >
                    {mensaje}
                </p>

                {/* Acciones */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">

                    <button
                        type="button"
                        autoFocus
                        onClick={cancelar}
                        disabled={procesando}
                        className="flex-1 cursor-pointer rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {textoCancelar}
                    </button>

                    <button
                        type="button"
                        onClick={onConfirmar}
                        disabled={procesando}
                        className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#E11D2E] px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >

                        {procesando && (
                            <LoaderCircle
                                size={18}
                                className="animate-spin"
                            />
                        )}

                        {procesando
                            ? 'Procesando...'
                            : textoConfirmar}

                    </button>

                </div>

            </div>

        </dialog>
    )
}

export default ModalConfirmacion