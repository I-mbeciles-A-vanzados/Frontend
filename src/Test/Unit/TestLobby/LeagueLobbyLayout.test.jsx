import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeagueLobbyLayout from './LeagueLobbyLayout';

describe('LeagueLobbyLayout', () => {
  const clubInfoMock = {
    nombre: 'Real Madrid',
    logo: 'real_madrid_logo.png',
  };

  const comportamientosMock = [
    { comportamiento_id: 1, nombre: 'Ofensivo' },
    { comportamiento_id: 2, nombre: 'Defensivo' },
  ];

  it('renderiza la información del club correctamente', () => {
    render(
      <LeagueLobbyLayout
        clubInfo={clubInfoMock}
        comportamientos={comportamientosMock}
        dropdownAbierto={false}
        handlerDropdownComportamientos={vi.fn()}
      />
    );

    expect(screen.getByText('Real Madrid')).toBeInTheDocument();
    
    const logoImg = screen.getByRole('img');
    expect(logoImg).toBeInTheDocument();
    expect(logoImg).toHaveAttribute('src', 'real_madrid_logo.png');
  });

  it('llama a handlerDropdownComportamientos al hacer clic en el botón', async () => {
    const handlerMock = vi.fn();
    const user = userEvent.setup();

    render(
      <LeagueLobbyLayout
        clubInfo={clubInfoMock}
        comportamientos={comportamientosMock}
        dropdownAbierto={false}
        handlerDropdownComportamientos={handlerMock}
      />
    );

    const boton = screen.getByRole('button', { name: /comportamientos/i });
    await user.click(boton);

    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  it('no muestra la lista de comportamientos cuando dropdownAbierto es false', () => {
    render(
      <LeagueLobbyLayout
        clubInfo={clubInfoMock}
        comportamientos={comportamientosMock}
        dropdownAbierto={false}
        handlerDropdownComportamientos={vi.fn()}
      />
    );

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Ofensivo')).not.toBeInTheDocument();
  });

  it('renderiza la lista de comportamientos correctamente cuando dropdownAbierto es true', () => {
    render(
      <LeagueLobbyLayout
        clubInfo={clubInfoMock}
        comportamientos={comportamientosMock}
        dropdownAbierto={true}
        handlerDropdownComportamientos={vi.fn()}
      />
    );

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('Ofensivo')).toBeInTheDocument();
    expect(screen.getByText('Defensivo')).toBeInTheDocument();
  });
});