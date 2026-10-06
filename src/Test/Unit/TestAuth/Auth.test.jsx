import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Auth from '../../../Pages/Auth.jsx';
import { MemoryRouter } from 'react-router-dom';

/*
  * Se mockea AuthContainer para aislar el componente Auth.
  * Así el test no depende de la lógica interna del container.
*/

vi.mock('../../../Containers/Autn/AuthContainer.jsx', () => ({
    default: () => <div data-testid="auth-container">AuthContainer</div>,
}));

/*
  ========== TEST ==========
*/

describe('Auth', () => {
  it('renderiza AuthContainer', () => {
    <MemoryRouter>
      <Auth />
    </MemoryRouter>
  });
});