import { describe, it, expect, vi, beforeEach } from 'vitest';
import HttpService from '../../Services/HttpService.js';

// Se hizo este bloque para resolver el problema de que se ejecuta primero el vi.mock
const { mockPost } = vi.hoisted(() => ({
  mockPost: vi.fn(),
}));

/* 
  * Se mockea axios.
  * Cuando HttpService haga el import axios y llame a axios.create(...), en vez
  del axios real se va a recibir el mock `create()` que devuelve {post: mockPost}.
  * mockPost es la función que se ejecuta cada vez que HttpService hace un Post.
*/
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ post: mockPost })),
  },
}));

// Reseteamos el mock para que cada test no afecte al siguiente.
beforeEach(() => {
  mockPost.mockReset();
});

/*
  ========== TEST ========== 
*/

describe('HttpService.crearLiga', () => {
  it('crea una liga pública con los datos correctos y retorna la respuesta', async () => {
    const ligaData = {
      nombre_liga: 'Liga Futbot',
      duracion_partido: 90,
      min_equipos: 2,
      max_equipos: 8,
      privada: false,
    };

    // respuestaServidor tiene el id + los datos de la liga
    const respuestaServidor = { id: 1, ...ligaData };

    mockPost.mockResolvedValue({ data: respuestaServidor });

    const result = await HttpService.crearLiga(ligaData);

    expect(mockPost).toHaveBeenCalledWith('/ligas', ligaData);
    expect(result).toEqual(respuestaServidor);
  });

  it('crea una liga privada enviando la contraseña', async () => {
    const ligaData = {
      nombre_liga: 'Liga Secreta',
      duracion_partido: 60,
      min_equipos: 4,
      max_equipos: 16,
      privada: true,
      contrasena: 'abc123',
    };
    const respuestaServidor = { id: 2, ...ligaData };

    mockPost.mockResolvedValue({ data: respuestaServidor });

    const result = await HttpService.crearLiga(ligaData);

    expect(mockPost).toHaveBeenCalledWith('/ligas', ligaData);
    expect(result).toEqual(respuestaServidor);
  });

  it('propaga el error si el servidor falla', async () => {
    const ligaData = {
      nombre_liga: 'Liga Error',
      duracion_partido: 90,
      min_equipos: 2,
      max_equipos: 8,
      privada: false,
    };
    mockPost.mockRejectedValue(new Error('Network Error'));

    await expect(HttpService.crearLiga(ligaData)).rejects.toThrow('Network Error');
  });
});

