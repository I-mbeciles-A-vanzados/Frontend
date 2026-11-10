import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import BehavioursContainer from '../../../Containers/Home/Components/BehavioursContainer.jsx';

vi.mock('../../../Utils/BehavioursGuide.md?raw', () => ({
  default: '# Guía de Comportamientos\nEste es un contenido de prueba.',
}));

vi.mock('/src/Utils/BehavioursGuide.md?raw', () => ({
  default: '# Guía de Comportamientos\nEste es un contenido de prueba.',
}));

vi.mock('react-markdown', () => ({
  default: ({ children }) => <div data-testid="react-markdown-mock">{children}</div>,
}));

describe('BehavioursContainer', () => {
  it('renderiza el contenedor principal con el contenido markdown', () => {
    render(<BehavioursContainer />);

    const markdownWrapper = screen.getByTestId('react-markdown-mock');
    expect(markdownWrapper).toBeInTheDocument();

    expect(markdownWrapper.textContent).toMatch(/Guía/i);
  });

  it('aplica las propiedades de estilo CSS esperadas en el contenedor principal', () => {
    const { container } = render(<BehavioursContainer />);
    
    const contenedor = container.firstChild;

    expect(contenedor).toHaveClass('contenedor-guia');
    expect(contenedor).toHaveStyle({
      maxWidth: '900px',
      margin: '0 auto',
      padding: '30px',
      color: 'rgb(255, 255, 255)',
      lineHeight: '1.6',
    });
  });
});