import { beforeEach, describe, expect, it, vi } from 'vitest';
import HttpService from '../../../Services/HttpService.js';

// Se hizo este bloque para resolver el problema de que se ejecuta primero el vi.mock
const { mockPost, mockGet, mockDelete, mockPut } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockGet: vi.fn(),
  mockDelete: vi.fn(),
  mockPut: vi.fn(),
}));

/* 
 * Se mockea axios.
 * Cuando HttpService haga el import axios y llame a axios.create(...), en vez
   del axios real se va a recibir el mock `create()` que devuelve {post: mockPost}.
 * mockPost es la función que se ejecuta cada vez que HttpService hace un Post.
*/

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ post: mockPost, get: mockGet, delete: mockDelete, put: mockPut })),
  },
}));

// Reseteamos los mocks para que cada test no afecte al siguiente.
beforeEach(() => {
  mockPost.mockReset();
  mockGet.mockReset();
  mockDelete.mockReset();
  mockPut.mockReset();
  localStorage.clear();
});

/*
  ========== TEST: AUTENTICACIÓN ========== 
*/
describe('HttpService.registrarUsuario', () => {
  it('envía los datos de registro formateados correctamente', async () => {
    const respuestaMock = { id: 1, usuario: 'Juan', email: 'juan@test.com' };
    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.registrarUsuario('Juan', '123456', 'juan@test.com');

    expect(mockPost).toHaveBeenCalledWith('/usuario/registrar', {
      nombre: 'Juan',
      contrasena: '123456',
      email: 'juan@test.com',
    });
    expect(result).toEqual(respuestaMock);
  });
});

describe('HttpService.login', () => {
  it('realiza el login enviando correo y contraseña', async () => {
    const respuestaMock = { token: 'jwt-token-fake' };
    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.login('juan@test.com', '123456');

    expect(mockPost).toHaveBeenCalledWith('/usuario/iniciar-sesion', {
      email: 'juan@test.com',
      contrasena: '123456',
    });
    expect(result).toEqual(respuestaMock);
  });
});

/*
  ========== TEST: CLUBES ========== 
*/
describe('HttpService.registrarClub', () => {
  it('envía el token en los headers al registrar un club', async () => {
    const token = 'fake-auth-token';
    const respuestaMock = { id: 10, nombre: 'Mi Club', escudo: 'escudo1.png' };
    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.registrarClub('Mi Club', 'escudo1.png', token);

    expect(mockPost).toHaveBeenCalledWith(
      '/club/',
      { nombre_club: 'Mi Club', avatar: 'escudo1.png' },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });
});

describe('HttpService.obtenerClub', () => {
  it('llama a GET /mis_clubes y retorna los datos del club enviando el token', async () => {
    const clubEsperado = { nombre: 'Belgrano', logo: 'belgrano.png' };
    const token = 'fake-token-123';
    mockGet.mockResolvedValue({ data: clubEsperado });

    const result = await HttpService.obtenerClub(token);

    expect(mockGet).toHaveBeenCalledWith(
      '/mis_clubes',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(clubEsperado);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'fake-token-123';
    mockGet.mockRejectedValue(new Error('Network Error'));

    await expect(HttpService.obtenerClub(token)).rejects.toThrow('Network Error');
  });
});

describe('HttpService.obtenerListaClubes', () => {
  it('llama a GET /clubes y retorna la lista de clubes existentes', async () => {
    const clubesEsperados = [
      { id: 1, nombre: 'Club A', logo: 'logoA.png' },
      { id: 2, nombre: 'Club B', logo: 'logoB.png' },
    ];
    const token = 'fake-token-listaclubes';
    mockGet.mockResolvedValue({ data: clubesEsperados });

    const result = await HttpService.obtenerListaClubes(token);

    expect(mockGet).toHaveBeenCalledWith(
      '/clubes',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(clubesEsperados);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'fake-token-listaclubes';
    mockGet.mockRejectedValue(new Error('Error al obtener la lista de clubes'));

    await expect(HttpService.obtenerListaClubes(token)).rejects.toThrow(
      'Error al obtener la lista de clubes'
    );
  });
});

describe('HttpService.obtenerRanking', () => {
  it('llama a GET /ranking y retorna el ranking de clubes', async () => {
    const rankingEsperado = {
      clubs: [
        {
          club_id: 1,
          nombre: 'Belgrano',
          avatar: 'belgrano.png',
          puntos: 10,
          goles_a_favor: 5,
          goles_en_contra: 2,
          diferencia_de_goles: 3
        },
        {
          club_id: 2,
          nombre: 'Talleres',
          avatar: 't.png',
          puntos: 0,
          goles_a_favor: 0,
          goles_en_contra: 0,
          diferencia_de_goles: 0
        }
      ]
    };
    const token = 'fake-token-ranking';
    mockGet.mockResolvedValue({ data: rankingEsperado });

    const result = await HttpService.obtenerRanking(token);

    expect(mockGet).toHaveBeenCalledWith(
      '/ranking',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(rankingEsperado);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'fake-token-ranking';
    mockGet.mockRejectedValue(new Error('Error al obtener el ranking'));

    await expect(HttpService.obtenerRanking(token)).rejects.toThrow(
      'Error al obtener el ranking'
    );
  });
});

//COMPORTAMIENTOS
describe('HttpService.obtenerComportamientos', () => {
  it('llama a GET /usuario/comportamientos y retorna la lista enviando el token', async () => {
    const comportamientosEsperados = [
      { id: 1, nombre: 'Presión alta' },
      { id: 2, nombre: 'Contraataque rápido' },
    ];
    const token = 'fake-token-456';
    mockGet.mockResolvedValue({ data: comportamientosEsperados });

    const result = await HttpService.obtenerComportamientos(token);

    expect(mockGet).toHaveBeenCalledWith(
      '/usuario/comportamientos',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(comportamientosEsperados);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'fake-token-456';
    mockGet.mockRejectedValue(new Error('Network Error'));

    await expect(HttpService.obtenerComportamientos(token)).rejects.toThrow('Network Error');
  });
});

describe('HttpService.crearComportamiento', () => {
  it('llama a POST /usuario/comportamientos con nombre, código y token', async () => {
    const token = 'fake-token-comportamiento';
    const respuestaMock = {
      id_comportamiento: 7,
      nombre_comportamiento: 'Presión alta',
      codigo_python: 'def comportamiento():\n    pass',
    };
    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.crearComportamiento(
      'Presión alta',
      'def comportamiento():\n    pass',
      token
    );

    expect(mockPost).toHaveBeenCalledWith(
      '/usuario/comportamientos',
      {
        nombre_comportamiento: 'Presión alta',
        codigo_python: 'def comportamiento():\n    pass',
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'fake-token-comportamiento';
    mockPost.mockRejectedValue(new Error('Network Error'));

    await expect(
      HttpService.crearComportamiento('Presión alta', 'x', token)
    ).rejects.toThrow('Network Error');
  });
});

describe('HttpService.eliminarComportamiento', () => {
  it('llama a DELETE /usuario/comportamientos/:id con token y retorna la respuesta', async () => {
    const token = 'token-eliminar';
    const respuestaMock = { mensaje: 'Comportamiento eliminado exitosamente' };
    mockDelete.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.eliminarComportamiento(10, token);

    expect(mockDelete).toHaveBeenCalledWith(
      '/usuario/comportamientos/10',
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el servidor falla', async () => {
    mockDelete.mockRejectedValue(new Error('Network Error'));

    await expect(
      HttpService.eliminarComportamiento(10, 'token')
    ).rejects.toThrow('Network Error');
  });
});

describe('HttpService.probarComportamiento', () => {
  it('llama a POST /usuario/comportamientos/:id/prueba con token y retorna prueba_id', async () => {
    const token = 'token';
    const comportamientoId = 10;
    const respuestaMock = { prueba_id: -1 };

    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.probarComportamiento(token, comportamientoId);

    expect(mockPost).toHaveBeenCalledWith(
      '/usuario/comportamientos/10/prueba',
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toBe(-1);
  });

  it('propaga el error si el servidor falla', async () => {
    const token = 'token';
    mockPost.mockRejectedValue(new Error('Network Error'));

    await expect(
      HttpService.probarComportamiento(token, 10)
    ).rejects.toThrow('Network Error');
  });
});

//JUGADORES
describe('HttpService.obtenerJugadores', () => {
  it('llama a GET /club/:id/jugadores y retorna la lista enviando el token', async () => {
    const jugadoresEsperados = [
      { id: 1, nombre: 'Jugador 1' },
      { id: 2, nombre: 'Jugador 2' },
    ];
    const token = 'fake-token-789';
    const clubId = 5;
    mockGet.mockResolvedValue({ data: jugadoresEsperados });

    const result = await HttpService.obtenerJugadores(clubId, token);

    expect(mockGet).toHaveBeenCalledWith(
      `/club/${clubId}/jugadores`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(jugadoresEsperados);
  });
});

describe('HttpService.crearJugador', () => {
  it('llama a POST /club/:id/jugadores y retorna el jugador creado usando token del parámetro', async () => {
    const jugadorData = { nombre_jugador: 'Nuevo Jugador', dorsal: 10 };
    const jugadorCreado = { id: 1, ...jugadorData };
    const token = 'fake-token-789';
    const clubId = 5;
    
    mockPost.mockResolvedValue({ data: jugadorCreado });

    const result = await HttpService.crearJugador(clubId, jugadorData, token);

    expect(mockPost).toHaveBeenCalledWith(
      `/club/${clubId}/jugadores`,
      jugadorData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(jugadorCreado);
  });

  it('usa el token de localStorage si no se proporciona como parámetro', async () => {
    const jugadorData = { nombre_jugador: 'Otro Jugador', dorsal: 7 };
    const jugadorCreado = { id: 2, ...jugadorData };
    const clubId = 5;

    // Configuramos el token en localStorage
    localStorage.setItem('token', 'token-del-storage');

    mockPost.mockResolvedValue({ data: jugadorCreado });

    const result = await HttpService.crearJugador(clubId, jugadorData);

    expect(mockPost).toHaveBeenCalledWith(
      `/club/${clubId}/jugadores`,
      jugadorData,
      { headers: { Authorization: `Bearer token-del-storage` } }
    );
    expect(result).toEqual(jugadorCreado);

    // Limpieza
    localStorage.removeItem('token');
  });
});

/*
  ========== TEST: LIGA ==========
*/

describe('HttpService.crearLiga', () => {
  it('envía los datos de la liga a POST /Ligas con el token en headers', async () => {
    const token = 'fake-token-liga';

    const ligaData = {
      nombre_liga: 'Chiqui Tapia Boton',
      duracion_partido: '20',
      min_equipos: '3',
      max_equipos: '8',
      privada: true,
      club_id: 1,
      contrasena: '1234',
      seleccion: {
        titulares: [
          { id_jugador: 1, id_comportamiento: 101 },
          { id_jugador: 2, id_comportamiento: 102 },
          { id_jugador: 3, id_comportamiento: 103 },
        ],
        suplentes: [
          { id_jugador: 4 },
          { id_jugador: 5 },
          { id_jugador: 6 },
        ],
      },
    };

    const respuestaMock = { liga_id: 99, mensaje: 'Liga creada' };

    // Mockeamos la respuesta de axios.post para que devuelva la respuesta esperada
    mockPost.mockResolvedValue({ data: respuestaMock });

    // Llamamos a la función crearLiga
    const result = await HttpService.crearLiga(ligaData, token);

    // Verificamos que axios.post fue llamado con la URL correcta, los datos de la liga y los headers con el token
    expect(mockPost).toHaveBeenCalledWith(
      '/Ligas',
      ligaData,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    // Verificamos que el resultado de la función sea igual a la respuesta mockeada
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el servidor falla al crear la liga', async () => {
    const token = 'fake-token-liga';
    const ligaData = { nombre_liga: 'Chiqui Tapia Boton' };

    // Mockeamos la respuesta de axios.post para que devuelva un error
    mockPost.mockRejectedValue(new Error('Error al crear liga'));

    // Verificamos que la función crearLiga lance un error al fallar la petición
    await expect(HttpService.crearLiga(ligaData, token)).rejects.toThrow('Error al crear liga');
  });
});

describe('HttpService.unirseLiga', () => {
  it('envía PUT a /Liga/{id}/unirse con los datos y el header Authorization', async () => {
    const respuestaMock = { mensaje: 'Club unido a la liga' };
    mockPut.mockResolvedValue({ data: respuestaMock });

    const datos = {
      club_id: 7,
      seleccion: 
        {
          titulares: [
            { id_jugador: 1, id_comportamiento: 101 }
          ],
          suplentes: [] 
        },
    };
    const result = await HttpService.unirseLiga(5, datos, 'fake-token');

    // Verificamos que se haya llamado a axios.put con la URL correcta, los datos y el header Authorization
    expect(mockPut).toHaveBeenCalledWith(
      '/Liga/5/unirse',
      datos,
      { headers: { Authorization: 'Bearer fake-token' } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error del backend cuando la solicitud falla', async () => {
    const errorMock = { response: { status: 403 } };
    mockPut.mockRejectedValue(errorMock);

    await expect(HttpService.unirseLiga(5, {}, 'fake-token')).rejects.toEqual(errorMock);
  });
});

describe('HttpService.abandonarLiga', () => {
  it('envía DELETE a /ligas/{ligaId}/{clubId} enviando el token en headers', async () => {
    const token = 'fake-token-abandonar';
    const ligaId = 10;
    const clubId = 7;
    const respuestaMock = { mensaje: 'Club abandonó la liga correctamente' };

    mockDelete.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.abandonarLiga(ligaId, clubId, token);

    expect(mockDelete).toHaveBeenCalledWith(
      `/ligas/${ligaId}/${clubId}`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si falla la solicitud para abandonar la liga', async () => {
    const token = 'fake-token-abandonar';
    mockDelete.mockRejectedValue(new Error('Error al abandonar liga'));

    await expect(HttpService.abandonarLiga(10, 7, token)).rejects.toThrow('Error al abandonar liga');
  });
});

describe('HttpService.cancelarLiga', () => {
  it('pega a POST /ligas/{ligaId}/cancelar con el token en headers y retorna los datos', async () => {
    const token = 'fake-token-cancelar';
    const ligaId = 10;
    const respuestaMock = { mensaje: 'liga_cancelada' };

    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.cancelarLiga(ligaId, token);

    expect(mockPost).toHaveBeenCalledWith(
      `/ligas/${ligaId}/cancelar`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si falla la solicitud para cancelar la liga', async () => {
    const token = 'fake-token-cancelar';
    mockPost.mockRejectedValue(new Error('Error al cancelar la liga'));

    await expect(HttpService.cancelarLiga(10, token)).rejects.toThrow('Error al cancelar la liga');
  });
});

describe('HttpService.obtenerClubesLiga', () => {
  it('pega a GET /ligas/{ligaId}/clubes con el token en headers y retorna la lista de clubes', async () => {
    const token = 'token';
    const ligaId = '123';
    const respuestaMock = {
      clubes_liga: [
        { id: 1, nombre: 'Boca Juniors', avatar: 'boca.png' },
        { id: 2, nombre: 'River Plate', avatar: 'river.png' },
      ],
    };

    // Mockeamos la respuesta de axios.get
    mockGet.mockResolvedValue({ data: respuestaMock });

    // Llamamos a la función
    const result = await HttpService.obtenerClubesLiga(token, ligaId);

    // Verificamos URL, headers y resultado
    expect(mockGet).toHaveBeenCalledWith(
      `/ligas/${ligaId}/clubes`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si la solicitud al backend falla', async () => {
    const token = 'token';
    const ligaId = '123';
    const errorMock = new Error('Error al obtener los clubes de la liga');

    mockGet.mockRejectedValue(errorMock);

    await expect(HttpService.obtenerClubesLiga(token, ligaId)).rejects.toThrow(
      'Error al obtener los clubes de la liga'
    );
  });
});

describe('HttpService.cambiarAlineacion', () => {
  it('envía PUT a /liga/{ligaId}/{clubId}/alineacion con los datos y el token en headers', async () => {
    const token = 'fake-token-alineacion';
    const ligaId = 4;
    const clubId = 12;
    const datosAlineacion = {
      titulares: [{ id_jugador: 1, id_comportamiento: 10 }],
      suplentes: [{ id_jugador: 2 }],
    };
    const respuestaMock = { mensaje: 'Alineación modificada con éxito' };

    mockPut.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.cambiarAlineacion(ligaId, clubId, datosAlineacion, token);

    expect(mockPut).toHaveBeenCalledWith(
      `/liga/${ligaId}/${clubId}/alineacion`,
      datosAlineacion,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

    it('propaga el error si el backend falla al cambiar la alineación', async () => {
    const token = 'fake-token-alineacion';
    mockPut.mockRejectedValue(new Error('Error al modificar la alineación'));

    await expect(
      HttpService.cambiarAlineacion(4, 12, {}, token)
    ).rejects.toThrow('Error al modificar la alineación');
  });
});

describe('HttpService.obtenerFixture', () => {
  it('pega a GET /ligas/{ligaId}/fixture con el token en headers y retorna el fixture', async () => {
    const token = 'token';
    const ligaId = '123';
    const respuestaMock = {
      liga_id: 123,
      fechas: [
        {
          numero_fecha: 1,
          partidos: [
            { partido_id: 10, club_creador_id: 1, club_invitado_id: 2, estado: 'PENDIENTE' },
          ],
        },
      ],
    };

    mockGet.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.obtenerFixture(ligaId, token);

    expect(mockGet).toHaveBeenCalledWith(
      `/ligas/${ligaId}/fixture`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si la solicitud al backend falla', async () => {
    const errorMock = new Error('Error al obtener el fixture');

    mockGet.mockRejectedValue(errorMock);

    await expect(HttpService.obtenerFixture('123', 'token')).rejects.toThrow(
      'Error al obtener el fixture'
    );
  });
});

describe('HttpService.iniciarLiga', () => {
  it('pega a PUT /ligas/{ligaId}/iniciar con el token en headers', async () => {
    const token = 'token';
    const ligaId = '123';
    const respuestaMock = { message: 'Liga iniciada' };

    mockPut.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.iniciarLiga(ligaId, token);

    expect(mockPut).toHaveBeenCalledWith(
      `/ligas/${ligaId}/iniciar`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });
});

describe('HttpService.cancelarLiga', () => {
  it('pega a POST /ligas/{ligaId}/cancelar con el token en headers y retorna los datos', async () => {
    const token = 'fake-token-cancelar';
    const ligaId = 10;
    const respuestaMock = { mensaje: 'liga_cancelada' };

    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.cancelarLiga(ligaId, token);

    expect(mockPost).toHaveBeenCalledWith(
      `/ligas/${ligaId}/cancelar`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si falla la solicitud para cancelar la liga', async () => {
    const token = 'fake-token-cancelar';
    const errorMock = new Error('Error al cancelar la liga');

    mockPost.mockRejectedValue(errorMock);

    await expect(HttpService.cancelarLiga(10, token)).rejects.toThrow('Error al cancelar la liga');
  });
});

/*
  ========== TEST: PARTIDO ==========
*/
describe('HttpService.crearPartidoAmistoso', () => {
  it('envía el id del club invitado, titulares y suplentes correctamente', async () => {
    const token = 'fake-token-amistoso';
    const idCreador = 15;
    const idInvitado = 42;
    const titulares = [1, 2, 3];
    const suplentes = [4, 5, 6];
    const respuestaMock = { id: 10, estado: 'pendiente' };

    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.crearPartidoAmistoso(idCreador, idInvitado, titulares, suplentes, token);

    expect(mockPost).toHaveBeenCalledWith(
      '/amistoso/invitar',
      { id_creador: idCreador, id_invitado: idInvitado, seleccion: { titulares, suplentes } },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el servidor falla al crear el amistoso', async () => {
    const token = 'fake-token-amistoso';
    mockPost.mockRejectedValue(new Error('Error al crear amistoso'));

    await expect(
      HttpService.crearPartidoAmistoso(99, [1, 2, 3], [4, 5, 6], token)
    ).rejects.toThrow('Error al crear amistoso');
  });
});

describe('HttpService.rechazarInvitacion', () => {
  it('llama a DELETE /amistoso/:partidoId/rechazar y retorna los datos enviando el token', async () => {
    const token = 'fake-token-rechazar';
    const partidoId = 15;
    const respuestaMock = { mensaje: 'Invitación rechazada' };

    mockDelete.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.rechazarInvitacion(partidoId, token);

    expect(mockDelete).toHaveBeenCalledWith(
      `/amistoso/${partidoId}/rechazar`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });
});

describe('HttpService.aceptarInvitacion', () => {
  it('llama a POST /amistoso/:partidoId/unirse y retorna los datos enviando el token', async () => {
    const token = 'fake-token-aceptar';
    const partidoId = 42;
    const titulares = [1, 2, 3];
    const suplentes = [4, 5, 6];
    const respuestaMock = { mensaje: 'Invitación aceptada' };

    mockPost.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.aceptarInvitacion(partidoId, titulares, suplentes, token);

    expect(mockPost).toHaveBeenCalledWith(
      `/amistoso/${partidoId}/unirse`,
      { titulares, suplentes },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });
});

describe('HttpService.obtenerAmistososPendientes', () => {
  it('llama a GET /amistosos/:clubId/pendientes enviando el token y retorna enviadas y recibidas', async () => {
    const token = 'fake-token-pendientes';
    const clubId = 10;
    const respuestaMock = {
      enviadas: [
        {
          amistoso_id: 1,
          tipo: 'AMISTOSO',
          estado: 'PENDIENTE',
          club_creador: { club_id: 10, nombre: 'Mi Club', avatar: 'mi.png' },
          club_invitado: { club_id: 20, nombre: 'Rival', avatar: 'rival.png' },
        },
      ],
      recibidas: [],
    };

    mockGet.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.obtenerAmistososPendientes(clubId, token);

    expect(mockGet).toHaveBeenCalledWith(
      `/amistosos/${clubId}/pendientes`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it.each([403, 404])('propaga el error si el servidor responde %s', async (status) => {
    const errorMock = { response: { status } };
    mockGet.mockRejectedValue(errorMock);

    await expect(
      HttpService.obtenerAmistososPendientes(10, 'fake-token-pendientes')
    ).rejects.toEqual(errorMock);
  });
});

describe('HttpService.modificarComportamientoPartido', () => {
  it('hace PUT a /partidos/{id}/cambiar_comportamiento con jugador y comportamiento', async () => {
    const respuestaMock = { jugador_id: 5, comportamiento_id: 3 };
    mockPut.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.modificarComportamientoPartido(10, 5, 3, 'token123');

    expect(mockPut).toHaveBeenCalledWith(
      '/partidos/10/cambiar_comportamiento',
      { jugador: 5, comportamiento: 3 },
      { headers: { Authorization: 'Bearer token123' } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el backend rechaza el cambio', async () => {
    mockPut.mockRejectedValue(new Error('409'));

    await expect(
      HttpService.modificarComportamientoPartido(10, 5, 3, 'token123')
    ).rejects.toThrow('409');
  });
});

describe('HttpService.pedirCambio', () => {
  it('envía PUT a /partidos/{partidoId}/cambio con titular, suplente y token en headers', async () => {
    const token = 'fake-token-cambio';
    const partidoId = 12;
    const titularId = 10;
    const suplenteId = 18;
    const respuestaMock = { mensaje: 'Cambio solicitado correctamente' };

    mockPut.mockResolvedValue({ data: respuestaMock });

    const result = await HttpService.pedirCambio(token, partidoId, titularId, suplenteId);

    expect(mockPut).toHaveBeenCalledWith(
      `/partidos/${partidoId}/cambio`,
      {
        titular: titularId,
        suplente: suplenteId,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    expect(result).toEqual(respuestaMock);
  });

  it('propaga el error si el backend falla al solicitar el cambio', async () => {
    const errorMock = new Error('Error al procesar el cambio');
    mockPut.mockRejectedValue(errorMock);

    await expect(
      HttpService.pedirCambio('fake-token-cambio', 12, 10, 18)
    ).rejects.toThrow('Error al procesar el cambio');
  });
});