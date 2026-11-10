import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import BehavioursGuide from '../../../Pages/BehavioursGuide.jsx';

/*
  * Se mockea HomeContainer para aislar el componente Home.
  * Así el test no depende de la lógica interna del container.
*/
vi.mock('../../../Containers/Home/Components/BehavioursGuide.jsx', () => ({
    default: () => <div data-testid="behaviours-guide">BehavioursGuide</div>,
}));

/*
  ========== TEST ==========
*/

describe('BehavioursGuide', () => {
    it('renderiza BehavioursGuide', () => {
    const { container } = render(<BehavioursGuide />);
    expect(container.querySelector('.contenedor-guia')).toBeInTheDocument();
  });
});
