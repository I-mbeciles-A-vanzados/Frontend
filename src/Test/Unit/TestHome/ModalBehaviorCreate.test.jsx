import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import ModalBehaviorCreate from '../../../Containers/Home/Components/ModalBehaviorCreate.jsx';

afterEach(() => {
    vi.restoreAllMocks();
});

describe('ModalBehaviorCreate', () => {
    it('no renderiza nada si isOpen es false', () => {
        const { container } = render(<ModalBehaviorCreate isOpen={false} />);
        expect(container.firstChild).toBeNull();
    });

    it('renderiza el formulario cuando isOpen es true', () => {
        render(<ModalBehaviorCreate isOpen={true} />);

        expect(screen.getByRole('heading', { level: 2, name: 'Crear Comportamiento' })).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre del Comportamiento/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Código Python/i)).toBeInTheDocument();
        expect(screen.getByText('Primitivas disponibles')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Guardar' })).toBeInTheDocument();
    });

    it('muestra las primitivas disponibles', () => {
        render(<ModalBehaviorCreate isOpen={true} />);

        expect(screen.getByText('obtener_posicion_pelota()')).toBeInTheDocument();
        expect(screen.getByText('patear_pelota(fuerza, direccion)')).toBeInTheDocument();
    });

    it('muestra error si nombre o código están vacíos y no llama a onCrearComportamiento', () => {
        const onCrearComportamiento = vi.fn();
        render(
            <ModalBehaviorCreate
                isOpen={true}
                onCrearComportamiento={onCrearComportamiento}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        expect(screen.getByText('El nombre y el código son obligatorios')).toBeInTheDocument();
        expect(onCrearComportamiento).not.toHaveBeenCalled();
    });

    it('muestra error si el código supera las 100 líneas', () => {
        const onCrearComportamiento = vi.fn();
        render(
            <ModalBehaviorCreate
                isOpen={true}
                onCrearComportamiento={onCrearComportamiento}
            />
        );

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'Presión' } });
        const codigo101Lineas = 'def comportamiento():\n' + new Array(100).fill('    x').join('\n');
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: codigo101Lineas } });

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        expect(screen.getByText('El código no puede superar las 100 líneas')).toBeInTheDocument();
        expect(onCrearComportamiento).not.toHaveBeenCalled();
    });

    it('llama a onCrearComportamiento con los datos y cierra al crear con éxito', async () => {
        const onCrearComportamiento = vi.fn().mockResolvedValue(undefined);
        const onClose = vi.fn();

        render(
            <ModalBehaviorCreate
                isOpen={true}
                onClose={onClose}
                onCrearComportamiento={onCrearComportamiento}
            />
        );

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'Presión alta' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento():\n    pass' } });

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(onCrearComportamiento).toHaveBeenCalledWith({
                nombre_comportamiento: 'Presión alta',
                codigo_python: 'def comportamiento():\n    pass',
            });
        });
        await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    });

    it('muestra los errores del backend unidos cuando detail es un array (400)', async () => {
        const onCrearComportamiento = vi.fn().mockRejectedValue({
            response: {
                status: 400,
                data: {
                    detail: [
                        'Error de sintaxis: algo (línea 1)',
                        'Llamada no permitida: foo (línea 2)',
                    ],
                },
            },
        });
        const onClose = vi.fn();
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(
            <ModalBehaviorCreate
                isOpen={true}
                onClose={onClose}
                onCrearComportamiento={onCrearComportamiento}
            />
        );

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento():\n    pass' } });

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByRole('alert')).toBeInTheDocument();
        });

        expect(screen.getByRole('alert')).toHaveTextContent('Error de Validacion:');
        expect(screen.getByRole('alert')).toHaveTextContent('Error de sintaxis: algo (línea 1)');
        expect(screen.getByRole('alert')).toHaveTextContent('Llamada no permitida: foo (línea 2)');
        // En error no se cierra el modal
        expect(onClose).not.toHaveBeenCalled();
    });

    it('muestra el mensaje de validación cuando detail es un string (400)', async () => {
        const onCrearComportamiento = vi.fn().mockRejectedValue({
            response: { status: 400, data: { detail: 'Datos inválidos' } },
        });
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(<ModalBehaviorCreate isOpen={true} onCrearComportamiento={onCrearComportamiento} />);

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'y' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByText('Error de Validacion: Datos inválidos')).toBeInTheDocument();
        });
    });

    it('muestra fallback si el 400 no trae detail', async () => {
        const onCrearComportamiento = vi.fn().mockRejectedValue({
            response: { status: 400, data: {} },
        });
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(<ModalBehaviorCreate isOpen={true} onCrearComportamiento={onCrearComportamiento} />);

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'y' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByText('Error de Validacion: Datos invalidos')).toBeInTheDocument();
        });
    });

    it('muestra el mensaje de conflicto ante un 409', async () => {
        const onCrearComportamiento = vi.fn().mockRejectedValue({
            response: { status: 409, data: { detail: 'Ya existe un comportamiento con ese nombre' } },
        });
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(<ModalBehaviorCreate isOpen={true} onCrearComportamiento={onCrearComportamiento} />);

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'y' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByText('Ya existe un comportamiento con ese nombre')).toBeInTheDocument();
        });
    });

    it('muestra error.message cuando el error no viene de la API', async () => {
        const onCrearComportamiento = vi.fn().mockRejectedValue(
            new Error('Ya existe un comportamiento con ese nombre')
        );
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(<ModalBehaviorCreate isOpen={true} onCrearComportamiento={onCrearComportamiento} />);

        fireEvent.change(screen.getByLabelText(/Nombre del Comportamiento/i), { target: { value: 'X' } });
        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'y' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByText('Ya existe un comportamiento con ese nombre')).toBeInTheDocument();
        });
    });

    it('llama a onClose al hacer click en Cerrar', () => {
        const onClose = vi.fn();
        render(<ModalBehaviorCreate isOpen={true} onClose={onClose} />);

        fireEvent.click(screen.getByRole('button', { name: 'Cerrar' }));

        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('en edición precarga los datos del comportamiento y muestra el título de edición', () => {
        render(
            <ModalBehaviorCreate
                isOpen={true}
                comportamiento={{ comportamiento_id: 5, nombre: 'Presión', codigo: 'def comportamiento():\n    pass' }}
            />
        );

        expect(screen.getByRole('heading', { level: 2, name: 'Editar Comportamiento' })).toBeInTheDocument();
        expect(screen.getByLabelText(/Nombre del Comportamiento/i)).toHaveValue('Presión');
    });

    it('en edición llama a onModificarComportamiento y cierra al guardar con éxito', async () => {
        const onModificarComportamiento = vi.fn().mockResolvedValue(undefined);
        const onClose = vi.fn();
        render(
            <ModalBehaviorCreate
                isOpen={true}
                onClose={onClose}
                comportamiento={{ comportamiento_id: 5, nombre: 'Presión', codigo: 'def comportamiento():\n    pass' }}
                onModificarComportamiento={onModificarComportamiento}
            />
        );

        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento():\n    return' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(onModificarComportamiento).toHaveBeenCalledWith({
                comportamiento_id: 5,
                nombre_comportamiento: 'Presión',
                codigo_python: 'def comportamiento():\n    return',
            });
        });
        await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));
    });

    it('en edición descarta los cambios y muestra el error si el backend responde 400', async () => {
        const onModificarComportamiento = vi.fn().mockRejectedValue({
            response: { status: 400, data: { detail: 'Los datos o el código del comportamiento son inválidos.' } },
        });
        vi.spyOn(console, 'error').mockImplementation(() => {});
        const codigoOriginal = 'def comportamiento():\n    pass';

        render(
            <ModalBehaviorCreate
                isOpen={true}
                comportamiento={{ comportamiento_id: 5, nombre: 'Presión', codigo: codigoOriginal }}
                onModificarComportamiento={onModificarComportamiento}
            />
        );

        fireEvent.change(screen.getByLabelText(/Código Python/i), { target: { value: 'def comportamiento(:' } });
        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent('Los datos o el código del comportamiento son inválidos.');
        });
        expect(screen.getByLabelText(/Código Python/i)).toHaveValue(codigoOriginal);
    });

    it('en edición muestra el mensaje de 403 para comportamientos por defecto', async () => {
        const onModificarComportamiento = vi.fn().mockRejectedValue({
            response: { status: 403, data: { detail: 'No puedes editar este comportamiento.' } },
        });
        vi.spyOn(console, 'error').mockImplementation(() => {});

        render(
            <ModalBehaviorCreate
                isOpen={true}
                comportamiento={{ comportamiento_id: 1, nombre: 'Default', codigo: 'def comportamiento():\n    pass' }}
                onModificarComportamiento={onModificarComportamiento}
            />
        );

        fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

        await waitFor(() => {
            expect(screen.getByRole('alert')).toHaveTextContent('No puedes editar este comportamiento.');
        });
    });
});
