import React, { useState, useEffect, useMemo } from 'react';

import { getTranslatedParameter, getLanguageCode } from '../../F_Gestion_Langues/Fonction_Traduction';
import { translations } from './FB_traduction';


import { molarMasses, massVolumique} from '../../A_Transverse_fonction/constantes';

import SchemaProcessus from './SchemaProcessus'; 
const CombustionTab = ({ innerData, onDataChange, currentLanguage = 'fr' }) => {
  
  // ============================================
  // CONSTANTES
  // ============================================
  
  const fuelProperties = {
    'GAZ': {
      density: 0.75,
      pci: 8570,
      r0: 9.52,
      v0: 10.52,
      composition: 'Méthane (CH₄) principal composant'
    },
    'BIOGAZ': {
      density: 1.15,
      pci: 5000,
      r0: 5.71,
      v0: 6.21,
      composition: 'CH₄ (50-70%), CO₂ (25-40%), traces H₂S'
    },
    'FIOUL': {
      density: 850,
      pci: 9800,
      r0: 10.65,
      v0: 11.15,
      composition: 'Hydrocarbures lourds (C₁₂-C₂₀)'
    }
  };


  const o2Ratio = { C: 2.67, H: 8.00, O: -1.00, N: 0.00, S: 1.00, Cl: 0.00 };

  // ============================================
  // ÉTATS LOCAUX
  // ============================================
  
  const [combustion, setCombustion] = useState({
    fuelType: 'GAZ',
    fuelDensity: '0.75',
    fuelPCI: '8570',
    excessAir: '20',
    waterContent: '0.0728',
    coolingWater: '0',
    gasMass: '0',
    wetAirMass: 0,
    airHumidityMass: 0,
    sweepAirVolume: 0,
    waterFlow: 0,
    paramR0: 0,
    paramV0: 0,
    paramB1: 0,
    so2Recovery: '0'
  });

  const [airCombustion, setAirCombustion] = useState({
    airBoueC: '',
    airBoueH: '',
    airBoueO: '',
    airBoueN: '',
    airBoueS: '',
    airBoueCl: '0',
    airGazC: '75',
    airGazH: '25',
    airGazO: '0',
    airGazN: '0',
    airGazS: '0',
    airGazCl: '0',
    moleO2Excess: 0,
    masseAirSecComburant: 0,
    volumeAirSec: 0,
    volumeHumiditeAirTotal: 0,
    volumeTOT: 0,
    airSecCombustionTotale: 0,
    volumeAirCombustionTotal: 0
  });

  const [flueGas, setFlueGas] = useState({
    // Moles
    moles: {
      C: 0,
      H: 0,
      O2: 0,
      N: 0,
      SO2: 0,
      HCl: 0,
      CO2: 0,
      CO: 0,
      H2O: 0,
      H2: 0,
      O2exces: 0,
      NOX: 0,
      N2: 0
    },
    // Masses (kg/h)
    masses: {
      SO2: 0,
      HCl: 0,
      CO2: 0,
      CO: 0,
      H2O: 0,
      H2: 0,
      O2exces: 0,
      NOX: 0,
      N2: 0,
      SO2reel: 0
    },
    // Volumes (Nm³/h)
    volumes: {
      SO2: 0,
      HCl: 0,
      CO2: 0,
      CO: 0,
      H2O: 0,
      H2: 0,
      O2exces: 0,
      NOX: 0,
      N2: 0,
      SO2reel: 0
    },
    totaux: {
      masseHumide: 0,
      masseSeche: 0,
      volumeHumide: 0,
      volumeSec: 0
    }
  });

  // États pour les températures et paramètres thermiques
  const [tempBoueEntree, setTempBoueEntree] = useState(20);
  const [tempFumeeVoute, setTempFumeeVoute] = useState(850);
  const [tempAirFluidisationAv, setTempAirFluidisationAv] = useState(20);
  const [tempAirSecondaire, setTempAirSecondaire] = useState(20);
  const [masseAirSecondaire, setMasseAirSecondaire] = useState(2000);
  const [tempAirTertiaire, setTempAirTertiaire] = useState(20);
  const [masseAirTertiaire, setMasseAirTertiaire] = useState(1500);
  const [pertesThermiquesPercent, setPertesThermiquesPercent] = useState(5);
  const [tempAirBalayage, setTempAirBalayage] = useState(20);
  const [tempFumeeApresWHB, setTempFumeeApresWHB] = useState(450);
  const [tempFumeeApresHX, setTempFumeeApresHX] = useState(180);
  const [rendementHX, setRendementHX] = useState(0.85);
  const [tempFumeeFourApresPrech, setTempFumeeFourApresPrech] = useState(320);
  const [tempEauRefroidIn, setTempEauRefroidIn] = useState(10);
  const [debitEauRefroid, setDebitEauRefroid] = useState(5000);
  const [tempEauRefroidOut, setTempEauRefroidOut] = useState(40);

  // États pour le bilan thermique
  const [bilanThermique, setBilanThermique] = useState({
    // Entrées
    H_in_1_matiere_minerale: 0,
    H_in_2_energie_nette_boue: 0,
    H_in_3_air_fluidisation: 0,
    H_in_4_air_secondaire: 0,
    H_in_5_air_tertiaire: 0,
    H_in_6_air_balayage: 0,
    H_in_7_gaz: 0,
    H_in_total: 0,
    
    // Sorties
    H_out_1_pertes: 0,
    H_out_2_fumee_voute: 0,
    H_out_3_fumee_apres_WHB: 0,
    H_out_4_fumee_apres_HX: 0,
    H_out_5_air_apres_prechauffe: 0,
    H_out_6_fumee_four_apres_prech: 0,
    H_out_7_eau_refroid_in: 0,
    H_out_8_eau_refroid_out: 0,
    H_out_total: 0,
    
    // Détails boue entrée
    H_MV_boue_entree: 0,
    H_MS_boue_entree: 0,
    H_Evap_boue_entree: 0,
    
    // Températures calculées
    Tair_apres_prechauffe: 0,
    
    // Débits calculés
    Q_gaz_Nm3_h: 0,
    Q_gaz_kg_h: 0,
    
    // Info itération
    iteration: 0
  });

  // ============================================
  // FONCTIONS THERMODYNAMIQUES
  // ============================================

  // Chaleur spécifique de l'air (kJ/kg·K) en fonction de la température (°C)
  const cp_air = (T) => {
    // Approximation polynomiale
    return 1.005 + 0.00008 * T;
  };

  // Chaleur spécifique de la vapeur d'eau (kJ/kg·K)
  const cp_dt_h2o = (T) => {
    return 1.86 + 0.0004 * T;
  };

  // Chaleur spécifique de l'eau liquide (kJ/kg·K)
  const CpL_T = (T) => {
    return 4.186 + 0.0005 * T;
  };

  // Enthalpie de la matière sèche (kW)
  const fh_MS_kW = (T, masse_kg_h) => {
    // Chaleur spécifique moyenne de la matière sèche ≈ 1.5 kJ/kg·K
    const cp_MS = 1.5;
    return cp_MS * masse_kg_h * T / 3600;
  };

  // Enthalpie de la matière minérale (kW)
  const fh_MM_kW = (T, masse_kg_h) => {
    // Chaleur spécifique moyenne de la matière minérale ≈ 0.8 kJ/kg·K
    const cp_MM = 0.8;
    return cp_MM * masse_kg_h * T / 3600;
  };

  // Enthalpie HCl (kW)
  const fh_HCl_kW = (T, masse_kg_h) => {
    const cp_HCl = 0.8 + 0.0002 * T;
    return cp_HCl * masse_kg_h * T / 3600;
  };

  // Enthalpie CO2 (kW)
  const fh_CO2_kW = (T, masse_kg_h) => {
    const cp_CO2 = 0.844 + 0.0004 * T;
    return cp_CO2 * masse_kg_h * T / 3600;
  };

  // Enthalpie CO (kW)
  const fh_CO_kW = (T, masse_kg_h) => {
    const cp_CO = 1.04 + 0.0002 * T;
    return cp_CO * masse_kg_h * T / 3600;
  };

  // Enthalpie H2O vapeur (kJ/kg)
  const fh_H2O = (T) => {
    // Enthalpie de vaporisation à 0°C + chaleur sensible
    return 2501.6 + 1.86 * T;
  };

  // Enthalpie H2 (kW)
  const fh_H2_kW = (T, masse_kg_h) => {
    const cp_H2 = 14.3;
    return cp_H2 * masse_kg_h * T / 3600;
  };

  // Enthalpie O2 (kW)
  const fh_O2_kW = (T, masse_kg_h) => {
    const cp_O2 = 0.918 + 0.0002 * T;
    return cp_O2 * masse_kg_h * T / 3600;
  };

  // Enthalpie N2 (kW)
  const fh_N2_kW = (T, masse_kg_h) => {
    const cp_N2 = 1.04 + 0.0001 * T;
    return cp_N2 * masse_kg_h * T / 3600;
  };

  // Enthalpie SO2 (kW)
  const fh_SO2_kW = (T, masse_kg_h) => {
    const cp_SO2 = 0.64 + 0.0003 * T;
    return cp_SO2 * masse_kg_h * T / 3600;
  };

  // Enthalpie totale des fumées (kW)
  const Hfvoute_kW = (T, m_hcl, m_co2, m_co, m_h2o, m_h2, m_O2exces, m_n2, m_so2reel) => {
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

  // Température de l'air après préchauffage
  const Tair_fluide_FB = (Hf_avant, Hf_apres, T_air_initial, Rdt_HX, masse_air_sec, masse_eau_air) => {
    // Énergie récupérée par l'échangeur
    const Q_recupere = (Hf_avant - Hf_apres) * Rdt_HX;
    
    // Température de l'air en sortie d'échangeur
    // Q_recupere = masse_air * cp_air * (T_sortie - T_entree) + masse_eau * cp_h2o * (T_sortie - T_entree)
    const cp_moyen_air = cp_air((T_air_initial + 200) / 2); // Estimation
    const cp_moyen_h2o = cp_dt_h2o((T_air_initial + 200) / 2);
    
    const deltaT = Q_recupere * 3600 / (masse_air_sec * cp_moyen_air + masse_eau_air * cp_moyen_h2o);
    
    return T_air_initial + deltaT;
  };

  // ============================================
  // FONCTIONS DE CALCUL
  // ============================================

  const handleFuelTypeChange = (fuelType) => {
    setCombustion(prev => ({
      ...prev,
      fuelType: fuelType
    }));

    if (fuelType && fuelProperties[fuelType]) {
      const props = fuelProperties[fuelType];
      setCombustion(prev => ({
        ...prev,
        fuelDensity: props.density,
        fuelPCI: props.pci
      }));
    } else {
      setCombustion(prev => ({
        ...prev,
        fuelDensity: '-',
        fuelPCI: '-'
      }));
    }
  };

  const syncAirCombustionWithCHONS = () => {
    setAirCombustion(prev => ({
      ...prev,
      airBoueC: innerData.C_percent || '',
      airBoueH: innerData.H_percent || '',
      airBoueO: innerData.O_percent || '',
      airBoueN: innerData.N_percent || '',
      airBoueS: innerData.S_percent || '',
      airBoueCl: innerData.Cl_percent || '0',
    }));
  };

  // Calcul de la masse d'air de combustion
  const calculateAirMass = (massC, massH, massS, massO) => {
    const molesC = massC /molarMasses.C;
    const molesH = massH /molarMasses.H;
    const molesS = massS /molarMasses.S;
    const molesO = massO /molarMasses.O;
    
    const molesO2Needed = molesC + molesH / 4 + molesS - molesO / 2;
    return molesO2Needed *molarMasses.O2 * 4.31; // 4.31 = ratio air/O2
  };

  // Calcul du volume d'air
  const calculateAirVolume = (massC, massH, massS, massO) => {
    const airMass = calculateAirMass(massC, massH, massS, massO);
    return airMass / 1.293; // densité de l'air
  };

  // Calcul des moles d'O2 en excès
  const calculateExcessO2Moles = (excessAir, airMass) => {
    return (airMass * (excessAir / 100) / 4.31055) * 1000 / 32;
  };

  // Calcul des NOx (formule simplifiée)
  const calculateNOx = (siccite, volatilePercent, pciBoue, masseBrute) => {
    // Formule empirique basée sur les caractéristiques de la boue
    const baseNOx = masseBrute * volatilePercent / 100 * 0.002; // Facteur empirique
    return baseNOx * 1000 /molarMasses.NOX; // Conversion en moles
  };

  const updateCombustionCalculations = () => {
    const fuelType = combustion.fuelType;
    const excessAir = Number(combustion.excessAir) || 0;
    const waterContent = Number(combustion.waterContent) || 0;
    const coolingWater = Number(combustion.coolingWater) || 0;
    const gasMass = Number(combustion.gasMass) || 0;
    const volatileMatterKg = innerData.volatileMatterKg || 0;

    if (fuelType && fuelProperties[fuelType]) {
      const props = fuelProperties[fuelType];

      const stoechiometricAir = gasMass * props.v0 * 1.293;
      const wetAirMass = stoechiometricAir * (1 + excessAir / 100);
      const airHumidityMass = wetAirMass * waterContent;
      const sweepAirVolume = wetAirMass / 1.293;
      const waterFlow = airHumidityMass + coolingWater;
      const paramR0 = props.r0 * (1 + excessAir / 100);
      const paramV0 = props.v0 * (1 + excessAir / 100);
      const paramB1 = volatileMatterKg && gasMass ?
        (gasMass * props.pci) / (volatileMatterKg + gasMass) : 0;

      setCombustion(prev => ({
        ...prev,
        wetAirMass: wetAirMass.toFixed(1),
        airHumidityMass: airHumidityMass.toFixed(2),
        sweepAirVolume: sweepAirVolume.toFixed(1),
        waterFlow: waterFlow.toFixed(1),
        paramR0: paramR0.toFixed(2),
        paramV0: paramV0.toFixed(2),
        paramB1: paramB1.toFixed(2)
      }));

      updateAirCombustionCalculations(excessAir, gasMass, volatileMatterKg, waterContent);
    }
  };

  const updateAirCombustionCalculations = (excessAir, gasMass, volatileMatterKg, waterContent) => {
    const elements = ['C', 'H', 'O', 'N', 'S', 'Cl'];
    
    let totalMolesO2 = 0;
    let totalMassAir = 0;

    elements.forEach(elem => {
      const bouePercent = Number(airCombustion[`airBoue${elem}`]) || 0;
      const gazPercent = Number(airCombustion[`airGaz${elem}`]) || 0;

      const masseBoue = volatileMatterKg * (bouePercent / 100);
      const masseGaz = gasMass * (gazPercent / 100);

      const molesBoue = masseBoue /molarMasses[elem];
      const molesGaz = masseGaz /molarMasses[elem];

      const molesO2Needed = (molesBoue + molesGaz) * (o2Ratio[elem] /molarMasses[elem]);
      const masseAirComp = molesO2Needed * 32 * 4.31;

      totalMolesO2 += molesO2Needed;
      totalMassAir += masseAirComp;
    });

    const molesO2Excess = totalMolesO2 * (excessAir / 100);
    const masseAirExcess = molesO2Excess * 32 * 4.31;

    const masseAirSecTotal = totalMassAir + masseAirExcess;
    const volumeAirSec = masseAirSecTotal / 1.293;
    const volumeHumidite = volumeAirSec * waterContent * 0.804;
    const volumeTotal = volumeAirSec + volumeHumidite;

    setAirCombustion(prev => ({
      ...prev,
      moleO2Excess: molesO2Excess.toFixed(2),
      masseAirSecComburant: masseAirSecTotal.toFixed(2),
      volumeAirSec: volumeAirSec.toFixed(2),
      volumeHumiditeAirTotal: volumeHumidite.toFixed(2),
      volumeTOT: volumeTotal.toFixed(2),
      airSecCombustionTotale: masseAirSecTotal.toFixed(2),
      volumeAirCombustionTotal: volumeTotal.toFixed(2)
    }));
  };

  // ============================================
  // CALCUL DES FUMÉES
  // ============================================

  const calculateFlueGas = () => {
    const gasMass = Number(combustion.gasMass) || 0;
    const volatileMatterKg = innerData.volatileMatterKg || 0;
    const excessAir = Number(combustion.excessAir) || 0;
    const waterContent = Number(combustion.waterContent) || 0;
    const coolingWater = Number(combustion.coolingWater) || 0;
    const so2Recovery = Number(combustion.so2Recovery) || 0;
    const masseAirSecComburant = Number(airCombustion.masseAirSecComburant) || 0;
    const wetAirMass = Number(combustion.wetAirMass) || 0;

    // Masses des composants de boue
    const massesBoue = {
      C: (Number(airCombustion.airBoueC) || 0) / 100 * volatileMatterKg,
      H: (Number(airCombustion.airBoueH) || 0) / 100 * volatileMatterKg,
      O: (Number(airCombustion.airBoueO) || 0) / 100 * volatileMatterKg,
      N: (Number(airCombustion.airBoueN) || 0) / 100 * volatileMatterKg,
      S: (Number(airCombustion.airBoueS) || 0) / 100 * volatileMatterKg,
      Cl: (Number(airCombustion.airBoueCl) || 0) / 100 * volatileMatterKg
    };

    // Masses des composants de gaz
    const massesGaz = {
      C: (Number(airCombustion.airGazC) || 0) / 100 * gasMass,
      H: (Number(airCombustion.airGazH) || 0) / 100 * gasMass,
      O: (Number(airCombustion.airGazO) || 0) / 100 * gasMass,
      N: (Number(airCombustion.airGazN) || 0) / 100 * gasMass,
      S: (Number(airCombustion.airGazS) || 0) / 100 * gasMass,
      Cl: (Number(airCombustion.airGazCl) || 0) / 100 * gasMass
    };

    // Calcul de la masse d'air de combustion pour boue
    const masseAirSecBoue = calculateAirMass(
      massesBoue.C,
      massesBoue.H,
      massesBoue.S,
      massesBoue.O
    );

    const masseAirSecGaz = calculateAirMass(
      massesGaz.C,
      massesGaz.H,
      massesGaz.S,
      massesGaz.O
    );

    // Volume d'humidité de l'air de combustion
    const volumeHumiditeBoue = masseAirSecBoue * waterContent;
    const volumeHumiditeGaz = masseAirSecGaz * waterContent;

    // CALCUL DES MOLES
    // Moles des boues
    const molesBoue = {
      C: massesBoue.C /molarMasses.C * 1000,
      H: (massesBoue.H /molarMasses.H + 2 * coolingWater /molarMasses.H2O) * 1000,
      O: (massesBoue.O /molarMasses.O + coolingWater /molarMasses.H2O + 
          (masseAirSecBoue / 4.310055 + wetAirMass / 4.32) /molarMasses.O) * 1000,
      N: (massesBoue.N + masseAirSecBoue * (1 - 1 / 4.310055) + 
          wetAirMass * (1 - 1 / 4.32)) * 1000 /molarMasses.N,
      S: massesBoue.S /molarMasses.S * 1000,
      Cl: massesBoue.Cl /molarMasses.Cl * 1000
    };

    // Moles du gaz
    const molesGaz = {
      C: massesGaz.C /molarMasses.C * 1000,
      H: (massesGaz.H /molarMasses.H + 2 * volumeHumiditeGaz /molarMasses.H2O) * 1000,
      O: (massesGaz.O /molarMasses.O + volumeHumiditeGaz /molarMasses.H2O + 
          masseAirSecGaz / 4.310055 /molarMasses.O) * 1000,
      N: (massesGaz.N + masseAirSecGaz * (1 - 1 / 4.310055)) * 1000 /molarMasses.N,
      S: massesGaz.S /molarMasses.S * 1000,
      Cl: massesGaz.Cl /molarMasses.Cl * 1000
    };

    // MOLES DE FUMÉES TOTALES
    const molesFumees = {
      C: molesBoue.C + molesGaz.C,
      H: molesBoue.H + molesGaz.H,
      O2: molesBoue.O + molesGaz.O,
      N: molesBoue.N + molesGaz.N,
      SO2: molesBoue.S + molesGaz.S,
      HCl: molesBoue.Cl + molesGaz.Cl
    };

    // Calcul CO2 et CO (équilibre de combustion)
    molesFumees.CO2 = (molesFumees.C * Math.pow(molesFumees.O2, 0.5)) / 
                      (0.5 * Math.pow(10, -1) + Math.pow(molesFumees.O2, 0.5));
    molesFumees.CO = molesFumees.C - molesFumees.CO2;

    // Moles O2 en excès
    const molesO2ExcessBoue = calculateExcessO2Moles(excessAir, masseAirSecBoue);
    const molesO2ExcessGaz = calculateExcessO2Moles(excessAir, masseAirSecGaz);
    molesFumees.O2exces = molesO2ExcessBoue + molesO2ExcessGaz;

    // Paramètre B1 pour H2O
    const paramB1 = molesFumees.O2 - 2 * molesFumees.C - 
                    2 * molesFumees.O2exces - 2 * molesFumees.SO2;
    molesFumees.H2O = paramB1 + molesFumees.CO;
    molesFumees.H2 = 0; // Négligeable dans la plupart des cas

    // Calcul NOx
    const siccite = innerData.siccite || 0;
    const volatilePercent = innerData.volatileMatterPercent || 0;
    const pciBoue = innerData.pciKcalKgMV || 0;
    const masseBrute = innerData.wetMassKgH || 0;
    molesFumees.NOX = calculateNOx(siccite, volatilePercent, pciBoue, masseBrute);

    // Calcul N2
    molesFumees.N2 = (molesFumees.N - molesFumees.NOX) / 2;

    // CALCUL DES MASSES (kg/h)
    const masses = {
      SO2: molesFumees.SO2 *molarMasses.SO2 / 1000,
      HCl: molesFumees.HCl *molarMasses.HCl / 1000,
      CO2: molesFumees.CO2 *molarMasses.CO2 / 1000,
      CO: molesFumees.CO *molarMasses.CO / 1000,
      H2O: molesFumees.H2O *molarMasses.H2O / 1000,
      H2: molesFumees.H2 *molarMasses.H2 / 1000,
      O2exces: molesFumees.O2exces *molarMasses.O2 / 1000,
      NOX: molesFumees.NOX *molarMasses.NOX / 1000,
      N2: molesFumees.N2 *molarMasses.N2 / 1000
    };
    masses.SO2reel = masses.SO2 * (1 - so2Recovery / 100);

    // Totaux de masse
    const masseHumideTot = masses.SO2reel + masses.N2 + masses.NOX + 
                           masses.O2exces + masses.H2O + masses.CO + 
                           masses.CO2 + masses.HCl;
    const masseSecheTot = masseHumideTot - masses.H2O;

    // CALCUL DES VOLUMES (Nm³/h)
    const volumes = {
      SO2: masses.SO2 /massVolumique.SO2,
      HCl: masses.HCl /massVolumique.HCl,
      CO2: masses.CO2 /massVolumique.CO2,
      CO: masses.CO /massVolumique.CO,
      H2O: masses.H2O /massVolumique.H2O,
      H2: masses.H2 /massVolumique.H2,
      O2exces: masses.O2exces /massVolumique.O2,
      NOX: masses.NOX /massVolumique.NOX,
      N2: masses.N2 /massVolumique.N2,
      SO2reel: masses.SO2reel /massVolumique.SO2
    };

    // Totaux de volume
    const volumeHumideTot = volumes.SO2reel + volumes.N2 + volumes.NOX + 
                            volumes.O2exces + volumes.H2O + volumes.CO + 
                            volumes.CO2 + volumes.HCl;
    const volumeSecTot = volumeHumideTot - volumes.H2O;

    setFlueGas({
      moles: molesFumees,
      masses: masses,
      volumes: volumes,
      totaux: {
        masseHumide: masseHumideTot,
        masseSeche: masseSecheTot,
        volumeHumide: volumeHumideTot,
        volumeSec: volumeSecTot
      }
    });
  };

  // ============================================
  // CALCUL DU BILAN THERMIQUE ITÉRATIF
  // ============================================

  const calculateBilanThermiqueIteratif = () => {
    const MAX_ITERATIONS = 4;
    let Q_gaz_kg_h_current = 0; // Initialisation à 0 pour la première itération
    let Q_gaz_Nm3_h_current = 0;
    let bilanResults = null;

    // Boucle de 4 itérations
    for (let iteration = 0; iteration < MAX_ITERATIONS; iteration++) {
      const pciBoue = innerData.pciKcalKgMV || 0;
      const volatileMatterKg = innerData.volatileMatterKg || 0;
      const dryMassKg = innerData.dryMassKgH || 0;
      const waterMassKg = (innerData.wetMassKgH || 0) - dryMassKg;
      const mineralMassKg = innerData.mineralMatterKg || 0;
      const masseAirSecComburant = Number(airCombustion.masseAirSecComburant) || 0;
      const fuelPCI = Number(combustion.fuelPCI) || 0;

      // ===== ENTRÉES =====

      // 1. Boue entrée
      const H_MV_boue_entree = pciBoue * volatileMatterKg * 4.1868 / 3600;
      const H_MS_boue_entree = fh_MS_kW(tempBoueEntree, dryMassKg);
      const H_Evap_boue_entree = waterMassKg * (4.1868 * tempBoueEntree - 2501.6) / 3600;
      const H_NETTE_BOUE = H_MV_boue_entree + H_MS_boue_entree + H_Evap_boue_entree;

      // 2. Matière minérale
      const H_matiere_minerale = fh_MM_kW(tempFumeeVoute, mineralMassKg);

      // 3. Air de fluidisation avant préchauffage
      const masse_eau_dans_air_comburant = 0.0728 * masseAirSecComburant;
      const H_air_fluidisation_av_prechauffe = 
        (cp_air(tempAirFluidisationAv) * masseAirSecComburant +
        cp_dt_h2o(tempAirFluidisationAv) * masse_eau_dans_air_comburant) * tempAirFluidisationAv / 3600;

      // 4. Air secondaire
      const masse_eau_dans_air_secondaire = 0.0728 * masseAirSecondaire;
      const H_air_secondaire = 
        (cp_air(tempAirSecondaire) * masseAirSecondaire +
        cp_dt_h2o(tempAirSecondaire) * masse_eau_dans_air_secondaire) * tempAirSecondaire / 3600;

      // 5. Air tertiaire
      const masse_eau_dans_air_tertiaire = 0.0728 * masseAirTertiaire;
      const H_air_tertiaire = 
        (cp_air(tempAirTertiaire) * masseAirTertiaire +
        cp_dt_h2o(tempAirTertiaire) * masse_eau_dans_air_tertiaire) * tempAirTertiaire / 3600;

      // 6. Air balayage instrumentation
      const tempAirSoufflante = tempAirBalayage + 45;
      const masseAirBalayage = Number(combustion.sweepAirVolume) * 1.293 || 0;
      const masse_eau_air_balayage = 0.0728 * masseAirBalayage;
      const H_air_balayage = 
        (cp_air(tempAirSoufflante) * masseAirBalayage +
        cp_dt_h2o(tempAirSoufflante) * masse_eau_air_balayage) * tempAirSoufflante / 3600;

      // ===== SORTIES =====

      // 1. Pertes thermiques
      const Pertes_thermiques = pciBoue * volatileMatterKg * pertesThermiquesPercent / 100 / 3600 * 4.1868;

      // 2. Fumées sortie four (voûte)
      const Hf_voute = Hfvoute_kW(
        tempFumeeVoute,
        flueGas.masses.HCl,
        flueGas.masses.CO2,
        flueGas.masses.CO,
        flueGas.masses.H2O,
        flueGas.masses.H2,
        flueGas.masses.O2exces,
        flueGas.masses.N2,
        flueGas.masses.SO2reel
      );

      // 3. Fumées après WHB
      const Hf_apres_WHB = Hfvoute_kW(
        tempFumeeApresWHB,
        flueGas.masses.HCl,
        flueGas.masses.CO2,
        flueGas.masses.CO,
        flueGas.masses.H2O,
        flueGas.masses.H2,
        flueGas.masses.O2exces,
        flueGas.masses.N2,
        flueGas.masses.SO2reel
      );

      // 4. Fumées après HX
      const Hf_apres_HX = Hfvoute_kW(
        tempFumeeApresHX,
        flueGas.masses.HCl,
        flueGas.masses.CO2,
        flueGas.masses.CO,
        flueGas.masses.H2O,
        flueGas.masses.H2,
        flueGas.masses.O2exces,
        flueGas.masses.N2,
        flueGas.masses.SO2reel
      );

      // 5. Température air après préchauffage
      const Tair_apres_prechauffe = Tair_fluide_FB(
        Hf_voute,
        Hf_apres_HX,
        tempAirFluidisationAv,
        rendementHX,
        masseAirSecComburant,
        masseAirSecComburant * 0.0728
      );

      const Hair_apres_prechauffage = 
        (cp_air(Tair_apres_prechauffe) * masseAirSecComburant +
        cp_dt_h2o(Tair_apres_prechauffe) * masseAirSecComburant * 0.0728) * Tair_apres_prechauffe / 3600;

      // 6. Fumées four après préchauffage
      const Hf_four_apres_prech = Hfvoute_kW(
        tempFumeeFourApresPrech,
        flueGas.masses.HCl,
        flueGas.masses.CO2,
        flueGas.masses.CO,
        flueGas.masses.H2O,
        flueGas.masses.H2,
        flueGas.masses.O2exces,
        flueGas.masses.N2,
        flueGas.masses.SO2reel
      );

      // 7. Eau de refroidissement entrée
      const Heau_refroid_in = debitEauRefroid * CpL_T(tempEauRefroidIn) * tempEauRefroidIn / 3600;

      // 8. Eau de refroidissement sortie
      const Heau_refroid_out = debitEauRefroid * CpL_T(tempEauRefroidOut) * tempEauRefroidOut / 3600;

      // ===== BILAN =====

      // Calcul de l'énergie apportée par le gaz (par bilan)
      const H_in_sans_gaz = H_NETTE_BOUE + Hair_apres_prechauffage + H_air_balayage + 
                            H_air_secondaire + H_air_tertiaire;
      const H_out = H_matiere_minerale + Hf_voute + Pertes_thermiques;
      const H_gaz = H_out - H_in_sans_gaz;

      // Débit de gaz calculé pour l'itération suivante
      Q_gaz_Nm3_h_current = H_gaz > 0 ? H_gaz / 11.493 : 0; // 11.493 kWh/Nm³ pour gaz naturel
      Q_gaz_kg_h_current = Q_gaz_Nm3_h_current * 0.87; // Densité du gaz

      const H_in_total = H_in_sans_gaz + H_gaz;

      // Stocker les résultats de cette itération
      bilanResults = {
        // Entrées
        H_in_1_matiere_minerale: H_matiere_minerale,
        H_in_2_energie_nette_boue: H_NETTE_BOUE,
        H_in_3_air_fluidisation: H_air_fluidisation_av_prechauffe,
        H_in_4_air_secondaire: H_air_secondaire,
        H_in_5_air_tertiaire: H_air_tertiaire,
        H_in_6_air_balayage: H_air_balayage,
        H_in_7_gaz: H_gaz,
        H_in_total: H_in_total,
        
        // Sorties
        H_out_1_pertes: Pertes_thermiques,
        H_out_2_fumee_voute: Hf_voute,
        H_out_3_fumee_apres_WHB: Hf_apres_WHB,
        H_out_4_fumee_apres_HX: Hf_apres_HX,
        H_out_5_air_apres_prechauffe: Hair_apres_prechauffage,
        H_out_6_fumee_four_apres_prech: Hf_four_apres_prech,
        H_out_7_eau_refroid_in: Heau_refroid_in,
        H_out_8_eau_refroid_out: Heau_refroid_out,
        H_out_total: H_out,
        
        // Détails boue entrée
        H_MV_boue_entree: H_MV_boue_entree,
        H_MS_boue_entree: H_MS_boue_entree,
        H_Evap_boue_entree: H_Evap_boue_entree,
        
        // Températures calculées
        Tair_apres_prechauffe: Tair_apres_prechauffe,
        
        // Débits calculés
        Q_gaz_Nm3_h: Q_gaz_Nm3_h_current,
        Q_gaz_kg_h: Q_gaz_kg_h_current,
        
        // Info sur l'itération
        iteration: iteration + 1
      };

      // Log pour debug (optionnel)
      console.log(`Itération ${iteration + 1}/4: Q_gaz_kg_h = ${Q_gaz_kg_h_current.toFixed(2)} kg/h`);
    }

    // Après les 4 itérations, mettre à jour les états
    if (bilanResults) {
      setBilanThermique(bilanResults);
      
      // Mettre à jour combustion.gasMass avec la valeur finale
      setCombustion(prev => ({
        ...prev,
        gasMass: Q_gaz_kg_h_current.toFixed(2)
      }));
    }
  };

  // ============================================
  // MISE À JOUR DES DONNÉES EXPOSÉES
  // ============================================

  useEffect(() => {
    if (onDataChange) {
      const allData = {
        // Combustion
        fuelType: combustion.fuelType,
        fuelDensity: Number(combustion.fuelDensity) || 0,
        fuelPCI: Number(combustion.fuelPCI) || 0,
        excessAir: Number(combustion.excessAir) || 0,
        waterContent: Number(combustion.waterContent) || 0,
        coolingWater: Number(combustion.coolingWater) || 0,
        gasMass: Number(combustion.gasMass) || 0,
        wetAirMass: Number(combustion.wetAirMass) || 0,
        airHumidityMass: Number(combustion.airHumidityMass) || 0,
        sweepAirVolume: Number(combustion.sweepAirVolume) || 0,
        waterFlow: Number(combustion.waterFlow) || 0,
        paramR0: Number(combustion.paramR0) || 0,
        paramV0: Number(combustion.paramV0) || 0,
        paramB1: Number(combustion.paramB1) || 0,
        so2Recovery: Number(combustion.so2Recovery) || 0,

        // Air de combustion
        airBoueC: Number(airCombustion.airBoueC) || 0,
        airBoueH: Number(airCombustion.airBoueH) || 0,
        airBoueO: Number(airCombustion.airBoueO) || 0,
        airBoueN: Number(airCombustion.airBoueN) || 0,
        airBoueS: Number(airCombustion.airBoueS) || 0,
        airBoueCl: Number(airCombustion.airBoueCl) || 0,
        airGazC: Number(airCombustion.airGazC) || 0,
        airGazH: Number(airCombustion.airGazH) || 0,
        airGazO: Number(airCombustion.airGazO) || 0,
        airGazN: Number(airCombustion.airGazN) || 0,
        airGazS: Number(airCombustion.airGazS) || 0,
        airGazCl: Number(airCombustion.airGazCl) || 0,
        moleO2Excess: Number(airCombustion.moleO2Excess) || 0,
        masseAirSecComburant: Number(airCombustion.masseAirSecComburant) || 0,
        volumeAirSec: Number(airCombustion.volumeAirSec) || 0,
        volumeHumiditeAirTotal: Number(airCombustion.volumeHumiditeAirTotal) || 0,
        volumeTOT: Number(airCombustion.volumeTOT) || 0,
        airSecCombustionTotale: Number(airCombustion.airSecCombustionTotale) || 0,
        volumeAirCombustionTotal: Number(airCombustion.volumeAirCombustionTotal) || 0,

        // Fumées
        flueGas: flueGas,
        
        // Bilan thermique
        bilanThermique: bilanThermique,
        
        // Températures
        tempBoueEntree,
        tempFumeeVoute,
        tempAirFluidisationAv,
        tempAirSecondaire,
        masseAirSecondaire,
        tempAirTertiaire,
        masseAirTertiaire,
        pertesThermiquesPercent,
        tempAirBalayage,
        tempFumeeApresWHB,
        tempFumeeApresHX,
        rendementHX,
        tempFumeeFourApresPrech,
        tempEauRefroidIn,
        debitEauRefroid,
        tempEauRefroidOut
      };
      
      onDataChange(allData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    combustion, 
    airCombustion, 
    flueGas, 
    bilanThermique,
    tempBoueEntree,
    tempFumeeVoute,
    tempAirFluidisationAv,
    tempAirSecondaire,
    masseAirSecondaire,
    tempAirTertiaire,
    masseAirTertiaire,
    pertesThermiquesPercent,
    tempAirBalayage,
    tempFumeeApresWHB,
    tempFumeeApresHX,
    rendementHX,
    tempFumeeFourApresPrech,
    tempEauRefroidIn,
    debitEauRefroid,
    tempEauRefroidOut
  ]);

  const resetToDefault = () => {
    setCombustion({
      fuelType: 'GAZ',
      fuelDensity: '0.75',
      fuelPCI: '8570',
      excessAir: '20',
      waterContent: '0.0728',
      coolingWater: '0',
      gasMass: '0',
      wetAirMass: 0,
      airHumidityMass: 0,
      sweepAirVolume: 0,
      waterFlow: 0,
      paramR0: 0,
      paramV0: 0,
      paramB1: 0,
      so2Recovery: '0'
    });

    setAirCombustion({
      airBoueC: '',
      airBoueH: '',
      airBoueO: '',
      airBoueN: '',
      airBoueS: '',
      airBoueCl: '0',
      airGazC: '75',
      airGazH: '25',
      airGazO: '0',
      airGazN: '0',
      airGazS: '0',
      airGazCl: '0',
      moleO2Excess: 0,
      masseAirSecComburant: 0,
      volumeAirSec: 0,
      volumeHumiditeAirTotal: 0,
      volumeTOT: 0,
      airSecCombustionTotale: 0,
      volumeAirCombustionTotal: 0
    });

    // Réinitialisation des températures
    setTempBoueEntree(20);
    setTempFumeeVoute(850);
    setTempAirFluidisationAv(20);
    setTempAirSecondaire(20);
    setMasseAirSecondaire(2000);
    setTempAirTertiaire(20);
    setMasseAirTertiaire(1500);
    setPertesThermiquesPercent(5);
    setTempAirBalayage(20);
    setTempFumeeApresWHB(450);
    setTempFumeeApresHX(180);
    setRendementHX(0.85);
    setTempFumeeFourApresPrech(320);
    setTempEauRefroidIn(10);
    setDebitEauRefroid(5000);
    setTempEauRefroidOut(40);
  };

  // ============================================
  // EFFETS
  // ============================================

  useEffect(() => {
    syncAirCombustionWithCHONS();
  }, [innerData]);

  useEffect(() => {
    updateCombustionCalculations();
  }, [
    combustion.fuelType, 
    combustion.excessAir, 
    combustion.waterContent, 
    combustion.coolingWater, 
    combustion.gasMass, 
    innerData.volatileMatterKg,
    airCombustion.airBoueC,
    airCombustion.airBoueH,
    airCombustion.airBoueO,
    airCombustion.airBoueN,
    airCombustion.airBoueS,
    airCombustion.airBoueCl,
    airCombustion.airGazC,
    airCombustion.airGazH,
    airCombustion.airGazO,
    airCombustion.airGazN,
    airCombustion.airGazS,
    airCombustion.airGazCl
  ]);

  useEffect(() => {
    calculateFlueGas();
  }, [
    combustion,
    airCombustion,
    innerData.volatileMatterKg,
    innerData.siccite,
    innerData.volatileMatterPercent,
    innerData.pciKcalKgMV,
    innerData.wetMassKgH
  ]);

  useEffect(() => {
    // Utiliser un délai pour éviter les calculs multiples pendant les mises à jour rapides
    const timeoutId = setTimeout(() => {
      calculateBilanThermiqueIteratif();
    }, 100); // 100ms de délai

    return () => clearTimeout(timeoutId);
  }, [
    flueGas,
    innerData,
    combustion.excessAir,
    combustion.fuelPCI,
    combustion.sweepAirVolume,
    airCombustion.masseAirSecComburant,
    tempBoueEntree,
    tempFumeeVoute,
    tempAirFluidisationAv,
    tempAirSecondaire,
    masseAirSecondaire,
    tempAirTertiaire,
    masseAirTertiaire,
    pertesThermiquesPercent,
    tempAirBalayage,
    tempFumeeApresWHB,
    tempFumeeApresHX,
    rendementHX,
    tempFumeeFourApresPrech,
    tempEauRefroidIn,
    debitEauRefroid,
    tempEauRefroidOut
  ]);

  // ============================================
  // STYLES
  // ============================================

  const inputStyle = {
    width: '100%',
    padding: '8px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '13px',
  };

  const readOnlyStyle = {
    ...inputStyle,
    backgroundColor: '#f3f4f6',
    fontWeight: 'bold',
    color: '#374151',
  };

  const labelStyle = {
    display: 'block',
    color: '#374151',
    fontWeight: '600',
    fontSize: '13px',
    marginBottom: '6px',
  };

  // ============================================
  // RENDU JSX
  // ============================================
  
  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <button 
        onClick={resetToDefault} 
        style={{
          marginBottom: '20px',
          padding: '10px 20px',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px',
          fontWeight: '600'
        }}
      >
        Réinitialiser aux valeurs par défaut
      </button>

      {/* ========== SECTION 1: CARACTÉRISTIQUES DE LA COMBUSTION ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Caractéristiques de la Combustion
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Type de combustible</label>
            <select
              value={combustion.fuelType}
              onChange={(e) => handleFuelTypeChange(e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}
            >
              <option value="">Sélectionnez un combustible</option>
              <option value="GAZ">Gaz naturel</option>
              <option value="BIOGAZ">Biogaz</option>
              <option value="FIOUL">Fioul</option>
            </select>
          </div>

          <div>
            <label style={labelStyle}>Densité du combustible</label>
            <input type="text" value={combustion.fuelDensity} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>PCI [kCal/kg]</label>
            <input type="text" value={combustion.fuelPCI} readOnly style={readOnlyStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Excès d'air [%]</label>
            <input
              type="number"
              min="0"
              max="200"
              step="1"
              value={combustion.excessAir}
              onChange={(e) => setCombustion({...combustion, excessAir: e.target.value})}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Masse humide d'air de balayage [kg/h]</label>
            <input type="text" value={combustion.wetAirMass} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>Teneur en eau [kgH₂O/kgAS]</label>
            <input
              type="number"
              min="0"
              step="0.001"
              value={combustion.waterContent}
              onChange={(e) => setCombustion({...combustion, waterContent: e.target.value})}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Masse d'humidité de l'air [kg/h]</label>
            <input type="text" value={combustion.airHumidityMass} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>Volume humidité air de balayage [Nm³/h]</label>
            <input type="text" value={combustion.sweepAirVolume} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>Débit d'eau [kg/h]</label>
            <input type="text" value={combustion.waterFlow} readOnly style={readOnlyStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Eau de refroidissement dans le carneau [kg/h]</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={combustion.coolingWater}
              onChange={(e) => setCombustion({...combustion, coolingWater: e.target.value})}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Masse de gaz [kg/h] (calculé)</label>
            <input type="text" value={combustion.gasMass} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>SO₂ récupéré par les cendres [%]</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={combustion.so2Recovery}
              onChange={(e) => setCombustion({...combustion, so2Recovery: e.target.value})}
              style={inputStyle}
            />
          </div>

          <div>
            <label style={labelStyle}>Paramètre R₀</label>
            <input type="text" value={combustion.paramR0} readOnly style={readOnlyStyle} />
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
          <div>
            <label style={labelStyle}>Paramètre V₀</label>
            <input type="text" value={combustion.paramV0} readOnly style={readOnlyStyle} />
          </div>

          <div>
            <label style={labelStyle}>Paramètre B1</label>
            <input type="text" value={combustion.paramB1} readOnly style={readOnlyStyle} />
          </div>
        </div>
      </div>

      {/* ========== SECTION 2: AIR DE COMBUSTION ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px'
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Air de combustion
        </h2>

        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr>
                <th style={{ border: '2px solid #0ea5e9', padding: '10px', background: '#e0f2fe', textAlign: 'left', minWidth: '180px' }}>
                  Paramètres
                </th>
                {['C%', 'H%', 'O%', 'N%', 'S%', 'Cl%'].map(elem => (
                  <th key={elem} style={{ border: '2px solid #0ea5e9', padding: '10px', background: '#e0f2fe', textAlign: 'center' }}>
                    {elem}
                  </th>
                ))}
                {['Mole O₂ Excès', 'Masse air sec comburant [kg/h]', 'Volume air sec [m³/h]', 'Volume humidité air total', 'Volume TOT'].map(label => (
                  <th key={label} style={{ border: '2px solid #0ea5e9', padding: '10px', background: '#e0f2fe', textAlign: 'center' }}>
                    {label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {/* Ligne Boue */}
              <tr>
                <td style={{ border: '1px solid #0ea5e9', padding: '8px', background: '#f0f9ff', fontWeight: 600 }}>
                  Boue
                </td>
                {['C', 'H', 'O', 'N', 'S', 'Cl'].map(elem => (
                  <td key={elem} style={{ border: '1px solid #0ea5e9', padding: '5px', textAlign: 'center' }}>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={airCombustion[`airBoue${elem}`]}
                      onChange={(e) => setAirCombustion({...airCombustion, [`airBoue${elem}`]: e.target.value})}
                      style={{ width: '60px', padding: '4px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </td>
                ))}
                <td rowSpan="3" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#fef3c7' }}>
                  <div style={{ fontWeight: 'bold' }}>{airCombustion.moleO2Excess}</div>
                </td>
                <td rowSpan="3" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#fef3c7' }}>
                  <div style={{ fontWeight: 'bold' }}>{airCombustion.masseAirSecComburant}</div>
                </td>
                <td rowSpan="3" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#fef3c7' }}>
                  <div style={{ fontWeight: 'bold' }}>{airCombustion.volumeAirSec}</div>
                </td>
                <td rowSpan="3" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#fef3c7' }}>
                  <div style={{ fontWeight: 'bold' }}>{airCombustion.volumeHumiditeAirTotal}</div>
                </td>
                <td rowSpan="3" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#dcfce7' }}>
                  <div style={{ fontWeight: 'bold', color: '#14532d', fontSize: '16px' }}>{airCombustion.volumeTOT}</div>
                </td>
              </tr>

              {/* Ligne Gaz naturel */}
              <tr>
                <td style={{ border: '1px solid #0ea5e9', padding: '8px', background: '#f0f9ff', fontWeight: 600 }}>
                  Gaz naturel
                </td>
                {['C', 'H', 'O', 'N', 'S', 'Cl'].map(elem => (
                  <td key={elem} style={{ border: '1px solid #0ea5e9', padding: '5px', textAlign: 'center' }}>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={airCombustion[`airGaz${elem}`]}
                      onChange={(e) => setAirCombustion({...airCombustion, [`airGaz${elem}`]: e.target.value})}
                      style={{ width: '60px', padding: '4px', textAlign: 'center', border: '1px solid #ddd', borderRadius: '4px' }}
                    />
                  </td>
                ))}
              </tr>

              {/* Résumés */}
              <tr>
                <td style={{ border: '1px solid #0ea5e9', padding: '8px', background: '#fee2e2', fontWeight: 600 }}>
                  Air sec de combustion totale
                </td>
                <td colSpan="6" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#fee2e2' }}>
                  <div style={{ fontWeight: 'bold', color: '#991b1b' }}>{airCombustion.airSecCombustionTotale} kg/h</div>
                </td>
              </tr>
              <tr>
                <td style={{ border: '1px solid #0ea5e9', padding: '8px', background: '#dcfce7', fontWeight: 600 }}>
                  Volume air de combustion total
                </td>
                <td colSpan="6" style={{ border: '1px solid #0ea5e9', padding: '8px', textAlign: 'center', background: '#dcfce7' }}>
                  <div style={{ fontWeight: 'bold', color: '#14532d' }}>{airCombustion.volumeAirCombustionTotal} m³/h</div>
                </td>
                <td colSpan="5"></td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ========== SECTION 3: COMPOSITION DES FUMÉES ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          📊 Composition des Fumées
        </h2>

        <div style={{ overflow: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '13px' }}>
            <thead>
              <tr>
                <th style={{ border: '2px solid #dc2626', padding: '10px', background: '#fef2f2', textAlign: 'left', minWidth: '150px' }}>
                  Composant
                </th>
                <th style={{ border: '2px solid #dc2626', padding: '10px', background: '#fef2f2', textAlign: 'center' }}>
                  Masse<br/>[kg/h]
                </th>
                <th style={{ border: '2px solid #dc2626', padding: '10px', background: '#fef2f2', textAlign: 'center' }}>
                  Volume<br/>[Nm³/h]
                </th>
                <th style={{ border: '2px solid #dc2626', padding: '10px', background: '#fef2f2', textAlign: 'center' }}>
                  % Vol.<br/>(base humide)
                </th>
                <th style={{ border: '2px solid #dc2626', padding: '10px', background: '#fef2f2', textAlign: 'center' }}>
                  % Vol.<br/>(base sèche)
                </th>
              </tr>
            </thead>
            <tbody>
              {[
                { name: 'CO₂', key: 'CO2', color: '#fee2e2' },
                { name: 'H₂O', key: 'H2O', color: '#dbeafe' },
                { name: 'O₂ (excès)', key: 'O2exces', color: '#fef3c7' },
                { name: 'N₂', key: 'N2', color: '#f3f4f6' },
                { name: 'SO₂ (réel)', key: 'SO2reel', color: '#fef3c7' },
                { name: 'NOx', key: 'NOX', color: '#fee2e2' },
                { name: 'HCl', key: 'HCl', color: '#fef3c7' },
                { name: 'CO', key: 'CO', color: '#fee2e2' }
              ].map(({ name, key, color }) => {
                const masse = flueGas.masses[key] || 0;
                const volume = flueGas.volumes[key] || 0;
                const pctVolHumide = flueGas.totaux.volumeHumide > 0 
                  ? (volume / flueGas.totaux.volumeHumide * 100).toFixed(2) 
                  : '0.00';
                const pctVolSec = flueGas.totaux.volumeSec > 0 && key !== 'H2O'
                  ? (volume / flueGas.totaux.volumeSec * 100).toFixed(2) 
                  : key === 'H2O' ? '-' : '0.00';

                return (
                  <tr key={key}>
                    <td style={{ border: '1px solid #dc2626', padding: '8px', background: color, fontWeight: 600 }}>
                      {name}
                    </td>
                    <td style={{ border: '1px solid #dc2626', padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>
                      {masse.toFixed(2)}
                    </td>
                    <td style={{ border: '1px solid #dc2626', padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>
                      {volume.toFixed(2)}
                    </td>
                    <td style={{ border: '1px solid #dc2626', padding: '8px', textAlign: 'center' }}>
                      {pctVolHumide}%
                    </td>
                    <td style={{ border: '1px solid #dc2626', padding: '8px', textAlign: 'center' }}>
                      {pctVolSec === '-' ? '-' : `${pctVolSec}%`}
                    </td>
                  </tr>
                );
              })}
              
              {/* Ligne de totaux */}
              <tr style={{ background: '#dcfce7', fontWeight: 'bold' }}>
                <td style={{ border: '2px solid #dc2626', padding: '10px' }}>
                  TOTAL (humide)
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center', fontSize: '15px', color: '#14532d' }}>
                  {flueGas.totaux.masseHumide.toFixed(2)}
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center', fontSize: '15px', color: '#14532d' }}>
                  {flueGas.totaux.volumeHumide.toFixed(2)}
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center' }}>
                  100.00%
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center' }}>
                  -
                </td>
              </tr>
              
              <tr style={{ background: '#fee2e2', fontWeight: 'bold' }}>
                <td style={{ border: '2px solid #dc2626', padding: '10px' }}>
                  TOTAL (sec)
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center', fontSize: '15px', color: '#991b1b' }}>
                  {flueGas.totaux.masseSeche.toFixed(2)}
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center', fontSize: '15px', color: '#991b1b' }}>
                  {flueGas.totaux.volumeSec.toFixed(2)}
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center' }}>
                  -
                </td>
                <td style={{ border: '2px solid #dc2626', padding: '10px', textAlign: 'center' }}>
                  100.00%
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* Informations complémentaires */}
        <div style={{ marginTop: '20px', padding: '15px', background: '#eff6ff', border: '1px solid #3b82f6', borderRadius: '6px' }}>
          <h4 style={{ color: '#1e40af', marginBottom: '10px', fontSize: '15px' }}>
            ℹ️ Informations sur les fumées
          </h4>
          <div style={{ color: '#1e3a8a', fontSize: '13px', lineHeight: '1.6' }}>
            <div>• Débit massique total (humide): <strong>{flueGas.totaux.masseHumide.toFixed(2)} kg/h</strong></div>
            <div>• Débit massique total (sec): <strong>{flueGas.totaux.masseSeche.toFixed(2)} kg/h</strong></div>
            <div>• Débit volumique total (humide): <strong>{flueGas.totaux.volumeHumide.toFixed(2)} Nm³/h</strong></div>
            <div>• Débit volumique total (sec): <strong>{flueGas.totaux.volumeSec.toFixed(2)} Nm³/h</strong></div>
            <div>• Humidité des fumées: <strong>{flueGas.totaux.masseHumide > 0 ? ((flueGas.masses.H2O / flueGas.totaux.masseHumide) * 100).toFixed(1) : '0.0'}%</strong></div>
            <div>• Taux de récupération SO₂: <strong>{combustion.so2Recovery}%</strong></div>
          </div>
        </div>
      </div>


          {/* ========== SECTION 4: SCHÉMA DU PROCÉDÉ ==========   */}
       
          <SchemaProcessus />

      {/* ========== SECTION PARAMÈTRES THERMIQUES ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          🌡️ Paramètres Thermiques du Procédé
        </h2>

        {/* Températures des Boues et Fumées */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ color: '#374151', fontSize: '16px', marginBottom: '15px', fontWeight: '600', borderBottom: '2px solid #e5e7eb', paddingBottom: '8px' }}>
            Températures - Boues et Fumées
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Température boue entrée [°C]</label>
              <input
                type="number"
                step="1"
                value={tempBoueEntree}
                onChange={(e) => setTempBoueEntree(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température fumée voûte [°C]</label>
              <input
                type="number"
                step="1"
                value={tempFumeeVoute}
                onChange={(e) => setTempFumeeVoute(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température fumée après WHB [°C]</label>
              <input
                type="number"
                step="1"
                value={tempFumeeApresWHB}
                onChange={(e) => setTempFumeeApresWHB(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température fumée après HX [°C]</label>
              <input
                type="number"
                step="1"
                value={tempFumeeApresHX}
                onChange={(e) => setTempFumeeApresHX(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température fumée four après préchauffage [°C]</label>
              <input
                type="number"
                step="1"
                value={tempFumeeFourApresPrech}
                onChange={(e) => setTempFumeeFourApresPrech(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Températures et Débits d'Air */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ color: '#374151', fontSize: '16px', marginBottom: '15px', fontWeight: '600', borderBottom: '2px solid #e5e7eb', paddingBottom: '8px' }}>
            Températures et Débits d'Air
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Température air fluidisation (avant préchauffage) [°C]</label>
              <input
                type="number"
                step="1"
                value={tempAirFluidisationAv}
                onChange={(e) => setTempAirFluidisationAv(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température air secondaire [°C]</label>
              <input
                type="number"
                step="1"
                value={tempAirSecondaire}
                onChange={(e) => setTempAirSecondaire(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Masse air secondaire [kg/h]</label>
              <input
                type="number"
                step="1"
                value={masseAirSecondaire}
                onChange={(e) => setMasseAirSecondaire(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température air tertiaire [°C]</label>
              <input
                type="number"
                step="1"
                value={tempAirTertiaire}
                onChange={(e) => setTempAirTertiaire(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Masse air tertiaire [kg/h]</label>
              <input
                type="number"
                step="1"
                value={masseAirTertiaire}
                onChange={(e) => setMasseAirTertiaire(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température air balayage [°C]</label>
              <input
                type="number"
                step="1"
                value={tempAirBalayage}
                onChange={(e) => setTempAirBalayage(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Échangeur de Chaleur */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ color: '#374151', fontSize: '16px', marginBottom: '15px', fontWeight: '600', borderBottom: '2px solid #e5e7eb', paddingBottom: '8px' }}>
            Échangeur de Chaleur (HX)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Rendement échangeur HX [-]</label>
              <input
                type="number"
                min="0"
                max="1"
                step="0.01"
                value={rendementHX}
                onChange={(e) => setRendementHX(Number(e.target.value))}
                style={inputStyle}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                Valeur entre 0 et 1 (ex: 0.85 = 85%)
              </div>
            </div>
          </div>
        </div>

        {/* Eau de Refroidissement */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ color: '#374151', fontSize: '16px', marginBottom: '15px', fontWeight: '600', borderBottom: '2px solid #e5e7eb', paddingBottom: '8px' }}>
            Eau de Refroidissement
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Température eau refroidissement entrée [°C]</label>
              <input
                type="number"
                step="1"
                value={tempEauRefroidIn}
                onChange={(e) => setTempEauRefroidIn(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Température eau refroidissement sortie [°C]</label>
              <input
                type="number"
                step="1"
                value={tempEauRefroidOut}
                onChange={(e) => setTempEauRefroidOut(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
            <div>
              <label style={labelStyle}>Débit eau refroidissement [kg/h]</label>
              <input
                type="number"
                step="1"
                value={debitEauRefroid}
                onChange={(e) => setDebitEauRefroid(Number(e.target.value))}
                style={inputStyle}
              />
            </div>
          </div>
        </div>

        {/* Pertes Thermiques */}
        <div>
          <h3 style={{ color: '#374151', fontSize: '16px', marginBottom: '15px', fontWeight: '600', borderBottom: '2px solid #e5e7eb', paddingBottom: '8px' }}>
            Pertes Thermiques
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '15px' }}>
            <div>
              <label style={labelStyle}>Pertes thermiques [%]</label>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={pertesThermiquesPercent}
                onChange={(e) => setPertesThermiquesPercent(Number(e.target.value))}
                style={inputStyle}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                Pourcentage des pertes thermiques du procédé
              </div>
            </div>
          </div>
        </div>
      </div>

  
      {/* ========== SECTION BILAN THERMIQUE DÉTAILLÉ ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Bilan Thermique Détaillé
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          
          {/* FLUX ENTRANTS */}
          <div style={{
            background: 'linear-gradient(135deg, #d4fc79 0%, #96e6a1 100%)',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#14532d', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>⬇️</span>
              Flux Entrants (kW)
            </h3>
            
            <div style={{ background: 'white', borderRadius: '8px', padding: '15px' }}>
              {[
                { label: 'H_in_1 : Matière minérale', value: bilanThermique.H_in_1_matiere_minerale || 0, color: '#059669' },
                { label: 'H_in_2 : Énergie nette boues', value: bilanThermique.H_in_2_energie_nette_boue || 0, color: '#059669' },
                { label: 'H_in_3 : Air fluidisation (avant préchauffage)', value: bilanThermique.H_in_3_air_fluidisation || 0, color: '#10b981' },
                { label: 'H_in_4 : Air secondaire', value: bilanThermique.H_in_4_air_secondaire || 0, color: '#10b981' },
                { label: 'H_in_5 : Air tertiaire', value: bilanThermique.H_in_5_air_tertiaire || 0, color: '#10b981' },
                { label: 'H_in_6 : Air balayage instrumentation', value: bilanThermique.H_in_6_air_balayage || 0, color: '#34d399' },
                { label: 'H_in_7 : Gaz d\'appoint', value: bilanThermique.H_in_7_gaz || 0, color: '#6ee7b7' },
              ].map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px',
                  marginBottom: '8px',
                  background: '#f0fdf4',
                  borderRadius: '6px',
                  borderLeft: `4px solid ${item.color}`
                }}>
                  <span style={{ fontSize: '13px', color: '#166534', fontWeight: '500' }}>{item.label}</span>
                  <strong style={{ fontSize: '14px', color: item.color }}>{typeof item.value === 'number' ? item.value.toFixed(2) : item.value}</strong>
                </div>
              ))}
              
              <div style={{
                marginTop: '15px',
                paddingTop: '15px',
                borderTop: '2px solid #10b981',
                display: 'flex',
                justifyContent: 'space-between',
                background: '#d1fae5',
                padding: '12px',
                borderRadius: '6px'
              }}>
                <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#065f46' }}>TOTAL ENTRANT</span>
                <strong style={{ fontSize: '18px', color: '#065f46' }}>
                  {bilanThermique.H_in_total.toFixed(2)} kW
                </strong>
              </div>
            </div>
          </div>

          {/* FLUX SORTANTS */}
          <div style={{
            background: 'linear-gradient(135deg, #fbc2eb 0%, #a6c1ee 100%)',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ fontSize: '18px', fontWeight: 'bold', color: '#7c2d12', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '24px' }}>⬆️</span>
              Flux Sortants (kW)
            </h3>
            
            <div style={{ background: 'white', borderRadius: '8px', padding: '15px' }}>
              {[
                { label: 'H_out_1 : Pertes thermiques', value: bilanThermique.H_out_1_pertes || 0, color: '#dc2626' },
                { label: 'H_out_2 : Fumées sortie four (voûte)', value: bilanThermique.H_out_2_fumee_voute || 0, color: '#ef4444' },
                { label: 'H_out_3 : Fumées après WHB', value: bilanThermique.H_out_3_fumee_apres_WHB || 0, color: '#f87171' },
                { label: 'H_out_4 : Fumées après échangeur (HX)', value: bilanThermique.H_out_4_fumee_apres_HX || 0, color: '#fca5a5' },
                { label: 'H_out_5 : Air après préchauffage', value: bilanThermique.H_out_5_air_apres_prechauffe || 0, color: '#fb923c' },
                { label: 'H_out_6 : Fumées four après préchauffage', value: bilanThermique.H_out_6_fumee_four_apres_prech || 0, color: '#fdba74' },
                { label: 'H_out_7 : Eau refroidissement (entrée)', value: bilanThermique.H_out_7_eau_refroid_in || 0, color: '#60a5fa' },
                { label: 'H_out_8 : Eau refroidissement (sortie)', value: bilanThermique.H_out_8_eau_refroid_out || 0, color: '#93c5fd' },
              ].map((item, index) => (
                <div key={index} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  padding: '10px',
                  marginBottom: '8px',
                  background: '#fef2f2',
                  borderRadius: '6px',
                  borderLeft: `4px solid ${item.color}`
                }}>
                  <span style={{ fontSize: '13px', color: '#991b1b', fontWeight: '500' }}>{item.label}</span>
                  <strong style={{ fontSize: '14px', color: item.color }}>{typeof item.value === 'number' ? item.value.toFixed(2) : item.value}</strong>
                </div>
              ))}
              
              <div style={{
                marginTop: '15px',
                paddingTop: '15px',
                borderTop: '2px solid #ef4444',
                display: 'flex',
                justifyContent: 'space-between',
                background: '#fee2e2',
                padding: '12px',
                borderRadius: '6px'
              }}>
                <span style={{ fontSize: '16px', fontWeight: 'bold', color: '#7f1d1d' }}>TOTAL SORTANT</span>
                <strong style={{ fontSize: '18px', color: '#7f1d1d' }}>
                  {bilanThermique.H_out_total.toFixed(2)} kW
                </strong>
              </div>
            </div>
          </div>
        </div>

        {/* BILAN GLOBAL */}
        <div style={{
          marginTop: '20px',
          padding: '20px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '12px',
          color: 'white',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
        }}>
          <h3 style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '15px' }}>⚖️ Bilan Global</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '5px' }}>Total Entrant</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {bilanThermique.H_in_total.toFixed(2)} kW
              </div>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '5px' }}>Total Sortant</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {bilanThermique.H_out_total.toFixed(2)} kW
              </div>
            </div>
            
            <div style={{ background: 'rgba(255,255,255,0.2)', padding: '15px', borderRadius: '8px', textAlign: 'center' }}>
              <div style={{ fontSize: '12px', opacity: 0.9, marginBottom: '5px' }}>Différence (Entrant - Sortant)</div>
              <div style={{ fontSize: '24px', fontWeight: 'bold' }}>
                {(bilanThermique.H_in_total - bilanThermique.H_out_total).toFixed(2)} kW
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CombustionTab;