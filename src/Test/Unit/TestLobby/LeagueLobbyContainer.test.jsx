import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeagueLobbyContainer from './LeagueLobbyContainer';

vi.mock('../../Context/createContext', () => ({
  useUserContext: vi.fn(),
}));

vi.mock('./LeagueLobbyLayout', () => ({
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

import { useUserContext } from '../../Context/createContext';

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

  it('cambia el estado de dropdownAbierto al ejecutar el handler', async () => {
    useUserContext.mockReturnValue({
      clubInfo: { nombre: 'FC Barcelona', logo: 'barca.png' },
      comportamientos: [],
    });

    const user = userEvent.setup();
    render(<LeagueLobbyContainer />);

    const boton = screen.getByRole('button', { name: /toggle dropdown/i });

    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');

    await user.click(boton);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Abierto');

    await user.click(boton);
    expect(screen.getByTestId('dropdown-status')).toHaveTextContent('Cerrado');
  });
});