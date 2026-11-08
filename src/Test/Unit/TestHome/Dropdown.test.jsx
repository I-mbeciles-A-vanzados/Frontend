import { beforeEach, describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Dropdown from '../../../Containers/Home/Components/Dropdown.jsx';

const mockItems = [
  { id: 1, nombre: 'Item 1' },
  { id: 2, nombre: 'Item 2' },
];

const defaultProps = {
  titulo: 'Filtro',
  items: mockItems,
  isOpen: true,
  onClickBoton: vi.fn(),
  className: 'btn-test',
};

const renderDropdown = (overrideProps = {}) =>
  render(<Dropdown {...defaultProps} {...overrideProps} />);

describe('Dropdown Component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('muestra la lista de items cuando isOpen es true', () => {
    renderDropdown({ isOpen: true });

    expect(screen.getByText('Item 1')).toBeInTheDocument();
    expect(screen.getByText('Item 2')).toBeInTheDocument();
  });

  it('no muestra la lista cuando isOpen es false', () => {
    renderDropdown({ isOpen: false });

    expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
  });

  it('muestra "Vacío" cuando la lista de items está vacía y isOpen es true', () => {
    renderDropdown({ items: [] });

    expect(screen.getByText('Vacío')).toBeInTheDocument();
  });

  it('llama a onCrearClick al hacer click en el botón +', () => {
      const handleCrear = vi.fn();
      renderDropdown({ onCrearClick: handleCrear });

      const btnMas = screen.getByText('+');
      fireEvent.click(btnMas);

      expect(handleCrear).toHaveBeenCalledTimes(1);
  });

  it('llama a onClickBoton al hacer click en el botón del título', () => {
    const onClickBoton = vi.fn();
    renderDropdown({ onClickBoton });

    const btnHeader = screen.getByRole('button', { name: 'Filtro' });
    fireEvent.click(btnHeader);

    expect(onClickBoton).toHaveBeenCalledTimes(1);
  });

  it('llama a onCrearClick y detiene la propagación al hacer click en el botón +', () => {
    const onClickBoton = vi.fn();
    const onCrearClick = vi.fn();
    renderDropdown({ onClickBoton, onCrearClick });

    const btnMas = screen.getByText('+');
    fireEvent.click(btnMas);

    expect(onCrearClick).toHaveBeenCalledTimes(1);
    expect(onClickBoton).not.toHaveBeenCalled();
  });

  it('llama a onItemClick al hacer click en un item', () => {
    const handleItemClick = vi.fn();
    renderDropdown({ onItemClick: handleItemClick });

    const item = screen.getByText('Item 1');
    fireEvent.click(item);

    expect(handleItemClick).toHaveBeenCalledTimes(1);
    expect(handleItemClick).toHaveBeenCalledWith(mockItems[0]);
  });

  it('no rompe al hacer click en un item si onItemClick no está definido', () => {
    renderDropdown({ onItemClick: undefined });

    const item = screen.getByText('Item 1');
    expect(() => fireEvent.click(item)).not.toThrow();
  });

  it('muestra items usando nombre_jugador y jugador_id si no existe nombre o id', () => {
    const mockJugadores = [
        { jugador_id: 10, nombre_jugador: 'Jugador 10' }
    ];
    renderDropdown({ items: mockJugadores });

    expect(screen.getByText('Jugador 10')).toBeInTheDocument();
  });

  it('usa el index como key si no hay id ni jugador_id', () => {
      const mockItemsSinId = [
          { nombre: 'Sin ID 1' },
          { nombre: 'Sin ID 2' }
      ];
      renderDropdown({ items: mockItemsSinId });

      expect(screen.getByText('Sin ID 1')).toBeInTheDocument();
      expect(screen.getByText('Sin ID 2')).toBeInTheDocument();
  });

  describe('Modificar Comportamiento', () => {
    it('muestra el botón de editar cuando corresponde', () => {
      const mockComps = [{ comportamiento_id: 101, nombre: 'Ataque', es_default: false }];
      renderDropdown({ items: mockComps, onModificarItemClick: vi.fn() });

      expect(screen.getByText('_🖍')).toBeInTheDocument();
    });

    it('no muestra el botón de editar si es_default es true', () => {
      const mockComps = [{ comportamiento_id: 101, nombre: 'Ataque', es_default: true }];
      renderDropdown({ items: mockComps, onModificarItemClick: vi.fn() });

      expect(screen.queryByText('_🖍')).not.toBeInTheDocument();
    });

    it('llama a onModificarItemClick y detiene la propagación sin activar onItemClick', () => {
      const onModificarItemClick = vi.fn();
      const onItemClick = vi.fn();
      const mockComp = { comportamiento_id: 101, nombre: 'Ataque', es_default: false };

      renderDropdown({
        items: [mockComp],
        onItemClick,
        onModificarItemClick,
      });

      const btnEditar = screen.getByText('_🖍');
      fireEvent.click(btnEditar);

      expect(onModificarItemClick).toHaveBeenCalledTimes(1);
      expect(onModificarItemClick).toHaveBeenCalledWith(mockComp);
      expect(onItemClick).not.toHaveBeenCalled();
    });
  });

  describe('Ver Comportamiento', () => {
    it('muestra el botón ver comportamiento cuando corresponde', () => {
      const mockComps = [{ comportamiento_id: 101, nombre: 'Ataque', es_default: false }];
      renderDropdown({
        items: mockComps,
        isComportamientos: true,
        onVerComportamientoClick: vi.fn(),
      });

      expect(screen.getByText('👁️‍🗨️')).toBeInTheDocument();
    });

    it('no muestra el botón ver comportamiento si isComportamientos es false', () => {
      const mockComps = [{ comportamiento_id: 101, nombre: 'Ataque', es_default: false }];
      renderDropdown({
        items: mockComps,
        isComportamientos: false,
        onVerComportamientoClick: vi.fn(),
      });

      expect(screen.queryByText('👁️‍🗨️')).not.toBeInTheDocument();
    });

    it('no muestra el botón ver comportamiento si este es default', () => {
      const mockComps = [{ comportamiento_id: 101, nombre: 'Ataque', es_default: true }];
      renderDropdown({
        items: mockComps,
        isComportamientos: true,
        onVerComportamientoClick: vi.fn(),
      });

      expect(screen.queryByText('👁️‍🗨️')).not.toBeInTheDocument();
    });

    it('llama a onVerComportamientoClick', () => {
      const onVerComportamientoClick = vi.fn();
      const onItemClick = vi.fn();
      const mockComp = { comportamiento_id: 101, nombre: 'Ataque', es_default: false };

      renderDropdown({
        items: [mockComp],
        isComportamientos: true,
        onItemClick,
        onVerComportamientoClick,
      });

      const btnVer = screen.getByText('👁️‍🗨️');
      fireEvent.click(btnVer);

      expect(onVerComportamientoClick).toHaveBeenCalledTimes(1);
      expect(onVerComportamientoClick).toHaveBeenCalledWith(mockComp);
      expect(onItemClick).not.toHaveBeenCalled();
    });
  });
});