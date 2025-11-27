// ============================================
// CONSTANTES
// ============================================
export const Masse_molaire_N2 = 28;
export const Masse_molaire_O2 = 32;
export const Pourcentage_O2 = 0.21;
export const Pourcentage_N2 = 1 - Pourcentage_O2;
export const Masse_N2 = (Pourcentage_N2 * Masse_molaire_N2) / ((Pourcentage_O2 * Masse_molaire_O2) + (Pourcentage_N2 * Masse_molaire_N2));
export const Masse_O2 = (Pourcentage_O2 * Masse_molaire_O2) / ((Pourcentage_O2 * Masse_molaire_O2) + (Pourcentage_N2 * Masse_molaire_N2));

// ============================================
// FONCTIONS PCI
// ============================================
export const PCI_kJ_kgMV = (type_boue) => {
  const values = {
    'PRIMAIRE': 20017.34,
    'MIXTE': 23570.68,
    'BIOLOGIQUE': 23570.68,
    'DIGEREE': 22662.56,
    'GRAISSE': 36399.02,
    'REFUS_DEGRILLAGE': 24237.38
  };
  return values[type_boue] || 0;
};

export const PCI_kcal_kgMV = (type_boue) => {
  const values = {
    'PRIMAIRE': 4781.06,
    'MIXTE': 5629.76,
    'BIOLOGIQUE': 5629.76,
    'DIGEREE': 5412.86,
    'GRAISSE': 8717.64,
    'REFUS_DEGRILLAGE': 5789
  };
  return values[type_boue] || 0;
};

export const PCI_kcal_kg = (type_comb, MS, MV, PCI) => {
  if (type_comb === 'boue') {
    return (MS / 100) * (MV / 100) * PCI - ((1 - MS / 100) * 598);
  }
  if (type_comb === 'Gaz naturel') return 10187;
  if (type_comb === 'Fioul') return 10223;
  return 0;
};

export const PCS_kcal_kgMV = (PCI_kcal_kgMV, H) => {
  return PCI_kcal_kgMV + 598 * 9 * H / 100;
};

export const PCS_kcal_kg = (PCI_kcal_kg, MS, MV, H) => {
  return PCI_kcal_kg + 598 * (9 * MS / 100 * MV / 100 * H / 100 + (100 - MS) / 100);
};

export const density_combustible = (type_comb) => {
  const values = {
    'Gaz naturel': 0.87,
    'Fioul': 0.84
  };
  return values[type_comb] || 0;
};

export const Rho_combustible = (type_comb) => {
  return density_combustible(type_comb);
};

export const PCI = (C, H, O, n, S, MS, MV) => {
  const PCIkcal = 81.4 * C + 285.6 * H + 21.6 * S - 30 * (O + n);
  return (MS / 100) * (MV / 100) * PCIkcal - 598 * (1 - MS / 100);
};

// ============================================
// FONCTIONS AIR ET COMBUSTION
// ============================================
export const Masse_Air_Instrumentation = (DebitCarbone, DebitHydrogene, DebitSoufre, DebitOxygene) => {
  return ((2.6644 * DebitCarbone + 7.9365 * DebitHydrogene + 0.9979 * DebitSoufre - DebitOxygene) * 4.32 * (1 + 40 / 100)) * 4 / 100;
};

export const Masse_Air_Comb_gaz = (DebitComb, ExcesAirComb, TauxCComb, TauxHComb, TauxSComb, TauxOComb) => {
  return DebitComb * (2.6644 * TauxCComb / 100 + 7.9365 * TauxHComb / 100 + 0.9979 * TauxSComb / 100 - TauxOComb / 100) * 4.310055 * (1 + ExcesAirComb / 100);
};

export const MasseAir = (DebitCarbone, DebitHydrogene, DebitSoufre, DebitOxygene) => {
  return ((2.6644 * DebitCarbone + 7.9365 * DebitHydrogene + 0.9979 * DebitSoufre - DebitOxygene) * 4.310055 * (1 + 40 / 100));
};

export const Vol_Air = (DebitCarbone, DebitHydrogene, DebitSoufre, DebitOxygene) => {
  const Masse_Air = MasseAir(DebitCarbone, DebitHydrogene, DebitSoufre, DebitOxygene);
  return Masse_Air / 1.293017;
};

export const Mole_Excess_O2 = (Exces, MasseAir, MasseAirInstrum) => {
  return ((MasseAir * (1 - 1 / (1 + Exces / 100)) * 1 / 4.310055) + (MasseAirInstrum * 1 / 4.310055)) * 1000 / 32;
};

// ============================================
// FONCTIONS NOx ET COMBUSTION INCOMPLÈTE
// ============================================
export const MoleNOx = (tpMS, tpMV, tpPCI, Qboue, TempFreeBoard, MoleO2, MoleAzote) => {
  tpMS = tpMS / 100;
  tpMV = tpMV / 100;
  const PCIboueBrute = ((tpMS * tpMV * tpPCI - (1 - tpMS) * 598) * Qboue);
  
  if (PCIboueBrute >= 100) {
    const kgNOx = Math.pow(PCIboueBrute / (1.87 * Math.pow(10, 6)), 1.18);
    return (kgNOx / 30.008) * 1000;
  } else {
    return Math.sqrt(21.9 * Math.exp(-43400 / (2 * (TempFreeBoard + 273))) * MoleO2 * MoleAzote);
  }
};

export const PCI_incomplete = (MFCOTot, MFH2Tot) => {
  return (2415 * MFCOTot + 28240 * MFH2Tot) * 0.001163;
};

// ============================================
// FONCTIONS HYDRAULIQUES ET THERMIQUES
// ============================================
export const choix_R = (Masse_eau) => {
  const D = Masse_eau / 530;
  
  if (D <= 6.157521601) return 'R28';
  if (D <= 10.1787602) return 'R36';
  if (D <= 14.52201204) return 'R43';
  if (D <= 19.63495408) return 'R50';
  if (D <= 24.6300864) return 'R56';
  if (D <= 31.17245311) return 'R63';
  if (D <= 40.71504079) return 'R72';
  return null;
};

export const Calcul_DH_Voute = (Pvoute, TempAir, VitesseTuyere) => {
  const PoidsAir = 0.001293 * (10.33 + (Pvoute / 1000)) / 10.33 * 273.159 / (TempAir + 273.159);
  return (1.8 * PoidsAir * Math.pow(VitesseTuyere, 2)) / (2 * 9.81);
};

export const PFreeBoard = (Pvoute, DH) => {
  return (Pvoute - DH * 1000 - 1500 - 50);
};

// ============================================
// FONCTIONS ÉCHANGEUR DE CHALEUR
// ============================================
export const Coef_Hint = (Vitesse_Air) => {
  return 100 * Math.log(0.077 * Vitesse_Air + 1);
};

export const D_TLM = (T_fumee_sortie, T_fumee_entree, T_air_sortie, T_air_entree) => {
  return ((T_fumee_sortie - T_air_entree) - (T_fumee_entree - T_air_sortie)) / Math.log((T_fumee_sortie - T_air_entree) / (T_fumee_entree - T_air_sortie));
};

export const Fact_UA = (QFumees, D_TLM) => {
  const F = 1;
  return QFumees / (F * D_TLM);
};

export const Coef_Hext = (Vitesse_Fumees) => {
  return 54 * Math.log(0.15 * Vitesse_Fumees + 1);
};

export const Fact_U = (coefHext, CoefHint) => {
  return 1 / ((1 / coefHext) + (1 / CoefHint));
};

export const Fact_U_Encrasse = (FactU, EncrasseEchg) => {
  return FactU / (1 + EncrasseEchg);
};

export const Fact_A = (FactUA, FactUEncrasse) => {
  return FactUA / FactUEncrasse;
};

// ============================================
// ⚠️ DOUBLONS DÉTECTÉS - cp_air et cp_dt_h2o
// ============================================
// VERSION 1 (ancienne formule avec facteur 4.1868/3600)
export const cp_air = (T) => {
  let cp = (0.241 * T + 0.000044 * Math.pow(T, 2) / 2);
  return cp * 4.1868 / 3600;
};

export const cp_dt_h2o = (T) => {
  let cp = (0.427 * T + 0.000161 / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

// VERSION 2 (nouvelle formule simplifiée) - UTILISÉE PAR DÉFAUT
//export const cp_air = (T) => {return 1.005 + 0.00008 * T;};

//export const cp_dt_h2o = (T) => {
 // return 1.86 + 0.0004 * T;};

// ============================================
// CHALEURS SPÉCIFIQUES (anciennes formules)
// ============================================
export const cp_h2o = (T) => {
  let cp = (0.427 * T + 0.000161 / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_co2 = (T) => {
  let cp = (0.226 * T + 93 * Math.pow(10, -6) / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_n2 = (T) => {
  let cp = (0.239 * T + 0.000054 / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_o2 = (T) => {
  let cp = (0.225 * T + 0.000049 / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_so2 = (T) => {
  let cp = (0.164 * T + 0.000051 / 2 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_hcl = (T) => {
  let cp = (0.19 * T + 23 * Math.pow(T, 2) / 2000000);
  return cp * 4.1868 / 3600;
};

export const cp_dt_h2 = (T) => {
  let cp = (3.393 * T + 401.8 / 2000000 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

export const cp_dt_co = (T) => {
  let cp = (0.2473 * T + 42.84 / 2000000 * Math.pow(T, 2));
  return cp * 4.1868 / 3600;
};

// ============================================
// CHALEURS SPÉCIFIQUES ET ENTHALPIES (nouvelles)
// ============================================
export const CpL_T = (T) => {
  return 4.186 + 0.0005 * T;
};

export const fh_MS_kW = (T, masse_kg_h) => {
  const cp_MS = 1.5;
  return cp_MS * masse_kg_h * T / 3600;
};

export const fh_MM_kW = (T, masse_kg_h) => {
  const cp_MM = 0.8;
  return cp_MM * masse_kg_h * T / 3600;
};

export const fh_HCl_kW = (T, masse_kg_h) => {
  const cp_HCl = 0.8 + 0.0002 * T;
  return cp_HCl * masse_kg_h * T / 3600;
};

export const fh_CO2_kW = (T, masse_kg_h) => {
  const cp_CO2 = 0.844 + 0.0004 * T;
  return cp_CO2 * masse_kg_h * T / 3600;
};

export const fh_CO_kW = (T, masse_kg_h) => {
  const cp_CO = 1.04 + 0.0002 * T;
  return cp_CO * masse_kg_h * T / 3600;
};

export const fh_H2O = (T) => {
  return 2501.6 + 1.86 * T;
};

export const fh_H2_kW = (T, masse_kg_h) => {
  const cp_H2 = 14.3;
  return cp_H2 * masse_kg_h * T / 3600;
};

export const fh_O2_kW = (T, masse_kg_h) => {
  const cp_O2 = 0.918 + 0.0002 * T;
  return cp_O2 * masse_kg_h * T / 3600;
};

export const fh_N2_kW = (T, masse_kg_h) => {
  const cp_N2 = 1.04 + 0.0001 * T;
  return cp_N2 * masse_kg_h * T / 3600;
};

export const fh_SO2_kW = (T, masse_kg_h) => {
  const cp_SO2 = 0.64 + 0.0003 * T;
  return cp_SO2 * masse_kg_h * T / 3600;
};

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
  const Q_recupere = (Hf_avant - Hf_apres) * Rdt_HX;
  const cp_moyen_air = cp_air((T_air_initial + 200) / 2);
  const cp_moyen_h2o = cp_dt_h2o((T_air_initial + 200) / 2);
  const deltaT = Q_recupere * 3600 / (masse_air_sec * cp_moyen_air + masse_eau_air * cp_moyen_h2o);
  return T_air_initial + deltaT;
};