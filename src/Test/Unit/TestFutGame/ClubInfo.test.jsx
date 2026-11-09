import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ClubInfo from '../../../Containers/FutGame/Components/ClubInfo.jsx';

const comportamientos = [
  { comportamiento_id: 1, nombre: 'Ofensivo' },
  { comportamiento_id: 2, nombre: 'Defensivo' },
];

const jugadoresTitulares = [{ id: 7, seleccion_partido_id: 42, dorsal: 9, nombre: 'Juan' }];
const jugadoresSuplentes = [{ id: 12, dorsal: 11, nombre: 'Carlos' }];

const renderClubInfo = (overrideProps = {}) =>
  render(
    <ClubInfo
      nombreClub="Boca"
      clubId={1}
      currentClubId={1}
      jugadoresTitulares={jugadoresTitulares}
      jugadoresSuplentes={jugadoresSuplentes}
      comportamientos={comportamientos}
      onCambiarComportamiento={vi.fn()}
      onPedirCambio={vi.fn()}
      isClubDerecha={false}
      isPruebaComp={false}
      {...overrideProps}
    />
  );

describe('1. ClubInfo - cambio de comportamiento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('1.1 no muestra el selector si el club no es el del usuario', () => {
    const { container } = renderClubInfo({ clubId: 2, currentClubId: 1, isClubDerecha: true });
    expect(container.querySelector('select')).toBeNull();
  });

  it('1.2 muestra el comportamiento inicial del titular recibido desde el backend', () => {
    const { container } = renderClubInfo({
      jugadoresTitulares: [{ id: 7, dorsal: 9, nombre: 'Juan', id_comportamiento: 2 }],
    });
    expect(container.querySelector('select').value).toBe('2');
  });

  it('1.3 envía el id de selección del partido aunque difiera del id del jugador', async () => {
    const onCambiarComportamiento = vi.fn().mockResolvedValue({});
    const { container } = renderClubInfo({ onCambiarComportamiento });

    fireEvent.change(container.querySelector('select'), { target: { value: '2' } });

    await waitFor(() =>
      expect(onCambiarComportamiento).toHaveBeenCalledWith(42, 2)
    );
  });

  it('1.4 mantiene el comportamiento elegido si el cambio fue exitoso', async () => {
    const onCambiarComportamiento = vi.fn().mockResolvedValue({});
    const { container } = renderClubInfo({ onCambiarComportamiento });
    const select = container.querySelector('select');

    fireEvent.change(select, { target: { value: '2' } });

    await waitFor(() => expect(select.value).toBe('2'));
  });

  it('1.5 revierte el select si el backend rechaza el cambio', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onCambiarComportamiento = vi.fn().mockRejectedValue(new Error('404'));
    const { container } = renderClubInfo({ onCambiarComportamiento });
    const select = container.querySelector('select');

    fireEvent.change(select, { target: { value: '2' } });

    await waitFor(() => expect(consoleError).toHaveBeenCalled());
    expect(select.value).toBe('');
    consoleError.mockRestore();
  });

  it('1.6 no muestra el selector si isPruebaComp es true', () => {
    const { container } = renderClubInfo({ isPruebaComp: true });
    expect(container.querySelector('select')).toBeNull();
  });
});

describe('2. ClubInfo - Pedir Cambio', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('2.1 ejecuta onPedirCambio con el objeto jugador al presionar el botón', () => {
    const onPedirCambio = vi.fn();
    renderClubInfo({ onPedirCambio });

    const botonCambio = screen.getByRole('button', { name: '⇄' });
    fireEvent.click(botonCambio);

    expect(onPedirCambio).toHaveBeenCalledTimes(1);
    expect(onPedirCambio).toHaveBeenCalledWith(jugadoresTitulares[0]);
  });

  it('2.2 no muestra acciones de cambio si el club no es el del usuario', () => {
    renderClubInfo({ clubId: 2, currentClubId: 1 });
    expect(screen.queryByRole('button', { name: '⇄' })).toBeNull();
  });

  it('2.3 no muestra acciones de cambio si isPruebaComp es true', () => {
    renderClubInfo({ isPruebaComp: true });
    expect(screen.queryByRole('button', { name: '⇄' })).toBeNull();
  });
});

describe('3. ClubInfo - Indicadores de Cambios Pendientes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('3.1 muestra indicador de salida cuando el titular está en cambioPendiente', () => {
    const cambioPendiente = { titularId: 7, suplenteId: 12 };

    renderClubInfo({ cambioPendiente });

    expect(screen.getByText('🔻')).toBeInTheDocument();
    const botonCambio = screen.getByRole('button', { name: '⇄' });
    expect(botonCambio.closest('.tarjeta-jugador')).toHaveClass('esperando-salida');
  });

  it('3.2 muestra indicador de entrada cuando el suplente está en cambioPendiente', () => {
    const cambioPendiente = { titularId: 7, suplenteId: 12 };

    renderClubInfo({ cambioPendiente });

    expect(screen.getByText('Carlos')).toBeInTheDocument();
    expect(screen.getByText('11')).toBeInTheDocument();
    expect(screen.getByText('🔺')).toBeInTheDocument();
    expect(screen.getByText('Carlos').closest('.tarjeta-jugador')).toHaveClass('esperando-entrada');
  });

  it('3.3 no muestra el indicador de salida 🔻 isPruebaComp es true', () => {
    const cambioPendiente = { titularId: 7, suplenteId: 12 };

    renderClubInfo({ cambioPendiente, isPruebaComp: true });

    expect(screen.queryByText('🔻')).toBeNull();
  });
});