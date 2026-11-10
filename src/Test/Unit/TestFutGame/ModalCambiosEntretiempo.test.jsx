import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ModalCambiosEntretiempo from '../../../Containers/FutGame/Components/ModalChangeHalftime.jsx';

describe('ModalCambiosEntretiempo', () => {
  const clubIzq = {
    id: 1,
    nombre: 'Belgrano',
    jugadoresTitulares: [],
    jugadoresSuplentes: [],
  };
  const clubDer = {
    id: 2,
    nombre: 'Talleres',
    jugadoresTitulares: [],
    jugadoresSuplentes: [],
  };

  const cambiosEntretiempo = {
    cambios: [
      {
        sale: 100,
        entra: 200,
        club_id: 1,
        sale_dorsal: 7,
        sale_nombre: 'Titular Izq',
        entra_dorsal: 12,
        entra_nombre: 'Suplente Izq',
      },
    ],
  };

  const renderModal = (props = {}) =>
    render(
      <ModalCambiosEntretiempo
        cambiosEntretiempo={cambiosEntretiempo}
        clubPropio={clubIzq}
        clubRival={clubDer}
        clubDer={clubDer}
        esParticipante={true}
        {...props}
      />
    );

  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('no renderiza si no hay cambios de entretiempo', () => {
    renderModal({ cambiosEntretiempo: null });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('no aparece antes de 3 segundos', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(2999);
    });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('aparece a los 3 segundos con los dos popups', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByText('Cambios Propios')).toBeInTheDocument();
    expect(screen.getByText('Cambios del Rival')).toBeInTheDocument();
  });

  it('desaparece a los 8 segundos, cuando se reanuda la pausa', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(7999);
    });
    expect(screen.getByRole('dialog')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('muestra en "Cambios Propios" el dorsal y nombre de quien entra y sale', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const propios = screen.getByText('Cambios Propios').closest('section');
    expect(propios).toHaveTextContent('Suplente Izq');
    expect(propios).toHaveTextContent('Titular Izq');
    expect(propios).toHaveTextContent('12');
    expect(propios).toHaveTextContent('7');
    expect(propios).not.toHaveTextContent('Sin Cambios');
  });

  it('muestra "Sin Cambios" en el panel del rival si su club no hizo cambios', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const rival = screen.getByText('Cambios del Rival').closest('section');
    expect(rival).toHaveTextContent('Sin Cambios');
    expect(rival).not.toHaveTextContent('Entra');
  });

  it('muestra los cambios del rival en su panel cuando el club del usuario es otro', () => {
    renderModal({ clubPropio: clubDer, clubRival: clubIzq });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    const propios = screen.getByText('Cambios Propios').closest('section');
    const rival = screen.getByText('Cambios del Rival').closest('section');
    expect(propios).toHaveTextContent('Sin Cambios');
    expect(rival).toHaveTextContent('Suplente Izq');
    expect(rival).toHaveTextContent('Titular Izq');
  });

  it('muestra "Sin Cambios" en ambos paneles si no hubo cambios', () => {
    renderModal({ cambiosEntretiempo: { cambios: [] } });

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getAllByText('Sin Cambios')).toHaveLength(2);
  });

  it('no tiene botón de cierre', () => {
    renderModal();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('no se cierra al hacer click en el fondo ni al presionar Escape', () => {
    const { container } = renderModal();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    fireEvent.click(container.querySelector('.sub-modal-overlay'));
    fireEvent.keyDown(document, { key: 'Escape' });

    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
