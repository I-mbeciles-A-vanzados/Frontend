import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LeagueLobbyContainer from './../../../Containers/Leagues/LeagueLobbyContainer';

const mockConectarLiga = vi.fn();

// Mock de react-router-dom para useParams
vi.mock('react-router-dom', () => ({
  useParams: () => ({ ligaId: '123' }),
}));

// Mock del context
vi.mock('../../../Context/createContext', () => ({
  useUserContext: () => ({
      clubInfo: { nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [{ comportamiento_id: 1, nombre: 'Posesión' }],
    }),
  useLigaWSContext: () => ({
    conectarLiga: mockConectarLiga,
  }),
  useLigaContext: () => ({
    ligaClubes: [
        { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
        { id: 2, nombre: 'River Plate', avatar: 'river.png' }
    ]
  })
}));

// Mock del Layout
vi.mock('./../../../Containers/Leagues/LeagueLobbyLayout', async () => {
  const actual = await vi.importActual('./../../../Containers/Leagues/LeagueLobbyLayout');
  return {
    ...actual,
    default: (props) => {
      const LayoutReal = actual.default;
      return <LayoutReal {...props} />;
    },
  };
});

describe('LeagueLobbyContainer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('obtiene los datos del contexto y los pasa al layout con el estado inicial del dropdown en false', () => {
    render(<LeagueLobbyContainer />);

    expect(screen.getByRole('heading', { level: 1, name: 'FC Barcelona' })).toBeInTheDocument();
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();
    expect(mockConectarLiga).toHaveBeenCalledWith('123');
  });

  it('cambia el estado de dropdownAbierto al ejecutar el handler', () => {
    render(<LeagueLobbyContainer />);

    const boton = screen.getByRole('button', { name: /comportamientos/i });

    // Estado inicial
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();

    // Primer clic -> abre
    fireEvent.click(boton);
    expect(screen.getByText('Posesión')).toBeInTheDocument();

    // Segundo clic -> cierra
    fireEvent.click(boton);
    expect(screen.queryByText('Posesión')).not.toBeInTheDocument();
  });
});