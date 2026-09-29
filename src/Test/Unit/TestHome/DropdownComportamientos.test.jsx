import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import HomeContainer from '../../../Containers/Home/HomeContainer.jsx';
import HttpService from '../../../Services/HttpService.js';

/*
  * Se mockea HttpService para que los tests no hagan llamados HTTP reales.
  * Cada test define qué respuesta simulada devuelven obtenerClub y obtenerComportamientos.
*/
vi.mock('../../../Services/HttpService.js', () => ({
    default: {
        obtenerClub: vi.fn(),
        obtenerComportamientos: vi.fn(),
    },
}));

// Reseteamos los mocks para que cada test no afecte al siguiente.
beforeEach(() => {
    HttpService.obtenerClub.mockReset();
    HttpService.obtenerComportamientos.mockReset();

    // Por defecto, obtenerClub no bloquea los tests
    HttpService.obtenerClub.mockResolvedValue({ nombre: 'Club Test', logo: 'logo.png' });
});

/*
  ========== TEST ==========
*/

// Lista de Comportamientos
const MOCK_COMPORTAMIENTOS = [
    { id: 1, nombre: 'Presión alta' },
    { id: 2, nombre: 'Contraataque rápido' },
    { id: 3, nombre: 'Posesión corta' },
];

describe('Dropdown de Comportamientos', () => {

    it('al hacer click en "Comportamientos" la lista aparece', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue(MOCK_COMPORTAMIENTOS);
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
        });
    });

    it('al hacer click de nuevo la lista desaparece (toggle)', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue(MOCK_COMPORTAMIENTOS);
        render(<HomeContainer />);

        const boton = screen.getByText('Comportamientos');

        // Primer click lo abre
        fireEvent.click(boton);
        await waitFor(() => {
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
        });

        // Segundo click lo cierra
        fireEvent.click(boton);
        await waitFor(() => {
            expect(screen.queryByText('Presión alta')).not.toBeInTheDocument();
        });
    });

    it('cada fila muestra el nombre del comportamiento', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue(MOCK_COMPORTAMIENTOS);
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
            expect(screen.getByText('Contraataque rápido')).toBeInTheDocument();
            expect(screen.getByText('Posesión corta')).toBeInTheDocument();
        });
    });

    it('llama al endpoint la primera vez que se abre el dropdown', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue(MOCK_COMPORTAMIENTOS);
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(HttpService.obtenerComportamientos).toHaveBeenCalledTimes(1);
        });
    });

    it('no vuelve a llamar al endpoint si los datos ya fueron cargados', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue(MOCK_COMPORTAMIENTOS);
        render(<HomeContainer />);

        const boton = screen.getByText('Comportamientos');

        // Primer click carga datos
        fireEvent.click(boton);
        await waitFor(() => {
            expect(screen.getByText('Presión alta')).toBeInTheDocument();
        });

        // Segundo click lo cierra
        fireEvent.click(boton);
        // Tercer click lo vuelve a abrir sin llamar al endpoint
        // Esto gracias al if(!comportamientos)
        fireEvent.click(boton);

        expect(HttpService.obtenerComportamientos).toHaveBeenCalledTimes(1);
    });

    it('si el endpoint falla, la app no se rompe y la lista no aparece', async () => {
        HttpService.obtenerComportamientos.mockRejectedValue(new Error('Network Error'));
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.getByText('Comportamientos')).toBeInTheDocument();
            expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
        });
    });

    it('si el endpoint devuelve una lista vacía, la lista aparece sin ítems', async () => {
        HttpService.obtenerComportamientos.mockResolvedValue([]);
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        await waitFor(() => {
            expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
        });
    });

    it('mientras el endpoint carga, el botón sigue visible y no se rompe el layout', async () => {
        // La promesa nunca resuelve durante este test
        HttpService.obtenerComportamientos.mockReturnValue(new Promise(() => { }));
        render(<HomeContainer />);

        fireEvent.click(screen.getByText('Comportamientos'));

        // El botón sigue en pantalla durante la carga
        expect(screen.getByText('Comportamientos')).toBeInTheDocument();
    });
});
