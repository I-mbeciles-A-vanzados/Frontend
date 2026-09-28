import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import Home from '../../../Pages/Home.jsx';

/*
  * Se mockea HomeContainer para aislar el componente Home.
  * Así el test no depende de la lógica interna del container.
*/
vi.mock('../../../Containers/Home/HomeContainer.jsx', () => ({
    default: () => <div data-testid="home-container">HomeContainer</div>,
}));

/*
  ========== TEST ==========
*/

describe('Home', () => {
    it('renderiza HomeContainer', () => {
        render(<Home />);
        expect(screen.getByTestId('home-container')).toBeInTheDocument();
    });
});
