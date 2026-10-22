import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LeagueLobbyContainer from './../../../Containers/Leagues/LeagueLobbyContainer';

// Mock del context
vi.mock('../../../Context/createContext', () => ({
  useUserContext: vi.fn(),
}));

// Mock del componente hijo
vi.mock('./../../../Containers/Leagues/LeagueLobbyLayout', () => ({
  default: ({ clubInfo, dropdownAbierto, handlerDropdownComportamientos }) => (
    <div>
      <span data-testid="club-name">{clubInfo.nombre}</span>
      <span data-testid="dropdown-status">
        {dropdownAbierto ? 'Abierto' : 'Cerrado'}
      </span>
      <button onClick={handlerDropdownComportamientos}>Toggle Dropdown</button>
    </div>
  ),
}));

import { useUserContext } from '../../../Context/createContext';

describe('LeagueLobbyContainer', () => {
  it('obtiene los datos del contexto y los pasa al layout con el estado inicial del dropdown en false', () => {
    useUserContext.mockReturnValue({
      clubInfo: { nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [{ comportamiento_id: 1, nombre: 'Posesión' }],
    });

    render(<LeagueLobbyContainer />);

    expect(screen.getByTestId('club-name')).toHaveTextContent('FC Barcelona');
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');
  });

  it('cambia el estado de dropdownAbierto al ejecutar el handler', () => {
    useUserContext.mockReturnValue({
      clubInfo: { nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [],
    });

    render(<LeagueLobbyContainer />);

    const boton = screen.getByRole('button', { name: /toggle dropdown/i });

    // Estado inicial
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');

    // Primer clic -> abre
    fireEvent.click(boton);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Abierto');

    // Segundo clic -> cierra
    fireEvent.click(boton);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');
  });
});