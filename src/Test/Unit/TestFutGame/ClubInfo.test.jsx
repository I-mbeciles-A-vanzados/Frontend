import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import ClubInfo from '../../../Containers/FutGame/Components/ClubInfo.jsx';

const comportamientos = [
  { comportamiento_id: 1, nombre: 'Ofensivo' },
  { comportamiento_id: 2, nombre: 'Defensivo' },
];

const jugadoresTitulares = [{ id: 7, dorsal: 9, nombre: 'Juan' }];

const renderClubInfo = (onCambiarComportamiento) =>
  render(
    <ClubInfo
      nombreClub="Boca"
      clubId={1}
      currentClubId={1}
      jugadoresTitulares={jugadoresTitulares}
      jugadoresSuplentes={[]}
      comportamientos={comportamientos}
      onCambiarComportamiento={onCambiarComportamiento}
      isClubDerecha={false}
    />
  );

describe('ClubInfo - cambio de comportamiento', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('no muestra el selector si el club no es el del usuario', () => {
    const { container } = render(
      <ClubInfo
        nombreClub="River"
        clubId={2}
        currentClubId={1}
        jugadoresTitulares={jugadoresTitulares}
        comportamientos={comportamientos}
        isClubDerecha={true}
      />
    );

    expect(container.querySelector('select')).toBeNull();
  });

  it('llama a onCambiarComportamiento con el id del jugador y el id numérico elegido', async () => {
    const onCambiarComportamiento = vi.fn().mockResolvedValue({});
    const { container } = renderClubInfo(onCambiarComportamiento);

    fireEvent.change(container.querySelector('select'), { target: { value: '2' } });

    await waitFor(() =>
      expect(onCambiarComportamiento).toHaveBeenCalledWith(7, 2)
    );
  });

  it('mantiene el comportamiento elegido si el cambio fue exitoso', async () => {
    const onCambiarComportamiento = vi.fn().mockResolvedValue({});
    const { container } = renderClubInfo(onCambiarComportamiento);
    const select = container.querySelector('select');

    fireEvent.change(select, { target: { value: '2' } });

    await waitFor(() => expect(select.value).toBe('2'));
  });

  it('revierte el select si el backend rechaza el cambio', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onCambiarComportamiento = vi.fn().mockRejectedValue(new Error('404'));
    const { container } = renderClubInfo(onCambiarComportamiento);
    const select = container.querySelector('select');

    fireEvent.change(select, { target: { value: '2' } });

    await waitFor(() => expect(consoleError).toHaveBeenCalled());
    expect(select.value).toBe('');
    consoleError.mockRestore();
  });
});
