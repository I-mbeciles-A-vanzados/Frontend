import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import LeaguesList from '../../../Containers/Home/Components/LeaguesList';

const mockOnUnirseClick = vi.fn();

  const mockLigas = [
    {
      liga_id: 1,
      nombre_liga: 'Liga Pub',
      duracion_partidos: 10,
      min_equipos: 4,
      max_equipos: 10,
      es_privada: false,
      creador_id: 10,
      estado: 'ABIERTA'
    },
    {
      liga_id: 2,
      nombre_liga: 'Liga Priv',
      duracion_partidos: 15,
      min_equipos: 2,
      max_equipos: 6,
      es_privada: true,
      creador_id: 99,
      estado: 'INICIADA',
    },
  ];
describe('LeaguesList', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('1. Renderiza el mensaje de estado vacío cuando la lista de ligas está vacía', () => {
    render(<LeaguesList ligas={[]} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    expect(screen.getByText(/No hay ligas disponibles/i)).toBeInTheDocument();
  });

  it('2. Renderiza la lista de ligas correctamente con su respectivo estado', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    expect(screen.getByText('Liga Pub')).toBeInTheDocument();
    expect(screen.getByText('ABIERTA').closest('.sett-liga-card')).toHaveTextContent('Liga Pub');
    expect(screen.getByText('Liga Priv')).toBeInTheDocument();
    expect(screen.getByText('INICIADA').closest('.sett-liga-card')).toHaveTextContent('Liga Priv');
    expect(screen.queryByText(/No hay ligas disponibles/i)).not.toBeInTheDocument();
  });

  it('3. Muestra y oculta los detalles de la liga al hacer click en la card de la liga', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const cardLigaPub = screen.getByText('Liga Pub').closest('.sett-liga-card');

    // Inicialmente los detalles no deben estar visibles
    expect(screen.queryByText(/Duración de partidos:/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Equipos:')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tipo:/i)).not.toBeInTheDocument();

    fireEvent.click(cardLigaPub);

    // Se muestran los detalles
    expect(screen.getByText(/Duración de partidos:/i)).toBeInTheDocument();
    expect(screen.getByText('Equipos:')).toBeInTheDocument();
    expect(screen.getByText(/Tipo:/i)).toBeInTheDocument();

    fireEvent.click(cardLigaPub);

    expect(screen.queryByText(/Duración de partidos:/i)).not.toBeInTheDocument();
    expect(screen.queryByText('Equipos:')).not.toBeInTheDocument();
    expect(screen.queryByText(/Tipo:/i)).not.toBeInTheDocument();
  });

  it('4. Evalúa el renderizado correcto del texto para ligas privadas y públicas', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const cardLigaPriv = screen.getByText('Liga Priv').closest('.sett-liga-card');
    // Hacemos click en la card de LigaPriv
    fireEvent.click(cardLigaPriv);
    expect(screen.getByText(/Privada/i)).toBeInTheDocument();

    const cardLigaPub = screen.getByText('Liga Pub').closest('.sett-liga-card');
    // Hacemos click en la card de LigaPub
    fireEvent.click(cardLigaPub);
    expect(screen.getByText(/Pública/i)).toBeInTheDocument();
  });

  it('5. Muestra el botón "Unirse" sólo si el club actual NO es el creador de la liga', () => {
    const ligasAbiertas = [
      { ...mockLigas[0], liga_id: 1, nombre_liga: 'Liga Ajena', creador_id: 10, estado: 'ABIERTA' },
      { ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Propia', creador_id: 99, estado: 'ABIERTA' },
    ];

    // currentClubId = 99 (Coincide con el creador de la Liga Propia)
    render(<LeaguesList ligas={ligasAbiertas} currentClubId={99} onUnirseClick={mockOnUnirseClick} />);

    const botonesUnirse = screen.getAllByRole('button', { name: /Unirse/i });

    // Sólo debe haber 1 botón (para la Liga Ajena) ya que el usuario es creador de la Liga Propia
    expect(botonesUnirse).toHaveLength(1);
    expect(screen.getByText('Liga Ajena').closest('.sett-liga-card')).toContainElement(botonesUnirse[0]);
  });

  it('5b. Muestra el botón "Unirse" sólo en ligas con estado ABIERTA', () => {
    const ligasPorEstado = [
      { ...mockLigas[0], liga_id: 1, nombre_liga: 'Liga Abierta', estado: 'ABIERTA' },
      { ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Iniciada', estado: 'INICIADA' },
      { ...mockLigas[0], liga_id: 3, nombre_liga: 'Liga Llena', estado: 'LLENA' },
      { ...mockLigas[0], liga_id: 4, nombre_liga: 'Liga Finalizada', estado: 'FINALIZADA' },
    ];

    render(<LeaguesList ligas={ligasPorEstado} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const botonesUnirse = screen.getAllByRole('button', { name: /Unirse/i });
    expect(botonesUnirse).toHaveLength(1);

    const cardAbierta = screen.getByText('Liga Abierta').closest('.sett-liga-card');
    expect(cardAbierta).toContainElement(botonesUnirse[0]);

    ['Liga Iniciada', 'Liga Llena', 'Liga Finalizada'].forEach((nombre) => {
      const card = screen.getByText(nombre).closest('.sett-liga-card');
      expect(card.querySelector('button')).toBeNull();
    });
  });

  it('5c. En ligas iniciadas muestra el botón "Unirse" sólo si el club participa en la liga', () => {
    const ligasIniciadas = [
      { ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Propia', estado: 'INICIADA', participa: true },
      { ...mockLigas[0], liga_id: 3, nombre_liga: 'Liga Ajena', estado: 'INICIADA', participa: false },
    ];

    render(<LeaguesList ligas={ligasIniciadas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    expect(screen.getAllByRole('button', { name: /Unirse/i })).toHaveLength(1);
    expect(screen.getByText('Liga Propia').closest('.sett-liga-card').querySelector('button')).not.toBeNull();
    expect(screen.getByText('Liga Ajena').closest('.sett-liga-card').querySelector('button')).toBeNull();
  });

  it('5d. El creador de una liga iniciada ve el botón "Unirse" si participa en ella', () => {
    const liga = {
      ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Creada', creador_id: 1, estado: 'INICIADA', participa: true,
    };

    render(<LeaguesList ligas={[liga]} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    expect(screen.getByRole('button', { name: /Unirse/i })).toBeInTheDocument();
  });

  it('5e. No muestra el botón en ligas finalizadas aunque el club participe en ellas', () => {
    const liga = { ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Terminada', estado: 'FINALIZADA', participa: true };

    render(<LeaguesList ligas={[liga]} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    expect(screen.queryByRole('button', { name: /Unirse/i })).not.toBeInTheDocument();
  });

  it('5f. El botón de reingreso no se deshabilita por tener menos de 6 jugadores', () => {
    const liga = { ...mockLigas[0], liga_id: 2, nombre_liga: 'Liga Propia', estado: 'INICIADA', participa: true };

    render(
      <LeaguesList ligas={[liga]} currentClubId={1} onUnirseClick={mockOnUnirseClick} cantidadJugadores={3} />
    );

    const boton = screen.getByRole('button', { name: /Unirse/i });
    expect(boton).toBeEnabled();

    fireEvent.click(boton);
    expect(mockOnUnirseClick).toHaveBeenCalledWith(liga);
  });

  it('6. Llama a onUnirseClick pasando la liga correspondiente', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const botonUnirse = screen.getAllByRole('button', { name: /Unirse/i })[0];

    fireEvent.click(botonUnirse);

    // Debe ejecutar el callback pasando la primera liga
    expect(mockOnUnirseClick).toHaveBeenCalledTimes(1);
    expect(mockOnUnirseClick).toHaveBeenCalledWith(mockLigas[0]);

    // Verificamos que clickear el botón NO expandió la card
    expect(screen.queryByText(/Duración de partidos:/i)).not.toBeInTheDocument();
  });

  it('7. Deshabilita el botón "Unirse" si el club tiene menos de 6 jugadores', () => {
    render(
        <LeaguesList 
          ligas={mockLigas} 
          currentClubId={1}
          onUnirseClick={mockOnUnirseClick}
          cantidadJugadores={5}
        />
    );

    const botonesUnirse = screen.getAllByRole('button', { name: /Unirse/i });
    expect(botonesUnirse.length).toBeGreaterThan(0);
    botonesUnirse.forEach(boton => expect(boton).toBeDisabled());

    // Al estar deshabilitado, el click no dispara el callback
    fireEvent.click(botonesUnirse[0]);
    expect(mockOnUnirseClick).not.toHaveBeenCalled();
  });

  it('8. Habilita el botón "Unirse" si el club tiene 6 o más jugadores', () => {
    render(
        <LeaguesList
          ligas={mockLigas}
          currentClubId={1}
          onUnirseClick={mockOnUnirseClick}
          cantidadJugadores={6}
        />
    );

    const botonUnirse = screen.getAllByRole('button', { name: /Unirse/i })[0];
    expect(botonUnirse).toBeEnabled();

    fireEvent.click(botonUnirse);
    expect(mockOnUnirseClick).toHaveBeenCalledWith(mockLigas[0]);
  });

  it('9. Renderiza el identificador de creador y aplica la clase "es-creador" si el club es el creador', () => {
    // currentClubId = 10 (Coincide con el creador_id de 'Liga Pub')
    render(
      <LeaguesList
        ligas={mockLigas}
        currentClubId={10}
        onUnirseClick={mockOnUnirseClick}
      />
    );

    // Debe existir el badge de Tu Liga
    const badgeTuLiga = screen.getByText(/Tu Liga/i);
    expect(badgeTuLiga).toBeInTheDocument();

    // La card creada por el club debe tener la clase 'es-creador' y contener el badge
    const cardPropia = screen.getByText('Liga Pub').closest('.sett-liga-card');
    expect(cardPropia).toHaveClass('es-creador');
    expect(cardPropia).toContainElement(badgeTuLiga);

    // La card ajena NO debe tener la clase 'es-creador' ni incluir el badge
    const cardAjena = screen.getByText('Liga Priv').closest('.sett-liga-card');
    expect(cardAjena).not.toHaveClass('es-creador');
    expect(cardAjena).not.toHaveTextContent(/Tu Liga/i);
  });
});

describe('Buscador de ligas', () => {
  it('9. Renderiza el input de búsqueda correctamente', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);
    
    expect(screen.getByPlaceholderText('Buscar liga...')).toBeInTheDocument();
  });

  it('10. Filtra la lista de ligas en tiempo real según el texto ingresado', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const inputBusqueda = screen.getByPlaceholderText('Buscar liga...');

    // Escribimos "Pub" en el buscador
    fireEvent.change(inputBusqueda, { target: { value: 'Pub' } });

    expect(screen.getByText('Liga Pub')).toBeInTheDocument();
    expect(screen.queryByText('Liga Priv')).not.toBeInTheDocument();
  });

  it('11. Muestra el mensaje alternativo cuando ningún elemento coincide con la búsqueda', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const inputBusqueda = screen.getByPlaceholderText('Buscar liga...');

    fireEvent.change(inputBusqueda, { target: { value: 'Inexistente' } });

    expect(
      screen.getByText('No se encontraron ligas con el nombre "Inexistente".')
    ).toBeInTheDocument();
    expect(screen.queryByText('Liga Pub')).not.toBeInTheDocument();
    expect(screen.queryByText('Liga Priv')).not.toBeInTheDocument();
  });

  it('12. Filtra correctamente ignorando mayúsculas, minúsculas y espacios en blanco extremos', () => {
    render(<LeaguesList ligas={mockLigas} currentClubId={1} onUnirseClick={mockOnUnirseClick} />);

    const inputBusqueda = screen.getByPlaceholderText('Buscar liga...');

    // Probamos término en minúsculas y con espacios alrededor
    fireEvent.change(inputBusqueda, { target: { value: '   priv   ' } });

    expect(screen.getByText('Liga Priv')).toBeInTheDocument();
    expect(screen.queryByText('Liga Pub')).not.toBeInTheDocument();
  });
});