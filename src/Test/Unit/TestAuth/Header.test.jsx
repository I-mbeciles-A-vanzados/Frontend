import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import Header from '../../../Containers/Auth/Components/Header.jsx';

describe('Header Component', () => {
  it('debe renderizar el título "REGISTRARSE" y el botón "LOGIN"', () => {
    render(<Header />);

    expect(screen.getByRole('heading', { name: /registrarse/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /login/i })).toBeInTheDocument();
  });
});