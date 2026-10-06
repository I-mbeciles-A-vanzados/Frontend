import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import InvitacionesList from '../../../Containers/Home/Components/InvitationList.jsx';

describe('InvitacionesList', () => {
    it('muestra el mensaje de "No tienes invitaciones pendientes" y "No has enviado invitaciones" cuando los arrays están vacíos', () => {
        const { rerender } = render(<InvitacionesList invitacionesRecibidas={[]} invitacionesEnviadas={[]} />);
        
        expect(screen.getByText('Invitaciones a Amistosos Recibidas')).toBeInTheDocument();
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();

        expect(screen.getByText('Invitaciones a Amistosos Enviadas')).toBeInTheDocument();
        expect(screen.getByText('No has enviado invitaciones.')).toBeInTheDocument();

        // Probar con nulo también
        rerender(<InvitacionesList invitacionesRecibidas={null} invitacionesEnviadas={null} />);
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();
        expect(screen.getByText('No has enviado invitaciones.')).toBeInTheDocument();
    });

    it('renderiza las listas de invitaciones correctamente', () => {
        const recibidasMock = [
            { partido_id: 1, club_creador_nombre: 'Boca Juniors', club_creador_avatar: 'boca.png' }
        ];
        const enviadasMock = [
            { partido_id: 2, nombre: 'River Plate' } // sin avatar
        ];

        render(<InvitacionesList invitacionesRecibidas={recibidasMock} invitacionesEnviadas={enviadasMock} />);

        // Verifica que no estén los mensajes de vacío
        expect(screen.queryByText('No tienes invitaciones pendientes.')).not.toBeInTheDocument();
        expect(screen.queryByText('No has enviado invitaciones.')).not.toBeInTheDocument();

        // Verifica que los nombres de los equipos están presentes
        expect(screen.getByText('Boca Juniors')).toBeInTheDocument();
        expect(screen.getByText('River Plate')).toBeInTheDocument();

        // Verifica el estado de "Invitación en espera" para las enviadas
        const estadoEnviada = screen.getByText('Invitación en espera');
        expect(estadoEnviada).toBeInTheDocument();

        // Verifica botones de recibidas
        expect(screen.getByText('Aceptar')).toBeInTheDocument();
        expect(screen.getByText('Rechazar')).toBeInTheDocument();

        // Verifica que la imagen del avatar se renderice si existe
        const avatarImg = screen.getByAltText('Boca Juniors');
        expect(avatarImg).toBeInTheDocument();
        expect(avatarImg).toHaveAttribute('src', 'boca.png');

        // River no tiene avatar
        expect(screen.queryByAltText('River Plate')).not.toBeInTheDocument();
    });
});
