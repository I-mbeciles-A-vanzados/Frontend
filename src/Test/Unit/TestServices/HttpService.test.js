import { describe, it, expect, vi, beforeEach } from 'vitest';
import HttpService from '../../../Services/HttpService.js';

// Se hizo este bloque para resolver el problema de que se ejecuta primero el vi.mock
const { mockPost, mockGet } = vi.hoisted(() => ({
  mockPost: vi.fn(),
  mockGet: vi.fn(),
}));

/* 
  * Se mockea axios.
  * Cuando HttpService haga el import axios y llame a axios.create(...), en vez
  del axios real se va a recibir el mock `create()` que devuelve {post: mockPost, get: mockGet}.
  * mockPost es la función que se ejecuta cada vez que HttpService hace un POST.
  * mockGet es la función que se ejecuta cada vez que HttpService hace un GET.
*/
vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ post: mockPost, get: mockGet })),
  },
}));

// Reseteamos los mocks para que cada test no afecte al siguiente.
beforeEach(() => {
  mockPost.mockReset();
  mockGet.mockReset();
});

/*
  ========== TEST ========== 
*/

/*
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
*/

describe('HttpService.obtenerClub', () => {
  it('llama a GET /mis_clubes y retorna los datos del club', async () => {
    const clubEsperado = { nombre: 'Belgrano', logo: 'belgrano.png' };
    mockGet.mockResolvedValue({ data: clubEsperado });

    const result = await HttpService.obtenerClub();

    expect(mockGet).toHaveBeenCalledWith('/mis_clubes');
    expect(result).toEqual(clubEsperado);
  });

  it('propaga el error si el servidor falla', async () => {
    mockGet.mockRejectedValue(new Error('Network Error'));

    await expect(HttpService.obtenerClub()).rejects.toThrow('Network Error');
  });
});

describe('HttpService.obtenerComportamientos', () => {
  it('llama a GET /usuario/comportamientos y retorna la lista', async () => {
    const comportamientosEsperados = [
      { id: 1, nombre: 'Presión alta' },
      { id: 2, nombre: 'Contraataque rápido' },
    ];
    mockGet.mockResolvedValue({ data: comportamientosEsperados });

    const result = await HttpService.obtenerComportamientos();

    expect(mockGet).toHaveBeenCalledWith('/usuario/comportamientos');
    expect(result).toEqual(comportamientosEsperados);
  });

  it('propaga el error si el servidor falla', async () => {
    mockGet.mockRejectedValue(new Error('Network Error'));

    await expect(HttpService.obtenerComportamientos()).rejects.toThrow('Network Error');
  });
});
