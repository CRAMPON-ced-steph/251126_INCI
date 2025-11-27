// Données de composition élémentaire des boues
const CHONSCL_DATA = {
  'PRIMAIRE': { C: 49.7, H: 6.8, O: 34.3, N: 7, S: 1.5, Cl: 0.7 },
  'MIXTE': { C: 54.2, H: 8, O: 29.3, N: 7.2, S: 1.3, Cl: 0 },
  'BIOLOGIQUE': { C: 54.2, H: 8, O: 29.3, N: 7.2, S: 1.3, Cl: 0 },
  'DIGEREE': { C: 52.7, H: 7.6, O: 30.7, N: 5.8, S: 2.2, Cl: 1 },
  'GRAISSE': { C: 75, H: 10.4, O: 12.5, N: 0.5, S: 1.5, Cl: 0 },
  'REFUS DEGRILLAGE': { C: 56, H: 8, O: 32, N: 3.5, S: 0.5, Cl: 0 },
  'GAZ NATUREL': { C: 89.8, H: 7.5, O: 0.6, N: 0.9, S: 1.2, Cl: 0 },
  'FIOUL': { C: 85.8, H: 13.4, O: 0.15, N: 0.15, S: 0.5, Cl: 0 }
};

const CHONSCL_PRECISION = {
  'PRIMAIRE': { C: 3, H: 0.5, O: 4.5, N: 1.6, S: 1, Cl: 0.7 },
  'MIXTE': { C: 3.7, H: 0.6, O: 4, N: 1.6, S: 0.5, Cl: 0 },
  'BIOLOGIQUE': { C: 3.7, H: 0.6, O: 4, N: 1.6, S: 0.5, Cl: 0 },
  'DIGEREE': { C: 2.3, H: 1.4, O: 3.7, N: 1.1, S: 1.6, Cl: 0.5 },
  'GRAISSE': { C: 0, H: 0, O: 0, N: 0, S: 0, Cl: 0 },
  'REFUS DEGRILLAGE': { C: 0, H: 0, O: 0, N: 0, S: 0, Cl: 0 }
};

const PCI_kJ_kgMV_VALUES = {
  'PRIMAIRE': 20017.34,
  'MIXTE': 23570.68,
  'BIOLOGIQUE': 23570.68,
  'DIGEREE': 22662.56,
  'GRAISSE': 36399.02,
  'REFUS_DEGRILLAGE': 24237.38
};

const PCI_kcal_kgMV_VALUES = {
  'PRIMAIRE': 4781.06,
  'MIXTE': 5629.76,
  'BIOLOGIQUE': 5629.76,
  'DIGEREE': 5412.86,
  'GRAISSE': 8717.64,
  'REFUS_DEGRILLAGE': 5789
};

// Fonctions principales
export const CHONSCl_boue = (element, typeBoue) => {
  return CHONSCL_DATA[typeBoue]?.[element] || 0;
};

export const CHONSCl_boue_precision = (element, typeBoue) => {
  return CHONSCL_PRECISION[typeBoue]?.[element] || 0;
};

export const PCI_kJ_kgMV = (sludgeType) => {
  return PCI_kJ_kgMV_VALUES[sludgeType] || 0;
};



export const PCI_kcal_kg = (typeComb, MS, MV, PCI) => {
  if (typeComb === 'boue') {
    return (MS / 100) * (MV / 100) * PCI - ((1 - MS / 100) * 598);
  }
  if (typeComb === 'GAZ NATUREL') return 10187;
  if (typeComb === 'FIOUL') return 10223;
  return 0;
};

export const PCS_kcal_kgMV = (PCI_kcal_kgMV, H) => {
  return PCI_kcal_kgMV + 598 * 9 * H / 100;
};


export const densityCombustible = (typeComb) => {
  const densities = {
    'GAZ NATUREL': 0.87,
    'FIOUL': 0.84
  };
  return densities[typeComb] || 0;
};

export const rhoCombustible = (typeComb) => {
  return densityCombustible(typeComb);
};

export const PCI = (C, H, O, N, S, MS, MV) => {
  const PCIkcal = 81.4 * C + 285.6 * H + 21.6 * S - 30 * (O + N);
  return (MS / 100) * (MV / 100) * PCIkcal - 598 * (1 - MS / 100);
};

// Fonctions de calcul thermodynamique
export const cp_air = (T) => {
  const cp = 0.241 * T + 0.000044 * T ** 2 / 2;
  return cp * 4.1868 / 3600;
};

export const cp_h2o = (T) => {
  const cp = 0.427 * T + 0.000161 / 2 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_co2 = (T) => {
  const cp = 0.226 * T + 93e-6 / 2 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_n2 = (T) => {
  const cp = 0.239 * T + 0.000054 / 2 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_o2 = (T) => {
  const cp = 0.225 * T + 0.000049 / 2 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_so2 = (T) => {
  const cp = 0.164 * T + 0.000051 / 2 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_hcl = (T) => {
  const cp = 0.19 * T + 23 * T ** 2 / 2000000;
  return cp * 4.1868 / 3600;
};

export const cp_dt_h2 = (T) => {
  const cp = 3.393 * T + 401.8 / 2000000 * T ** 2;
  return cp * 4.1868 / 3600;
};

export const cp_dt_co = (T) => {
  const cp = 0.2473 * T + 42.84 / 2000000 * T ** 2;
  return cp * 4.1868 / 3600;
};

// Calculs de débits et volumes
export const calculDebitPT = (debitTheoVol, pressionMmce, temperature) => {
  return debitTheoVol * (10.33 / (10.33 + 0.001 * pressionMmce)) * 
         ((273.159 + temperature) / 273.159);
};

export const calculDebitPT_Nm3 = (debitTheoVol, pressionMmce, temperature) => {
  return debitTheoVol * (273.159 / (273.159 + temperature)) * 
         ((10.33 + pressionMmce * 0.001) / 10.33);
};

export const surface = (diametre) => {
  return Math.PI * (diametre ** 2) / 4;
};

export const vitesse = (Q, S) => {
  return Q / (3600 * S);
};

// Enthalpie des fumées
export const H_Fumees = (MFCOTot, MFCO2Tot, MFH2OTot, MFH2Tot, MFN2Tot, MFO2Tot, MFSO2Reel, MFHClTot, T) => {
  const qCO = MFCOTot * cp_dt_co(T);
  const qCO2 = MFCO2Tot * cp_dt_co2(T);
  const qH2O = MFH2OTot * cp_dt_h2o(T);
  const qH2 = MFH2Tot * cp_dt_h2(T);
  const qN2 = MFN2Tot * cp_dt_n2(T);
  const qO2 = MFO2Tot * cp_dt_o2(T);
  const qSO2 = MFSO2Reel * cp_dt_so2(T);
  const qHCl = MFHClTot * cp_dt_hcl(T);
  
  return qCO + qCO2 + qH2O + qH2 + qN2 + qO2 + qSO2 + qHCl;
};

// Calcul PCI selon formule de Dulong (kcal/kg)
export const PCI_Dulong = (C, H, O, S) => {
  return 80.9 * C + 342.5 * (H - O/8) + 22.5 * S;
};




export const PCI_kcal_kgMV = (type_boue) => {
  return PCI_kcal_kgMV_VALUES[type_boue] || 0;
};




export const PCS_kcal_kg = (PCI_kcal_kg, MS, MV, H) => {
  return PCI_kcal_kg + 598 * (9 * MS / 100 * MV / 100 * H / 100 + (100 - MS) / 100);
};



// Chaleur spécifique de la vapeur d'eau (kJ/kg·K)
export const cp_dt_h2o = (T) => {
  return 1.86 + 0.0004 * T;
};

// Chaleur spécifique de l'eau liquide (kJ/kg·K)
export const CpL_T = (T) => {
  return 4.186 + 0.0005 * T;
};

// Enthalpie de la matière sèche (kW)
export const fh_MS_kW = (T, masse_kg_h) => {
  // Chaleur spécifique moyenne de la matière sèche ≈ 1.5 kJ/kg·K
  const cp_MS = 1.5;
  return cp_MS * masse_kg_h * T / 3600;
};

// Enthalpie de la matière minérale (kW)
export const fh_MM_kW = (T, masse_kg_h) => {
  // Chaleur spécifique moyenne de la matière minérale ≈ 0.8 kJ/kg·K
  const cp_MM = 0.8;
  return cp_MM * masse_kg_h * T / 3600;
};

// Enthalpie HCl (kW)
export const fh_HCl_kW = (T, masse_kg_h) => {
  const cp_HCl = 0.8 + 0.0002 * T;
  return cp_HCl * masse_kg_h * T / 3600;
};

// Enthalpie CO2 (kW)
export const fh_CO2_kW = (T, masse_kg_h) => {
  const cp_CO2 = 0.844 + 0.0004 * T;
  return cp_CO2 * masse_kg_h * T / 3600;
};

// Enthalpie CO (kW)
export const fh_CO_kW = (T, masse_kg_h) => {
  const cp_CO = 1.04 + 0.0002 * T;
  return cp_CO * masse_kg_h * T / 3600;
};

// Enthalpie H2O vapeur (kJ/kg)
export const fh_H2O = (T) => {
  // Enthalpie de vaporisation à 0°C + chaleur sensible
  return 2501.6 + 1.86 * T;
};

// Enthalpie H2 (kW)
export const fh_H2_kW = (T, masse_kg_h) => {
  const cp_H2 = 14.3;
  return cp_H2 * masse_kg_h * T / 3600;
};

// Enthalpie O2 (kW)
export const fh_O2_kW = (T, masse_kg_h) => {
  const cp_O2 = 0.918 + 0.0002 * T;
  return cp_O2 * masse_kg_h * T / 3600;
};

// Enthalpie N2 (kW)
export const fh_N2_kW = (T, masse_kg_h) => {
  const cp_N2 = 1.04 + 0.0001 * T;
  return cp_N2 * masse_kg_h * T / 3600;
};

// Enthalpie SO2 (kW)
export const fh_SO2_kW = (T, masse_kg_h) => {
  const cp_SO2 = 0.64 + 0.0003 * T;
  return cp_SO2 * masse_kg_h * T / 3600;
};

// Enthalpie totale des fumées (kW)
export const Hfvoute_kW = (T, m_hcl, m_co2, m_co, m_h2o, m_h2, m_O2exces, m_n2, m_so2reel) => {
  const H_hcl = fh_HCl_kW(T, m_hcl);
  const H_co2 = fh_CO2_kW(T, m_co2);
  const H_co = fh_CO_kW(T, m_co);
  const H_H2O = fh_H2O(T) / 3600 * m_h2o;
  const H_H2 = fh_H2_kW(T, m_h2);
  const H_O2exces = fh_O2_kW(T, m_O2exces);
  const H_N2 = fh_N2_kW(T, m_n2);
  const H_so2reel = fh_SO2_kW(T, m_so2reel);

  return H_hcl + H_co2 + H_co + H_H2O + H_H2 + H_O2exces + H_N2 + H_so2reel;
};



export const Tair_fluide_FB = (Hf_avant, Hf_apres, T_air_initial, Rdt_HX, masse_air_sec, masse_eau_air) => {
  // Énergie récupérée par l'échangeur
  const Q_recupere = (Hf_avant - Hf_apres) * Rdt_HX;
  
  // Température de l'air en sortie d'échangeur
  // Q_recupere = masse_air * cp_air * (T_sortie - T_entree) + masse_eau * cp_h2o * (T_sortie - T_entree)
  const cp_moyen_air = cp_air((T_air_initial + 200) / 2); // Estimation
  const cp_moyen_h2o = cp_dt_h2o((T_air_initial + 200) / 2);
  
  const deltaT = Q_recupere * 3600 / (masse_air_sec * cp_moyen_air + masse_eau_air * cp_moyen_h2o);
  
  return T_air_initial + deltaT;
};
