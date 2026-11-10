// Features de animacion de motion, cargadas aparte del bundle de arranque:
// LazyMotion las pide recien despues del primer render (App.tsx), asi el
// parseo y evaluacion de ~60 KB de motion-dom no cuentan en el camino critico.
export { domAnimation as default } from 'motion/react';
