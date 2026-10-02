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
});
