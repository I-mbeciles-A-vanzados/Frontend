import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Dropdown from '../../../Containers/Home/Components/Dropdown.jsx';

describe('Dropdown Component', () => {
    const mockItems = [
        { id: 1, nombre: 'Item 1' },
        { id: 2, nombre: 'Item 2' }
    ];

    it('muestra la lista de items cuando isOpen es true', () => {
        render(<Dropdown title="Filtro" items={mockItems} isOpen={true} onClickBoton={() => { }} className="btn-test" />);

        expect(screen.getByText('Item 1')).toBeInTheDocument();
        expect(screen.getByText('Item 2')).toBeInTheDocument();
    });

    it('no muestra la lista cuando isOpen es false', () => {
        render(<Dropdown title="Filtro" items={mockItems} isOpen={false} onClickBoton={() => { }} className="btn-test" />);

        expect(screen.queryByText('Item 1')).not.toBeInTheDocument();
    });

    it('muestra "Vacío" cuando la lista de items está vacía y isOpen es true', () => {
        render(<Dropdown title="Filtro" items={[]} isOpen={true} onClickBoton={() => { }} className="btn-test" />);

        expect(screen.getByText('Vacío')).toBeInTheDocument();
    });

    it('llama a onCrearClick al hacer click en el botón +', () => {
        const handleCrear = vi.fn();
        render(<Dropdown title="Filtro" items={mockItems} isOpen={true} onCrearClick={handleCrear} className="btn-test" />);

        const btnMas = screen.getByText('+');
        fireEvent.click(btnMas);

        expect(handleCrear).toHaveBeenCalledTimes(1);
    });

    it('llama a onItemClick al hacer click en un item', () => {
        const handleItemClick = vi.fn();
        render(<Dropdown title="Filtro" items={mockItems} isOpen={true} onItemClick={handleItemClick} className="btn-test" />);

        const item = screen.getByText('Item 1');
        fireEvent.click(item);

        expect(handleItemClick).toHaveBeenCalledTimes(1);
        expect(handleItemClick).toHaveBeenCalledWith(mockItems[0]);
    });

    it('no rompe al hacer click en un item si onItemClick no está definido', () => {
        render(<Dropdown title="Filtro" items={mockItems} isOpen={true} className="btn-test" />);

        const item = screen.getByText('Item 1');
        expect(() => fireEvent.click(item)).not.toThrow();
    });

    it('muestra items usando nombre_jugador y jugador_id si no existe nombre o id', () => {
        const mockJugadores = [
            { jugador_id: 10, nombre_jugador: 'Jugador 10' }
        ];
        render(<Dropdown title="Jugadores" items={mockJugadores} isOpen={true} />);

        expect(screen.getByText('Jugador 10')).toBeInTheDocument();
    });

    it('usa el index como key si no hay id ni jugador_id', () => {
        const mockItemsSinId = [
            { nombre: 'Sin ID 1' },
            { nombre: 'Sin ID 2' }
        ];
        render(<Dropdown title="Sin ID" items={mockItemsSinId} isOpen={true} />);

        expect(screen.getByText('Sin ID 1')).toBeInTheDocument();
        expect(screen.getByText('Sin ID 2')).toBeInTheDocument();
    });
});
