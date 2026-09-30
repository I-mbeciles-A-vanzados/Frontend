import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import Header from '../../../Containers/Auth/Components/Header.jsx';

describe('Header', () => {
  it('renderiza el título y el botón de LOGIN', () => {
    render(<Header />);

    expect(screen.getByRole('heading', { name: 'REGISTRARSE' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'LOGIN' })).toBeInTheDocument();
  });
});