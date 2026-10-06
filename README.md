# Frontend

## Instalación

1. Clonar el Repositorio

```bash
git@github.com:I-mbeciles-A-vanzados/Frontend.git
cd Frontend
```

2. Instalar las Dependencias

```bash
npm install
```

## Ejecución del Proyecto

```bash
npm run dev
```

## Estructura del Proyecto

```
Frontend/
├── public/
├── src/
│   ├── Containers/
│   │   ├── Login/
│   │   │   └── Components/
│   │   ├── Home/
│   │   │   └── Components/
│   │   └── FutGame/
│   │       └── Components/
│   ├── Pages/
│   ├── Services/
│   ├── Styles/
│   ├── Test/
│   ├── App.jsx
│   └── main.jsx
├── index.html
├── vite.config.js
├── eslint.config.js
└── package.json
```

### Directorios

| Directorio | Descripción |
|---|---|
| `public/` | Archivos estáticos servidos directamente (imágenes, íconos, etc.) |
| `src/Components/` | Componentes de UI reutilizables |
| `src/Containers/` | Componentes con lógica de negocio y estado, que conectan servicios y componentes de UI |
| `src/Pages/` | Componentes que representan páginas completas/rutas de la aplicación |
| `src/Services/` | Módulos para comunicación con la API |
| `src/Styles/` | Archivos CSS/estilos globales |
| `src/Test/` | Tests unitarios, de integración y E2E del proyecto |

## Tegnologias Usadas

* `React`
  * Librería para construir interfaces de usuario.
* `Vite`
  * Herramienta de desarrollo rápida para React.
* `React Router DOM`
  * Manejo de rutas en la aplicación.
* `axios`
  * Sirve para la comunicación con una API desde el Front.

## Testing

El proyecto cuenta con varios tests organizados en tres niveles:

* Tests Unitarios (Unit): Validan componentes y servicios individuales de forma aislada.
* Tests de Integración (Integration): Verifican la interacción entre múltiples componentes y servicios.
* Tests E2E (End-to-End): Simulan flujos completos de usuario en un navegador real.

### Estructura de Test

```
src/Test/
├── Unit/                    # Tests unitarios de componentes y servicios
├── Integration/             # Tests de integración entre módulos
└── E2E/                     # Tests End-to-End de flujos completos
```

### Instalación de las Dependencias de los Test

Las dependencias de testing ya están incluidas en el package.json. 
Para instalarlas:

```bash
npm install
```

### Comandos para ejecutar los Test

<!-- Poner los Comandos -->