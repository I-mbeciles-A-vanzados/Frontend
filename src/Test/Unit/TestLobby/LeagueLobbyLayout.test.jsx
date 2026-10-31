import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import LeagueLobbyLayout from './../../../Containers/Leagues/LeagueLobbyLayout';

describe('LeagueLobbyLayout', () => {
  const clubInfoMock = {
    nombre: 'Real Madrid',
    logo: 'real_madrid_logo.png',
  };

  const comportamientosMock = [
    { comportamiento_id: 1, nombre: 'Ofensivo' },
    { comportamiento_id: 2, nombre: 'Defensivo' },
  ];

  const ligaClubesMock = [
    { id: 10, nombre: 'Club1', avatar: 'club1.png' },
    { id: 11, nombre: 'Club2', avatar: 'club2.png' },
  ];

  // Props default
  const defaultProps = {
    clubInfo: clubInfoMock,
    comportamientos: comportamientosMock,
    dropdownAbierto: false,
    handlerDropdownComportamientos: vi.fn(),
    ligaClubes: ligaClubesMock,
  };

  // Render con props default y nuevos
  const renderComponent = (nuevosProps = {}) => {
    const props = { ...defaultProps, ...nuevosProps };
    return render(<LeagueLobbyLayout {...props} />);
  };

  it('renderiza la información del club correctamente', () => {
    renderComponent();

    expect(screen.getByText('Real Madrid')).toBeInTheDocument();
    
    const logoImg = screen.getByRole('img', { name: '' });
    expect(logoImg).toHaveAttribute('src', 'real_madrid_logo.png');
  });

  it('llama a handlerDropdownComportamientos al hacer clic en el botón', () => {
    const handlerMock = vi.fn();
    renderComponent({ handlerDropdownComportamientos: handlerMock });

    const boton = screen.getByRole('button', { name: /comportamientos/i });
    fireEvent.click(boton);

    expect(handlerMock).toHaveBeenCalledTimes(1);
  });

  it('no muestra la lista de comportamientos cuando dropdownAbierto es false', () => {
    renderComponent({ dropdownAbierto: false });

    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByText('Ofensivo')).not.toBeInTheDocument();
  });

  it('renderiza la lista de comportamientos correctamente cuando dropdownAbierto es true', () => {
    renderComponent({ dropdownAbierto: true });

    expect(screen.getByRole('list')).toBeInTheDocument();
    expect(screen.getByText('Ofensivo')).toBeInTheDocument();
    expect(screen.getByText('Defensivo')).toBeInTheDocument();
  });

  it('renderiza correctamente la lista de clubes participantes con sus nombres y logos', () => {
    renderComponent();

    expect(screen.getByRole('heading', { level: 2, name: /CLUBES PARTICIPANTES/i })).toBeInTheDocument();

    ligaClubesMock.forEach((club) => {
      expect(screen.getByText(club.nombre)).toBeInTheDocument();

      const logoImg = screen.getByAltText(club.nombre);
      expect(logoImg).toBeInTheDocument();
      expect(logoImg).toHaveAttribute('src', club.avatar);
    });
  });
});