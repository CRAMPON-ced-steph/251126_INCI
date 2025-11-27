import React, { useState } from 'react';
import QuenchCalculator from './QuenchCalculator';

const App = () => {
  // Définir les injecteurs avec leur indice n
  const injectors = [
    { name: "Buse Simplex (Orifice unique)", n: 2.0 },
    { name: "Buse à jet conique plein", n: 2.8 },
    { name: "Buse à jet conique creux", n: 3.5 },
    { name: "Injecteur à air-assisté", n: 4.2 },
    { name: "Injecteur à vapeur-assistée", n: 4.5 },
    { name: "Atomiseur rotatif", n: 5.0 },
    { name: "Buse haute pression (nébulisation)", n: 6.0 }
  ];

  // État pour stocker l'indice n de l'injecteur sélectionné
  const [selectedInjector, setSelectedInjector] = useState(injectors[2]); // Buse à jet conique creux par défaut
  const [result, setResult] = useState(null);

  // Gestion de la sélection de l'injecteur
  const handleInjectorChange = (event) => {
    const selected = injectors.find(injector => injector.name === event.target.value);
    setSelectedInjector(selected);
  };

  // Calcul du quench avec les paramètres sélectionnés
  const handleCalculate = () => {
    const { n } = selectedInjector;
    const quenchResult = QuenchCalculator(n, 0.0002, 2, 100000, 8);
    setResult(quenchResult);
  };

  return (
    <div>
      <h1>Calcul du Quench</h1>

      {/* Liste déroulante pour sélectionner le type d'injecteur */}
      <div>
        <label htmlFor="injector">Sélectionner l'injecteur :</label>
        <select
          id="injector"
          value={selectedInjector.name}
          onChange={handleInjectorChange}
        >
          {injectors.map(injector => (
            <option key={injector.name} value={injector.name}>
              {injector.name} (n = {injector.n})
            </option>
          ))}
        </select>
      </div>

      {/* Bouton pour lancer le calcul */}
      <button onClick={handleCalculate}>Calculer le Quench</button>

      {/* Affichage des résultats */}
      {result && (
        <div>
          <h2>Résultats</h2>
          <p><strong>Chute de température :</strong> {result.temperatureDrop} °C</p>
          <p><strong>Hauteur du Quench :</strong> {result.quenchHeight} mètres</p>
        </div>
      )}
    </div>
  );
};

export default App;
















const QuenchCalculator = (n, Dmean, v_d, Qgas, Qwater) => {
  // Données constants
  const rho_g = 0.5; // Densité des fumées (kg/m³)
  const rho_l = 1000; // Densité de l'eau (kg/m³)
  const Cp_g = 1200; // Chaleur spécifique des fumées (J/kg.K)
  const Cp_l = 4180; // Chaleur spécifique de l'eau (J/kg.K)
  const Lv = 2.26e6; // Chaleur latente de vaporisation de l'eau (J/kg)

  // Calcul du débit massique des fumées et de l'eau
  const m_dot_g = Qgas * 1000 / 3600 * rho_g; // Débit massique des fumées en kg/s
  const m_dot_l = Qwater * 1000 / 3600 * rho_l; // Débit massique de l'eau en kg/s

  // Calcul de l'énergie absorbée par l'eau pour évaporation
  const Q = m_dot_l * Lv; // Énergie (W)

  // Changement de température des fumées
  const delta_T_g = Q / (m_dot_g * Cp_g); // Changement de température des fumées (K)
  const temperatureDrop = delta_T_g; // Température après quench (en K)

  // Calcul du temps d'évaporation pour différentes tailles de gouttes (D)
  const K = Math.pow(Dmean, 2) / (1e-7); // Coefficient K simplifié
  const t_evap = Math.pow(Dmean, 2) / K; // Temps d'évaporation

  // Calcul de la hauteur du quench (vitesse de chute des gouttes)
  const quenchHeight = v_d * t_evap;

  return {
    temperatureDrop,
    quenchHeight,
  };
};

export default QuenchCalculator;









const RosinRammler = (n, Dmean) => {
  const calculateSizeDistribution = (D) => {
    return 1 - Math.exp(-(D / Dmean) ** n);
  };

  // Exemple d'affichage des tailles en fonction du n et Dmean
  const sizes = [];
  for (let D = 50e-6; D <= 500e-6; D += 50e-6) {
    sizes.push({ D: D, cumulativeFraction: calculateSizeDistribution(D) });
  }

  return sizes;
};

export default RosinRammler;