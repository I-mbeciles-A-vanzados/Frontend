import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import InvitacionesList from '../../../Containers/Home/Components/InvitationList.jsx';

describe('InvitacionesList', () => {
    it('muestra el mensaje de "No tienes invitaciones pendientes" cuando el array está vacío o nulo', () => {
        const { rerender } = render(<InvitacionesList invitaciones={[]} />);
        
        expect(screen.getByText('Invitaciones a Amistosos Enviadas')).toBeInTheDocument();
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();

        // Probar con nulo también
        rerender(<InvitacionesList invitaciones={null} />);
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();
    });

    it('renderiza la lista de invitaciones correctamente', () => {
        const invitacionesMock = [
            { partido_id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
            { partido_id: 2, nombre: 'River Plate' } // sin avatar
        ];

        render(<InvitacionesList invitaciones={invitacionesMock} />);

        // Verifica que no esté el mensaje de vacío
        expect(screen.queryByText('No tienes invitaciones pendientes.')).not.toBeInTheDocument();

        // Verifica que los nombres de los equipos están presentes
        expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
        expect(screen.getByText('River Plate')).toBeInTheDocument();

        // Verifica que el estado de "Invitación en espera" esté para cada uno
        const estados = screen.getAllByText('Invitación en espera');
        expect(estados.length).toBe(2);

        // Verifica que la imagen del avatar se renderice si existe
        const avatarImg = screen.getByAltText('Boca Juniors');
        expect(avatarImg).toBeInTheDocument();
        expect(avatarImg).toHaveAttribute('src', 'boca.png');

        // River no tiene avatar, así que solo debería haber 1 imagen (o 0 con alt River)
        expect(screen.queryByAltText('River Plate')).not.toBeInTheDocument();
        // Si no tiene nombre y tampoco avatar, el alt por defecto es 'Logo', pero 'River Plate' tiene nombre
    });
});
