import { describe, it, expect, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import InvitationList from '../../../Containers/Home/Components/InvitationList.jsx';

describe('InvitationList', () => {
    it('muestra el mensaje de "No tienes invitaciones pendientes" y "No has enviado invitaciones" cuando los arrays están vacíos', () => {
        const { rerender } = render(<InvitationList invitacionesRecibidas={[]} invitacionesEnviadas={[]} />);

        expect(screen.getByText('Invitaciones a Amistosos Recibidas')).toBeInTheDocument();
        expect(screen.getByText('No tienes invitaciones pendientes.')).toBeInTheDocument();

        expect(screen.getByText('Invitaciones a Amistosos Enviadas')).toBeInTheDocument();
        expect(screen.getByText('No has enviado invitaciones.')).toBeInTheDocument();

        // Probar con nulo también
        rerender(<InvitationList invitacionesRecibidas={null} invitacionesEnviadas={null} />);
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

        render(<InvitationList invitacionesRecibidas={recibidasMock} invitacionesEnviadas={enviadasMock} />);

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

    it('renderiza las invitaciones con la estructura del endpoint de amistosos pendientes', () => {
        const recibidasMock = [
            {
                amistoso_id: 5,
                tipo: 'AMISTOSO',
                estado: 'PENDIENTE',
                club_creador: { club_id: 30, nombre: 'Racing Club', avatar: 'racing.png' },
                club_invitado: { club_id: 1, nombre: 'Mi Club', avatar: 'mi.png' },
            },
        ];
        const enviadasMock = [
            {
                amistoso_id: 6,
                tipo: 'AMISTOSO',
                estado: 'PENDIENTE',
                club_creador: { club_id: 1, nombre: 'Mi Club', avatar: 'mi.png' },
                club_invitado: { club_id: 20, nombre: 'Independiente', avatar: 'independiente.png' },
            },
        ];

        render(<InvitationList invitacionesRecibidas={recibidasMock} invitacionesEnviadas={enviadasMock} />);

        // Recibidas: se muestra el club creador
        expect(screen.getByText('Racing Club')).toBeInTheDocument();
        expect(screen.getByAltText('Racing Club')).toHaveAttribute('src', 'racing.png');

        // Enviadas: se muestra el club invitado
        expect(screen.getByText('Independiente')).toBeInTheDocument();
        expect(screen.getByAltText('Independiente')).toHaveAttribute('src', 'independiente.png');
        expect(screen.getByText('Invitación en espera')).toBeInTheDocument();

        // El club propio no se muestra como rival
        expect(screen.queryByText('Mi Club')).not.toBeInTheDocument();
    });

    it('al rechazar y aceptar una invitación del endpoint usa su amistoso_id', () => {
        const alRechazar = vi.fn();
        const alAceptar = vi.fn();
        const invitacion = {
            amistoso_id: 5,
            estado: 'PENDIENTE',
            club_creador: { club_id: 30, nombre: 'Racing Club', avatar: 'racing.png' },
            club_invitado: { club_id: 1, nombre: 'Mi Club', avatar: 'mi.png' },
        };

        render(
            <InvitationList
                invitacionesRecibidas={[invitacion]}
                invitacionesEnviadas={[]}
                alRechazar={alRechazar}
                alAceptar={alAceptar}
            />
        );

        fireEvent.click(screen.getByText('Rechazar'));
        expect(alRechazar).toHaveBeenCalledWith(5);

        fireEvent.click(screen.getByText('Aceptar'));
        expect(alAceptar).toHaveBeenCalledWith(invitacion);
    });
});
