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