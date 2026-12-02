
const API_URL = import.meta.env.VITE_API_URL;

// Procesar respuestas de la API
const procesarRespuesta = async (response) => {

    const resultado = await response.json().catch(() => null);

    if (!response.ok || !resultado?.success) {

        const error = new Error(
            resultado?.message ||
            'No se pudo completar la operación'
        );

        error.status = response.status;

        throw error;
    }

    return resultado;
};

// Listar imágenes de una propiedad
export const obtenerImagenes = async (
    token,
    idPropiedad,
    signal
) => {

    const response = await fetch(
        `${API_URL}/propiedades/${encodeURIComponent(idPropiedad)}/imagenes`,
        {
            method: 'GET',
            headers: {
                Authorization: `Bearer ${token}`
            },
            signal
        }
    );

    const resultado = await procesarRespuesta(response);

    return resultado.data;
};

// Subir nuevas imágenes
export const subirImagenes = async (
    token,
    idPropiedad,
    archivos
) => {

    const formData = new FormData();

    Array.from(archivos).forEach((archivo) => {
        formData.append('imagenes', archivo);
    });

    const response = await fetch(
        `${API_URL}/propiedades/${encodeURIComponent(idPropiedad)}/imagenes`,
        {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${token}`
            },
            body: formData
        }
    );

    const resultado = await procesarRespuesta(response);

    return resultado.data;
};

// Establecer imagen como portada
export const cambiarPortada = async (
    token,
    idPropiedad,
    idImagen
) => {

    const response = await fetch(
        `${API_URL}/propiedades/${encodeURIComponent(idPropiedad)}/imagenes/${encodeURIComponent(idImagen)}/portada`,
        {
            method: 'PUT',
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    const resultado = await procesarRespuesta(response);

    return resultado.data;
};

// Eliminar imagen
export const eliminarImagen = async (
    token,
    idPropiedad,
    idImagen
) => {

    const response = await fetch(
        `${API_URL}/propiedades/${encodeURIComponent(idPropiedad)}/imagenes/${encodeURIComponent(idImagen)}`,
        {
            method: 'DELETE',
            headers: {
                Authorization: `Bearer ${token}`
            }
        }
    );

    return procesarRespuesta(response);
};


export const eliminarMultiplesImagenes = async (
    token,
    idPropiedad,
    idsImagenes
) => {

    const response = await fetch(
        `${API_URL}/propiedades/${encodeURIComponent(idPropiedad)}/imagenes`,
        {
            method: 'DELETE',

            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json'
            },

            body: JSON.stringify({
                ids_imagenes: idsImagenes
            })
        }
    );

    return procesarRespuesta(response);
};

