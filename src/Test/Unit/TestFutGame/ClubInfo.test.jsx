import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ClubInfo from '../../../Containers/FutGame/Components/ClubInfo.jsx';

const comportamientos = [
  { comportamiento_id: 1, nombre: 'Ofensivo' },
  { comportamiento_id: 2, nombre: 'Defensivo' },
];

const jugadoresTitulares = [{ 
  id: 7,
  seleccion_partido_id: 42,
  dorsal: 9,
  nombre: 'Juan',
  pacss: { power: 60, agility: 60, control: 60, speed: 60, strength: 60 }
}];
const jugadoresSuplentes = [{
  id: 12,
  seleccion_partido_id: 99,
  dorsal: 11,
  nombre: 'Carlos',
  pacss: { power: 60, agility: 65, control: 70, speed: 55, strength: 50 }
}];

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

describe('4. ClubInfo - PACSS, Estilos por Lado y Coincidencias de Selección', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('4.1 renderiza PACSS de titulares y suplentes con valores correspondientes', () => {
    const titularesConPacss = [{ 
      id: 7,
      seleccion_partido_id: 42,
      dorsal: 9,
      nombre: 'Juan',
      pacss: { power: 60, agility: 60, control: 60, speed: 60, strength: 60 }
    }];

    const suplentesConPacss = [{
      id: 12,
      seleccion_partido_id: 99,
      dorsal: 11,
      nombre: 'Carlos',
      pacss: { power: 60, agility: 65, control: 70, speed: 55, strength: 50 }
    }];

    renderClubInfo({
      jugadoresTitulares: titularesConPacss,
      jugadoresSuplentes: suplentesConPacss,
    });

    const pacssLabels = ['Power:', 'Agility:', 'Control:', 'Speed:', 'Strength:'];

    // PACSS del titular
    const tarjetaJuan = screen.getByText('Juan').closest('.tarjeta-jugador');
    const juanScope = within(tarjetaJuan);

    pacssLabels.forEach((label) => {
      expect(juanScope.getByText(label)).toBeInTheDocument();
    });
    // Todos sus atributos valen 60
    expect(juanScope.getAllByText('60')).toHaveLength(5);

    // PACSS del suplente
    const tarjetaCarlos = screen.getByText('Carlos').closest('.tarjeta-jugador');
    const carlosScope = within(tarjetaCarlos);

    pacssLabels.forEach((label) => {
      expect(carlosScope.getByText(label)).toBeInTheDocument();
    });

    expect(carlosScope.getByText('60')).toBeInTheDocument(); // Power
    expect(carlosScope.getByText('65')).toBeInTheDocument(); // Agility
    expect(carlosScope.getByText('70')).toBeInTheDocument(); // Control
    expect(carlosScope.getByText('55')).toBeInTheDocument(); // Speed
    expect(carlosScope.getByText('50')).toBeInTheDocument(); // Strength
  });

  it('4.2 aplica las clases circulo-derecho y club-derecho cuando isClubDerecha es true', () => {
    const { container } = renderClubInfo({ isClubDerecha: true });

    const panel = container.querySelector('.panel-club');
    expect(panel).toHaveClass('club-derecho');

    const dorsalCirculo = container.querySelector('.dorsal-circulo');
    expect(dorsalCirculo).toHaveClass('circulo-derecho');
  });

  it('4.3 aplica las clases circulo-izquierdo y club-izquierdo cuando isClubDerecha es false', () => {
    const { container } = renderClubInfo({ isClubDerecha: false });

    const panel = container.querySelector('.panel-club');
    expect(panel).toHaveClass('club-izquierdo');

    const dorsalCirculo = container.querySelector('.dorsal-circulo');
    expect(dorsalCirculo).toHaveClass('circulo-izquierdo');
  });

  it('4.4 reconoce cambioPendiente al coincidir por seleccion_partido_id', () => {
    const cambioPendiente = { titularId: 42, suplenteId: 99 };

    renderClubInfo({
      cambioPendiente
    });

    expect(screen.getByText('🔻')).toBeInTheDocument();
    expect(screen.getByText('🔺')).toBeInTheDocument();
  });
});