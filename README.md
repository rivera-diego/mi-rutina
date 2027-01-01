# Mi Rutina

App de Android para registrar entrenamientos de gimnasio. Eliges qué entrenar cada día, planeas la semana y anotas tus series. Los registros se guardan solo en el teléfono.

Hecha con Expo SDK 58 y React Native.

## Desarrollo

```sh
npm install
npm run android   # compila y abre la app en un dispositivo o emulador
npm run lint
```

La carpeta `android/` no está en el repositorio. Para generarla a partir de `app.json`:

```sh
npx expo prebuild --platform android
```

## Créditos de las imágenes

Las imágenes de los ejercicios pertenecen a sus autores y no están cubiertas por la licencia del código.

- Animaciones y fotogramas de `assets/exercises/`: **© Gym visual, https://gymvisual.com/**, a 180×180 y a través de [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset). Su uso se rige por las [condiciones de Gym visual](https://gymvisual.com/content/3-terms-and-conditions-of-use).
- `assets/exercises/repdb/`: datos e imágenes de ejercicios de [RepDB](https://repdb.co), con licencia [CC BY-NC 4.0](assets/exercises/repdb/LICENSE-PREVIEW.es.md).
- `assets/exercises/cardio.webp`: [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), Unlicense.

Las tipografías de `assets/fonts/` son Barlow y Barlow Condensed, con licencia [SIL Open Font License](assets/fonts/OFL.txt).
