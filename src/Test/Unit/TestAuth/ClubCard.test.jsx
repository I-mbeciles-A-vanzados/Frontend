import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ClubCard from '../../../Containers/Auth/Components/ClubCard.jsx';

describe('ClubCard', () => {
  it('muestra el nombre por defecto "CLUB" si nombreClub está vacío', () => {
    render(<ClubCard nombreClub="" escudoSeleccionado="escudo.png" />);

    const elementosClub = screen.getAllByText("CLUB");
    expect(elementosClub.length).toBeGreaterThanOrEqual(1);
    expect(screen.getByAltText("Escudo del club")).toHaveAttribute("src", "escudo.png");
  });

  it('muestra el texto "Seleeciona un escudo" y no la imagen cuando no hay escudo seleccionado', () => {
    render(<ClubCard nombreClub="Belgrano" escudoSeleccionado="" />);

    expect(screen.getByText('Seleeciona un escudo')).toBeInTheDocument();
    expect(screen.queryByAltText('Escudo del club')).not.toBeInTheDocument();
  });

  it('muestra el nombre ingresado cuando no está vacío', () => {
    render(<ClubCard nombreClub="Belgrano" escudoSeleccionado="belgrano.png" />);

    expect(screen.getByText('Belgrano')).toBeInTheDocument();
    expect(screen.getByAltText('Escudo del club')).toHaveAttribute('src', 'belgrano.png');
  });

  it('muestra el nombre por defecto "CLUB" si nombreClub tiene espacios', () => {
    render(<ClubCard nombreClub="   " escudoSeleccionado="escudo.png" />);
    const elementosClub = screen.getAllByText("CLUB");
    expect(elementosClub.length).toBeGreaterThanOrEqual(1);
  });

  it('muestra el nombre por defecto "CLUB" si nombreClub es undefined', () => {
    render(<ClubCard escudoSeleccionado="escudo.png" />);
    const elementosClub = screen.getAllByText("CLUB");
    expect(elementosClub.length).toBeGreaterThanOrEqual(1);
  });
});