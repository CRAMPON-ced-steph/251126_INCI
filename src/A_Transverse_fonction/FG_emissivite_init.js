import {dataArray_CO2} from '../D_Data_base/dataCO2';
import {dataArray_H2O} from '../D_Data_base/dataH2O';
import {dataArray_CO} from '../D_Data_base/dataCO';
import {dataArray_CO2_H2O} from '../D_Data_base/dataCO2_H2O';
import {dataArray_CO2_CO} from '../D_Data_base/dataCO2_CO';
import {dataArray_H2O_CO} from '../D_Data_base/dataH2O_CO';

const Liste_des_valeurs_pL = [
  0.005, 0.01, 0.01382, 0.01909, 0.02638, 0.03645, 0.05037, 0.0696, 0.09618, 0.1329, 0.1836, 0.2537, 0.3506, 0.4845, 0.6694, 0.925, 1.278, 1.766, 2.44, 3.372, 4.66, 6.438, 8.896, 12.29, 16.99, 23.47, 32.43, 44.81, 61.92, 85.56, 118.2, 163.4, 225.7, 311.9, 431, 595.6, 822.9, 1137, 1571, 2171, 3000, 6000
];

const Liste_des_valeurs_pL_superposees = [
  0.0100, 0.02089, 0.04364, 0.09117, 0.1905, 0.3979, 0.8313, 1.737, 3.628, 7.579, 15.83, 33.08, 69.1, 144.4, 301.6, 630, 1316, 2750, 5744, 12000
];

const Liste_des_valeurs_Pt = [
  0.1, 0.50663, 1.01325, 2.0265, 5.06625, 10.1325, 20.265, 30.3975, 40.53
];

const Liste_des_valeurs_MR = [
  0.01, 0.03, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95, 0.97, 0.99
];

// Fonction corrigée pour trouver les valeurs d'encadrement
const trouverValeursEncadrement = (valeur, liste) => {
  // Cas où la valeur est inférieure à la première valeur
  if (valeur <= liste[0]) {
    return { inf: liste[0], sup: liste[1] };
  }
  
  // Cas où la valeur est supérieure à la dernière valeur
  if (valeur >= liste[liste.length - 1]) {
    return { inf: liste[liste.length - 2], sup: liste[liste.length - 1] };
  }

  // Recherche de l'index approprié
  for (let i = 0; i < liste.length - 1; i++) {
    if (valeur >= liste[i] && valeur <= liste[i + 1]) {
      return { inf: liste[i], sup: liste[i + 1] };
    }
  }

  // Fallback
  return { inf: liste[0], sup: liste[1] };
};

// Fonction corrigée pour l'extrapolation epsilon
const calculEpsilonExtrapolation = (Pe, Pe_sup, Pe_inf, Epsilon_Pe_sup, Epsilon_Pe_inf) => {
  // Vérifications de sécurité
  if (Pe_sup === Pe_inf) return Epsilon_Pe_inf;
  if (Epsilon_Pe_sup <= 0 || Epsilon_Pe_inf <= 0) return 0;
  if (Pe_sup <= 0 || Pe_inf <= 0) return 0;

  const coeffA = Pe / Pe_sup;
  const coeffB = Math.log10(Epsilon_Pe_sup / Epsilon_Pe_inf);
  const coeffC = Math.log10(Pe_sup / Pe_inf);
  const coeffD = coeffB / coeffC;
  
  return Epsilon_Pe_sup * Math.pow(coeffA, coeffD);
};

// Fonction pour calculer MR
export const calculateMR = (frac_mol_CO2, frac_mol_H2O) => {
  if (frac_mol_CO2 + frac_mol_H2O === 0) {
    return 0;
  }
  return frac_mol_H2O / (frac_mol_H2O + frac_mol_CO2);
};

// Fonctions de base pour trouver les valeurs
const findValue = (Pe, T, pL, dataArray) => {
  const result = dataArray.find(item => 
    item.Pe === Pe && 
    item.T === T && 
    item.pL === pL
  );
  return result ? result.valeur : null;
};

const findValue_superposition = (MR, T, pL, Pt, dataArray) => {
  const result = dataArray.find(item =>  
    item.MR === MR && 
    item.T === T && 
    item.pL === pL &&
    item.Pt === Pt 
  );
  return result ? result.valeur : null;
};

// Fonctions d'émissivité de base
export const Emissivite_CO2 = (Pe, T, pL) => findValue(Pe, T, pL, dataArray_CO2);
export const Emissivite_CO = (Pe, T, pL) => findValue(Pe, T, pL, dataArray_CO);
export const Emissivite_H2O = (Pe, T, pL) => findValue(Pe, T, pL, dataArray_H2O);
export const Emissivite_CO2_H2O = (MR, T, pL, Pt) => findValue_superposition(MR, T, pL, Pt, dataArray_CO2_H2O);
export const Emissivite_CO2_CO = (MR, T, pL, Pt) => findValue_superposition(MR, T, pL, Pt, dataArray_CO2_CO);
export const Emissivite_H2O_CO = (MR, T, pL, Pt) => findValue_superposition(MR, T, pL, Pt, dataArray_H2O_CO);

// Fonction générique pour l'interpolation de température (espèces simples)
const interpolateSimpleSpecies = (Pe, T, pL, emissivityFunction) => {
  const Pe_inf = 0.1;
  const Pe_sup = 0.3;
  
  const lower_T = Math.floor(T / 25) * 25;
  const upper_T = lower_T + 25;
  
  const { inf: pL_inf, sup: pL_sup } = trouverValeursEncadrement(pL, Liste_des_valeurs_pL);

  // Récupération des valeurs de base
  const Pe_inf_T_inf_pL_inf = emissivityFunction(Pe_inf, lower_T, pL_inf);
  const Pe_inf_T_inf_pL_sup = emissivityFunction(Pe_inf, lower_T, pL_sup);
  const Pe_inf_T_sup_pL_inf = emissivityFunction(Pe_inf, upper_T, pL_inf);
  const Pe_inf_T_sup_pL_sup = emissivityFunction(Pe_inf, upper_T, pL_sup);

  const Pe_sup_T_inf_pL_inf = emissivityFunction(Pe_sup, lower_T, pL_inf);
  const Pe_sup_T_inf_pL_sup = emissivityFunction(Pe_sup, lower_T, pL_sup);
  const Pe_sup_T_sup_pL_inf = emissivityFunction(Pe_sup, upper_T, pL_inf);
  const Pe_sup_T_sup_pL_sup = emissivityFunction(Pe_sup, upper_T, pL_sup);

  // Vérification des valeurs nulles
  if ([Pe_inf_T_inf_pL_inf, Pe_inf_T_inf_pL_sup, Pe_inf_T_sup_pL_inf, Pe_inf_T_sup_pL_sup,
       Pe_sup_T_inf_pL_inf, Pe_sup_T_inf_pL_sup, Pe_sup_T_sup_pL_inf, Pe_sup_T_sup_pL_sup]
       .some(val => val === null)) {
    console.warn('Valeurs manquantes dans la base de données');
    return 0;
  }

  // Extrapolation en fonction de Pe
  const T_inf_pL_inf_corrige = calculEpsilonExtrapolation(Pe, Pe_sup, Pe_inf, Pe_sup_T_inf_pL_inf, Pe_inf_T_inf_pL_inf);
  const T_inf_pL_sup_corrige = calculEpsilonExtrapolation(Pe, Pe_sup, Pe_inf, Pe_sup_T_inf_pL_sup, Pe_inf_T_inf_pL_sup);
  const T_sup_pL_inf_corrige = calculEpsilonExtrapolation(Pe, Pe_sup, Pe_inf, Pe_sup_T_sup_pL_inf, Pe_inf_T_sup_pL_inf);
  const T_sup_pL_sup_corrige = calculEpsilonExtrapolation(Pe, Pe_sup, Pe_inf, Pe_sup_T_sup_pL_sup, Pe_inf_T_sup_pL_sup);

  // Interpolation en fonction de pL
  let interpolate_pL1, interpolate_pL2;
  
  if (pL_inf === pL_sup) {
    interpolate_pL1 = T_inf_pL_inf_corrige;
    interpolate_pL2 = T_sup_pL_inf_corrige;
  } else {
    const pL_ratio = pL / pL_sup;
    const determinant = Math.log10(pL_sup / pL_inf);
    
    if (T_inf_pL_sup_corrige > 0 && T_inf_pL_inf_corrige > 0) {
      interpolate_pL1 = T_inf_pL_sup_corrige * Math.pow(pL_ratio, Math.log10(T_inf_pL_sup_corrige / T_inf_pL_inf_corrige) / determinant);
    } else {
      interpolate_pL1 = 0;
    }
    
    if (T_sup_pL_sup_corrige > 0 && T_sup_pL_inf_corrige > 0) {
      interpolate_pL2 = T_sup_pL_sup_corrige * Math.pow(pL_ratio, Math.log10(T_sup_pL_sup_corrige / T_sup_pL_inf_corrige) / determinant);
    } else {
      interpolate_pL2 = 0;
    }
  }

  // Interpolation en fonction de T
  if (upper_T === lower_T) {
    return interpolate_pL1;
  } else if (pL === 0) {
    return 0;
  } else {
    return interpolate_pL1 + (interpolate_pL2 - interpolate_pL1) * (T - lower_T) / (upper_T - lower_T);
  }
};

// Fonctions d'émissivité avec interpolation de température
export const Emissivite_CO2_T = (Pe, T, pL) => {
  return interpolateSimpleSpecies(Pe, T, pL, Emissivite_CO2);
};

export const Emissivite_H2O_T = (Pe, T, pL) => {
  return interpolateSimpleSpecies(Pe, T, pL, Emissivite_H2O);
};

export const Emissivite_CO_T = (Pe, T, pL) => {
  return interpolateSimpleSpecies(Pe, T, pL, Emissivite_CO);
};

// Fonction générique pour l'interpolation des espèces en superposition
const interpolateSuperposedSpecies = (MR, T, pL, Pt, emissivityFunction) => {
  const lower_T = Math.floor(T / 100) * 100;
  const upper_T = lower_T + 100;

  const { inf: Pt_inf, sup: Pt_sup } = trouverValeursEncadrement(Pt, Liste_des_valeurs_Pt);
  const { inf: MR_inf, sup: MR_sup } = trouverValeursEncadrement(MR, Liste_des_valeurs_MR);
  const { inf: pL_inf, sup: pL_sup } = trouverValeursEncadrement(pL, Liste_des_valeurs_pL_superposees);

  // Récupération des valeurs de base
  const rawValues = {};
  const temperatures = [lower_T, upper_T];
  const MRs = [MR_inf, MR_sup];
  const pLs = [pL_inf, pL_sup];
  const Pts = [Pt_inf, Pt_sup];

  for (const temp of temperatures) {
    for (const mr of MRs) {
      for (const pl of pLs) {
        for (const pt of Pts) {
          const key = `${temp}_${mr}_${pl}_${pt}`;
          rawValues[key] = emissivityFunction(mr, temp, pl, pt);
          if (rawValues[key] === null) {
            console.warn(`Valeur manquante: MR=${mr}, T=${temp}, pL=${pl}, Pt=${pt}`);
            rawValues[key] = 0;
          }
        }
      }
    }
  }

  // Interpolation en température
  const interpolateTemperature = (val1, val2, ratio) => {
    return val1 + (val2 - val1) * ratio;
  };

  const ratio_T = (T - lower_T) / (upper_T - lower_T);
  const tempInterpolated = {};

  for (const mr of MRs) {
    for (const pl of pLs) {
      for (const pt of Pts) {
        const key = `${mr}_${pl}_${pt}`;
        const lowerKey = `${lower_T}_${mr}_${pl}_${pt}`;
        const upperKey = `${upper_T}_${mr}_${pl}_${pt}`;
        
        if (T > lower_T && upper_T > lower_T) {
          tempInterpolated[key] = interpolateTemperature(rawValues[lowerKey], rawValues[upperKey], ratio_T);
        } else {
          tempInterpolated[key] = rawValues[lowerKey];
        }
      }
    }
  }

  // Interpolation en pression Pt
  const ptInterpolated = {};
  
  if (Pt > Pt_inf && Pt_sup > Pt_inf) {
    const Pt_ratio = Pt / Pt_inf;
    const Pt_delta = Math.log10(Pt_sup / Pt_inf);

    for (const mr of MRs) {
      for (const pl of pLs) {
        const key = `${mr}_${pl}`;
        const infKey = `${mr}_${pl}_${Pt_inf}`;
        const supKey = `${mr}_${pl}_${Pt_sup}`;
        
        if (tempInterpolated[supKey] > 0 && tempInterpolated[infKey] > 0) {
          const exponent = Math.log10(tempInterpolated[supKey] / tempInterpolated[infKey]) / Pt_delta;
          ptInterpolated[key] = tempInterpolated[infKey] * Math.pow(Pt_ratio, exponent);
        } else {
          ptInterpolated[key] = tempInterpolated[infKey];
        }
      }
    }
  } else {
    for (const mr of MRs) {
      for (const pl of pLs) {
        const key = `${mr}_${pl}`;
        const infKey = `${mr}_${pl}_${Pt_inf}`;
        ptInterpolated[key] = tempInterpolated[infKey];
      }
    }
  }

  // Interpolation en MR
  const mrInterpolated = {};
  
  if (MR_sup > MR_inf) {
    for (const pl of pLs) {
      const key = pl.toString();
      const infKey = `${MR_inf}_${pl}`;
      const supKey = `${MR_sup}_${pl}`;
      
      mrInterpolated[key] = ptInterpolated[infKey] + 
        (ptInterpolated[supKey] - ptInterpolated[infKey]) * (MR - MR_inf) / (MR_sup - MR_inf);
    }
  } else {
    for (const pl of pLs) {
      const key = pl.toString();
      const infKey = `${MR_inf}_${pl}`;
      mrInterpolated[key] = ptInterpolated[infKey];
    }
  }

  // Interpolation finale en pL
  const interpolate1 = mrInterpolated[pL_inf.toString()];
  const interpolate2 = mrInterpolated[pL_sup.toString()];

  if (pL_inf === pL_sup) {
    return interpolate1;
  }

  if (interpolate1 === 0) {
    return 0;
  }

  if (interpolate1 === interpolate2) {
    return interpolate1;
  }

  if (interpolate2 > 0 && interpolate1 > 0) {
    const exposant = Math.log10(interpolate2 / interpolate1) / Math.log10(pL_sup / pL_inf);
    return interpolate1 * Math.pow(pL / pL_inf, exposant);
  } else {
    return interpolate1;
  }
};

// Fonctions d'émissivité avec interpolation pour les espèces en superposition
export const Emissivite_CO2_H2O_T = (MR, T, pL, Pt) => {
  return interpolateSuperposedSpecies(MR, T, pL, Pt, Emissivite_CO2_H2O);
};

export const Emissivite_CO2_CO_T = (MR, T, pL, Pt) => {
  return interpolateSuperposedSpecies(MR, T, pL, Pt, Emissivite_CO2_CO);
};

export const Emissivite_H2O_CO_T = (MR, T, pL, Pt) => {
  return interpolateSuperposedSpecies(MR, T, pL, Pt, Emissivite_H2O_CO);
};