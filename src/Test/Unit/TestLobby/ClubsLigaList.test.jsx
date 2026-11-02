import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ClubsLigaList from '../../../Containers/Leagues/Components/ClubsLigaList.jsx';

const mockClubes = [
  { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
  { id: 2, nombre: 'River Plate', avatar: 'river.png' },
];

describe('ClubsLigaList', () => {
  it('no renderiza nada si clubesLiga no está definido (undefined o null)', () => {
    const { container: containerUndefined } = render(<ClubsLigaList />);
    expect(containerUndefined.firstChild).toBeNull();

    const { container: containerNull } = render(<ClubsLigaList clubesLiga={null} />);
    expect(containerNull.firstChild).toBeNull();
  });

  it('renderiza el título de la lista de clubes', () => {
    render(<ClubsLigaList clubesLiga={mockClubes} />);

    expect(
      screen.getByRole('heading', { level: 2, name: /CLUBES PARTICIPANTES/i })
    ).toBeInTheDocument();
  });

  it('renderiza los clubes con nombre y avatar', () => {
    render(<ClubsLigaList clubesLiga={mockClubes} />);

    mockClubes.forEach((club) => {
      expect(screen.getByText(club.nombre)).toBeInTheDocument();

      const img = screen.getByAltText(club.nombre);
      expect(img).toBeInTheDocument();
      expect(img).toHaveAttribute('src', club.avatar);
    });
  });
});