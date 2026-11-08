import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { createRef } from 'react';
import Cancha from '../../../Containers/FutGame/Components/Cancha.jsx';

describe('Cancha Component', () => {
  it('renderiza el contenedor principal, background y las marcas SVG de la cancha', () => {
    const { container } = render(<Cancha canvasJugadoresRef={{ current: null }} />);

    expect(container.querySelector('.sett-pitch-wrapper')).toBeInTheDocument();
    expect(container.querySelector('.sett-pitch-bg')).toBeInTheDocument();
    expect(container.querySelector('.sett-pitch-svg')).toBeInTheDocument();
  });

  it('renderiza el canvas con el aria-label y las dimensiones especificadas', () => {
    render(<Cancha canvasJugadoresRef={{ current: null }} />);

    const canvas = screen.getByLabelText('Animación del partido');
    expect(canvas).toBeInTheDocument();
    expect(canvas.tagName).toBe('CANVAS');
    expect(canvas).toHaveAttribute('width', '800');
    expect(canvas).toHaveAttribute('height', '550');
  });

  it('asigna correctamente la referencia canvasJugadoresRef al canvas', () => {
    const ref = createRef();
    render(<Cancha canvasJugadoresRef={ref} />);

    const canvas = screen.getByLabelText('Animación del partido');
    expect(ref.current).toBe(canvas);
  });
});