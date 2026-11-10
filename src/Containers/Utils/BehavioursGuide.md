# Guía para crear el comportamiento de tu jugador

¡Bienvenido! En esta guía vas a aprender a escribir el código que decide qué
hace tu jugador en cada turno. No necesitas conocer todo Python: el juego acepta
un subconjunto pequeño del lenguaje, pensado para combinar sensores, decisiones
y acciones.

## 1. La función obligatoria

El juego busca exactamente una función llamada `comportamiento`. Debe estar
escrita así, sin parámetros:

```python
def comportamiento():
    moverse_hacia("adelante", 50)
```

El juego llama a esta función una vez por turno. Puedes escribir una cadena de
documentación antes de las funciones:

```python
"""Mi jugador intenta llegar a la pelota."""

def comportamiento():
    moverse_hacia("adelante", 50)
```

También puedes definir funciones auxiliares para separar cálculos y reutilizar
instrucciones. Deben estar al nivel principal del archivo, no dentro de otra
función:

```python
def distancia(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

def comportamiento():
    yo = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()
    metros = distancia(yo, pelota)

    if metros < 4:
        moverse_hacia("adelante", 70)
```

Después de la cadena de documentación, el archivo solo puede contener
definiciones de funciones. No pongas asignaciones, llamadas ni instrucciones
sueltas fuera de una función.

## 2. Información disponible

Estas funciones del juego consultan los datos del turno actual:

| Función | Resultado |
|---|---|
| `obtener_mi_posicion()` | Coordenadas `(x, y)` del jugador |
| `obtener_posicion_pelota()` | Coordenadas `(x, y)` de la pelota |
| `obtener_posicion_companeros()` | Posiciones de los compañeros |
| `obtener_posicion_contrincantes()` | Posiciones de los rivales |
| `puedo_patear_pelota()` | `True` si se puede patear; si no, `False` |
| `obtener_posicion_arco_propio()` | Coordenadas de nuestro arco |
| `obtener_posicion_arco_contrincante()` | Coordenadas del arco rival |
| `obtener_posicion_mediocampo()` | Coordenadas del centro de la cancha |

Una posición tiene dos coordenadas. Puedes guardarla completa o separarla:

```python
pelota = obtener_posicion_pelota()
x = pelota[0]
y = pelota[1]
```

También puedes desempaquetar los dos valores en una sola instrucción:

```python
x, y = obtener_mi_posicion()
```

Los índices empiezan en cero: `posicion[0]` es la coordenada `x` y
`posicion[1]` es la coordenada `y`.

## 3. Cómo orientarte en la cancha

Imagina la cancha como una cuadrícula de **100 unidades de largo** por
**50 unidades de ancho**. El punto `(0, 0)` está arriba a la izquierda:

```text
                    ARRIBA
                  y disminuye
                       ↑
      x = 0            │                         x = 100
   arco de un lado ────┼──────────────────── arco del otro lado
                       │
                       ↓
                    ABAJO
                   y aumenta

      ATRÁS  ←─────────┼─────────→  ADELANTE
                  x disminuye     x aumenta
```

En palabras sencillas:

- **Adelante** mueve hacia la derecha de la cancha: aumenta `x`.
- **Atrás** mueve hacia la izquierda: disminuye `x`.
- **Abajo** mueve hacia la parte inferior: aumenta `y`.
- **Arriba** mueve hacia la parte superior: disminuye `y`.

Estos nombres indican direcciones fijas de la cancha. **“Adelante” no siempre
significa avanzar hacia el arco rival**: según el lado en el que juegue tu
equipo, el arco rival puede estar a la derecha o a la izquierda. Para averiguar
hacia qué lado atacar, consulta la posición del arco rival:

```python
def comportamiento():
    mi_x = obtener_mi_posicion()[0]
    arco_rival_x = obtener_posicion_arco_contrincante()[0]

    if arco_rival_x > mi_x:
        moverse_hacia("adelante", 60)
    elif arco_rival_x < mi_x:
        moverse_hacia("atrás", 60)
```

Lo mismo sirve para patear. La dirección del pateo también usa las direcciones
fijas de la cancha; no apunta automáticamente al arco rival:

```python
def comportamiento():
    mi_x = obtener_mi_posicion()[0]
    arco_rival_x = obtener_posicion_arco_contrincante()[0]

    if puedo_patear_pelota():
        if arco_rival_x > mi_x:
            patear_pelota(80, "adelante")
        else:
            patear_pelota(80, "atrás")
```

Si quieres acercarte a una posición, compara sus coordenadas. Por ejemplo, este
comportamiento persigue la pelota en línea recta, primero hacia los costados y
luego hacia arriba o abajo:

```python
def comportamiento():
    yo = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()

    if yo[0] < pelota[0]:
        moverse_hacia("adelante", 60)
    elif yo[0] > pelota[0]:
        moverse_hacia("atrás", 60)
    elif yo[1] < pelota[1]:
        moverse_hacia("abajo", 60)
    elif yo[1] > pelota[1]:
        moverse_hacia("arriba", 60)
```

El centro de la cancha está en `(50, 25)`. Puedes consultarlo con
`obtener_posicion_mediocampo()`. También puedes consultar los dos arcos:
`obtener_posicion_arco_propio()` devuelve tu arco y
`obtener_posicion_arco_contrincante()` devuelve el arco al que quieres atacar.

## 4. Las herramientas del juego

Las funciones que empiezan con `obtener_` consultan la información de la tabla
de la sección anterior. Se escriben con paréntesis vacíos, porque no necesitan
que les pases datos:

Por ejemplo, puedes guardar la posición de la pelota y consultar sus
coordenadas:

```python
def comportamiento():
    pelota = obtener_posicion_pelota()
    pelota_x = pelota[0]
    pelota_y = pelota[1]
```

Las funciones de compañeros y rivales devuelven varias posiciones. Puedes
consultar una de ellas usando su índice, igual que con una lista:

```python
def comportamiento():
    companeros = obtener_posicion_companeros()
    primer_companero = companeros[0]
    companero_x = primer_companero[0]
    companero_y = primer_companero[1]
```

Las acciones se hacen con `moverse_hacia(...)` y `patear_pelota(...)`. Más
abajo verás qué datos necesita cada una y ejemplos para elegir entre ellas.

## 5. Acciones disponibles

Hay dos acciones:

```python
def comportamiento():
    moverse_hacia("adelante", 70)
```

Si llamas a más de una acción en el mismo turno, solo se toma en cuenta la
última. Por eso normalmente elegirás qué hacer con `if`/`else`, como en los
ejemplos anteriores. Si no llamas a ninguna acción, tu jugador se queda quieto.

En ambos casos, usa exactamente una de estas direcciones: `"adelante"`,
`"atrás"`, `"arriba"` o `"abajo"`. Recuerda que son direcciones fijas de la
cancha, como se explica en la sección anterior.

| Función | Argumentos | Qué hace |
|---|---|---|
| `moverse_hacia(direccion, speed)` | Dirección y velocidad (`speed`) | Intenta mover al jugador |
| `patear_pelota(fuerza, direccion)` | Fuerza y dirección | Intenta patear la pelota |

La velocidad y la fuerza se indican con un número entre `0` y `100`: `0` es el
mínimo y `100` el máximo. Ese número es un porcentaje de la velocidad o
potencia de tu jugador, no una distancia exacta. Por ejemplo, con `40` pides un
movimiento o pateo menos intenso que con `90`. La distancia que avance también
depende del partido y de los choques con otros jugadores o con los bordes.

Para patear, primero pregunta si el jugador puede hacerlo. Esta función devuelve
`True` o `False`:

```python
def comportamiento():
    if puedo_patear_pelota():
        patear_pelota(85, "adelante")
    else:
        moverse_hacia("adelante", 60)
```

La pelota solo se patea si está al alcance y el jugador está listo para volver a
hacerlo. Si `puedo_patear_pelota()` devuelve `False`, elige otra acción o no
hagas nada en ese turno. Una dirección escrita de otra forma, por ejemplo
`"izquierda"` o `"ADELANTE"`, no es válida.

## 6. Tomar decisiones

Usa `if`, `elif` y `else` para elegir qué hacer:

```python
def comportamiento():
    mi_x, mi_y = obtener_mi_posicion()
    pelota_x, pelota_y = obtener_posicion_pelota()

    if puedo_patear_pelota():
        patear_pelota(90, "adelante")
    elif mi_x < pelota_x:
        moverse_hacia("adelante", 70)
    elif mi_x > pelota_x:
        moverse_hacia("atrás", 70)
    elif mi_y < pelota_y:
        moverse_hacia("abajo", 70)
    elif mi_y > pelota_y:
        moverse_hacia("arriba", 70)
```

Puedes combinar condiciones con `and`, `or` y `not`, y comparar valores con
`==`, `!=`, `<`, `<=`, `>` y `>=`:

```python
def comportamiento():
    yo = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()
    cerca_en_x = abs(yo[0] - pelota[0]) < 3
    cerca_en_y = abs(yo[1] - pelota[1]) < 3

    if cerca_en_x and cerca_en_y and puedo_patear_pelota():
        patear_pelota(100, "adelante")
```

Una expresión condicional permite elegir un valor:

```python
def comportamiento():
    mi_x = obtener_mi_posicion()[0]
    arco_x = obtener_posicion_arco_contrincante()[0]
    direccion = "adelante" if mi_x < arco_x else "atrás"
    moverse_hacia(direccion, 65)
```

## 7. Cálculos y funciones auxiliares

Puedes usar variables para guardar resultados y evitar repetir consultas:

```python
def comportamiento():
    posicion = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()
    diferencia_x = pelota[0] - posicion[0]
    diferencia_y = pelota[1] - posicion[1]
    distancia = abs(diferencia_x) + abs(diferencia_y)

    if distancia < 3:
        moverse_hacia("adelante", 80)
```

Las funciones auxiliares sirven para nombrar cálculos. Pueden recibir
parámetros y devolver un resultado con `return`:

```python
def distancia_manhattan(a, b):
    diferencia_x = abs(a[0] - b[0])
    diferencia_y = abs(a[1] - b[1])
    return diferencia_x + diferencia_y

def comportamiento():
    yo = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()
    metros = distancia_manhattan(yo, pelota)

    if metros < 4 and puedo_patear_pelota():
        patear_pelota(80, "adelante")
```

Las funciones auxiliares deben tener nombres distintos de las funciones del
juego. Por ejemplo, no definas una función propia llamada `moverse_hacia`,
`abs` o `max`. Evita también la recursión: una función no puede llamarse a sí
misma ni formar un ciclo de llamadas con otras auxiliares.

## 8. Valores, colecciones y operaciones

Puedes usar números, texto, `True`, `False`, `None`, listas, tuplas y
diccionarios:

```python
def comportamiento():
    velocidades = [30, 50, 70]
    por_defecto = {"rapida": 80, "tranquila": 40}
    velocidad = velocidades[1]
    moverse_hacia("adelante", velocidad)
```

Se permiten operaciones aritméticas como `+`, `-`, `*`, `/`, `//` y `%`, y
operaciones de comparación y lógica. Las tres funciones de cálculo disponibles
son:

| Función | Ejemplo |
|---|---|
| `abs(valor)` | `abs(-4)` |
| `min(a, b, ...)` | `min(3, 8)` |
| `max(a, b, ...)` | `max(3, 8)` |

`min` y `max` necesitan al menos un argumento posicional. No están disponibles
automáticamente todas las funciones incorporadas de Python: por ejemplo,
`len`, `range`, `sum`, `print`, `str` y `sorted` no forman parte del catálogo.

## 9. Reglas y construcciones no permitidas

El lenguaje aceptado es intencionalmente más pequeño que Python. En particular:

- Debe existir exactamente una función superior `comportamiento()` y no debe
  recibir argumentos.
- Solo puede haber definiciones de funciones al nivel principal, además de un
  docstring inicial opcional.
- Las funciones auxiliares no pueden estar anidadas ni tener nombres de
  funciones del juego.
- No se permiten `import` ni `from ... import ...`.
- No se permiten clases, funciones asíncronas ni acceso a atributos. Por
  ejemplo, `objeto.__class__` y `lista.append(...)` no están disponibles.
- No se permiten bucles (`for`, `while`), comprensiones de listas/diccionarios
  ni expresiones generadoras. Tampoco `break` o `continue`.
- No se permiten `try/except`, `with`, `global`, `nonlocal` ni `lambda`.
- No se permite pasar argumentos desempaquetados con `*` o `**`.
- No se permiten llamadas indirectas: llama directamente a una función del juego o a
  una función auxiliar, por ejemplo `distancia(a, b)`.
- No se permiten nombres de funciones arbitrarios. `open`, `eval`, `exec`,
  `__import__` y `print` no están disponibles.

Por ejemplo, este fragmento no es válido porque intenta importar un módulo:

```python
import math

def comportamiento():
    pass
```

Este otro no es válido porque usa un bucle:

```python
def comportamiento():
    for rival in obtener_posicion_contrincantes():
        pass
```

Y este tampoco, porque usa un método de lista:

```python
def comportamiento():
    posiciones = []
    posiciones.append(obtener_mi_posicion())
```

Como no hay bucles, una estrategia debe tomar decisiones con los datos que
consulta directamente. No intentes recorrer listas de compañeros o rivales.

## 10. Ejemplo completo: acercarse y patear hacia el arco rival

Este ejemplo combina sensores, comparaciones y acciones. Cuando puede patear,
elige el costado del arco rival. Si todavía no puede patear, se acerca primero
a la pelota en el eje horizontal y luego en el vertical:

```python
def comportamiento():
    yo = obtener_mi_posicion()
    pelota = obtener_posicion_pelota()
    arco_rival = obtener_posicion_arco_contrincante()

    if puedo_patear_pelota():
        if arco_rival[0] > yo[0]:
            patear_pelota(90, "adelante")
        else:
            patear_pelota(90, "atrás")
    elif yo[0] != pelota[0]:
        if yo[0] < pelota[0]:
            moverse_hacia("adelante", 70)
        else:
            moverse_hacia("atrás", 70)
    elif yo[1] < pelota[1]:
        moverse_hacia("abajo", 70)
    elif yo[1] > pelota[1]:
        moverse_hacia("arriba", 70)
```

Fíjate en estos detalles:

1. `comportamiento` no recibe argumentos.
2. Se consultan las posiciones para elegir la dirección adecuada.
3. `"adelante"` y `"atrás"` siempre significan derecha e izquierda en la
   cancha; consultar el arco rival permite saber cuál sirve para atacar.
4. No hay `for` ni `while`; todas las decisiones usan condiciones explícitas.

## 11. Errores frecuentes

| Mensaje o problema | Qué revisar |
|---|---|
| Falta `comportamiento` | El nombre debe escribirse exactamente igual y en minúsculas |
| La función recibe argumentos | Declara `def comportamiento():` sin parámetros |
| Error de sintaxis | Revisa `:`, paréntesis, comillas e indentación |
| Llamada no permitida | Comprueba que sea una función del juego o una auxiliar definida |
| Argumentos incompatibles | Revisa cantidad, orden y nombres de argumentos |
| Dirección inválida al ejecutar | Usa una de las cuatro direcciones exactas |
| Estructura no permitida | Reemplaza la construcción no admitida por una condición o cálculo |

Si una función del juego falla durante el turno, puede aparecer un error
asociado a tu comportamiento. Que el código esté bien escrito no garantiza que
tu estrategia tome siempre la mejor decisión.
