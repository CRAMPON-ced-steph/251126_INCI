import React, { useState, useEffect } from 'react';

import {   
  PCI_kJ_kgMV,
  PCI_kcal_kgMV,
  PCI_kcal_kg,
  PCS_kcal_kgMV,
  PCS_kcal_kg,
  PCI_Dulong,
} from '../../A_Transverse_fonction/bilan_fct_FB';
import { CpL_T } from '../../A_Transverse_fonction/steam_table3';

import {molarMasses} from '../../A_Transverse_fonction/constantes';


const BouesTab = ({ innerData, currentLanguage = 'fr' }) => {
  
  // ============================================
  // CONSTANTES
  // ============================================
  const defaultChonsValues = {
    'PRIMAIRE': { C: 49.7, H: 6.8, O: 34.3, N: 7.0, S: 1.5, Cl: 0.7 },
    'MIXTE': { C: 54.2, H: 8.0, O: 29.3, N: 7.2, S: 1.3, Cl: 0.0 },
    'BIOLOGIQUE': { C: 54.2, H: 8.0, O: 29.3, N: 7.2, S: 1.3, Cl: 0.0 },
    'DIGEREE': { C: 52.7, H: 7.6, O: 30.7, N: 5.8, S: 2.2, Cl: 1.0 },
    'GRAISSE': { C: 75.0, H: 10.4, O: 12.5, N: 0.5, S: 1.5, Cl: 0.0 },
    'REFUS_DEGRILLAGE': { C: 56.0, H: 8.0, O: 32.0, N: 3.5, S: 0.5, Cl: 0.0 },
  };

  const precisionChonsValues = {
    'PRIMAIRE': { C: 3, H: 0.5, O: 4.5, N: 1.6, S: 1, Cl: 0.7 },
    'MIXTE': { C: 3.7, H: 0.6, O: 4, N: 1.6, S: 0.5, Cl: 0 },
    'BIOLOGIQUE': { C: 3.7, H: 0.6, O: 4, N: 1.6, S: 0.5, Cl: 0 },
    'DIGEREE': { C: 2.3, H: 1.4, O: 3.7, N: 1.1, S: 1.6, Cl: 0.5 },
    'GRAISSE': { C: 0, H: 0, O: 0, N: 0, S: 0, Cl: 0 },
    'REFUS_DEGRILLAGE': { C: 0, H: 0, O: 0, N: 0, S: 0, Cl: 0 }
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

  // Masses molaires (g/mol)
  /*const MM = {
    C: 12.01,
    H: 1.008,
    O: 16.00,
    N: 14.008,
    S: 32.066,
    Cl: 35.457
  };*/

  // ============================================
  // FONCTIONS LOCALES POUR PCI
  // ============================================
  
  // Fonction locale pour PCI en kJ/kg MV

  // ============================================
  // ÉTATS LOCAUX
  // ============================================
  
  const [fonctionnement, setFonctionnement] = useState({
    daysPerWeek: '7',
    hoursPerDay: '24',
    summaryTotal: 168
  });

  const [boue, setBoue] = useState({
    sludgeType: 'PRIMAIRE',
    dryMatter: '25',
    volatileMatter: '70',
    sludgeQuantity: '2000',
    rawMatter: 0,
    volatileMatterKg: 0,
    extractedWater: 0,
    mineralMatter: 0
  });

  const [chons, setChons] = useState({
    C: '49.7',
    H: '6.8',
    O: '34.3',
    N: '7.0',
    S: '1.5',
    Cl: '0.7',
    impC: '5',
    impH: '5',
    impO: '10',
    impN: '8',
    impS: '15',
    impCl: '0',
    kgC: 0,
    kgH: 0,
    kgO: 0,
    kgN: 0,
    kgS: 0,
    kgCl: 0,
    sumPercent: 100.0
  });

  const [heavyMetals, setHeavyMetals] = useState({
    al: '6000',
    as: '20',
    cd: '10',
    cr: '80',
    cu: '400',
    fe: '6000',
    hg: '5',
    ni: '50',
    pb: '100',
    zn: '2000'
  });

  // ============================================
  // FONCTIONS DE CALCUL
  // ============================================

  const updateSummary = () => {
    const days = Number(fonctionnement.daysPerWeek) || 0;
    const hours = Number(fonctionnement.hoursPerDay) || 0;
    setFonctionnement(prev => ({
      ...prev,
      summaryTotal: days * hours
    }));
  };

  const updateCalculations = () => {
    const dryMatter = Number(boue.dryMatter) || 20;
    const volatileMatter = Number(boue.volatileMatter) || 50;
    const sludgeQuantity = Number(boue.sludgeQuantity) || 2000;

    const rawMatter = dryMatter ? (sludgeQuantity / (dryMatter / 100)) : 0;
    const volatileMatterKg = sludgeQuantity * (volatileMatter / 100);
    const extractedWater = rawMatter - sludgeQuantity;
    const mineralMatter = sludgeQuantity - volatileMatterKg;

    setBoue(prev => ({
      ...prev,
      rawMatter: rawMatter.toFixed(1),
      volatileMatterKg: volatileMatterKg.toFixed(1),
      extractedWater: extractedWater.toFixed(1),
      mineralMatter: mineralMatter.toFixed(1)
    }));
  };

  const updateChonsCalculations = () => {
    const volatileMatterKg = Number(boue.volatileMatterKg) || 0;
    let newChons = { ...chons };

    // Calcul des kg/h
    ['C', 'H', 'O', 'N', 'S', 'Cl'].forEach(element => {
      const percentage = Number(chons[element]) || 0;
      const kgPerH = (volatileMatterKg) * (percentage / 100);
      newChons[`kg${element}`] = kgPerH;
    });

    // Calcul somme des pourcentages
    newChons.sumPercent = ['C', 'H', 'O', 'N', 'S', 'Cl'].reduce(
      (sum, elem) => sum + (Number(chons[elem]) || 0), 0
    );

    setChons(newChons);
  };

  const handleSludgeTypeChange = (type) => {
    setBoue(prev => ({ ...prev, sludgeType: type }));

    if (type && defaultChonsValues[type]) {
      const values = defaultChonsValues[type];
      const precision = precisionChonsValues[type] || {};
      
      setChons(prev => ({
        ...prev,
        C: values.C,
        H: values.H,
        O: values.O,
        N: values.N,
        S: values.S,
        Cl: values.Cl,
        impC: precision.C || '5',
        impH: precision.H || '5',
        impO: precision.O || '10',
        impN: precision.N || '8',
        impS: precision.S || '15',
        impCl: precision.Cl || '0',
      }));
    }
  };

  

  const updateInnerData = () => {
    // Fonctionnement
    innerData['daysPerWeek'] = Number(fonctionnement.daysPerWeek) || 0;
    innerData['hoursPerDay'] = Number(fonctionnement.hoursPerDay) || 0;
    innerData['totalHoursPerWeek'] = fonctionnement.summaryTotal;
    
    // Boues - Caractéristiques de base
    innerData['sludgeType'] = boue.sludgeType;
    innerData['dryMatter'] = Number(boue.dryMatter) || 0;
    innerData['siccite'] = Number(boue.dryMatter) || 0;
    innerData['volatileMatter'] = Number(boue.volatileMatter) || 0;
    innerData['volatileMatterPercent'] = Number(boue.volatileMatter) || 0;
    innerData['sludgeQuantity'] = Number(boue.sludgeQuantity) || 0;
    innerData['dryMassKgH'] = Number(boue.sludgeQuantity) || 0;
    
    // Boues - Masses calculées
    innerData['rawMatter'] = Number(boue.rawMatter) || 0;
    innerData['wetMassKgH'] = Number(boue.rawMatter) || 0;
    innerData['volatileMatterKg'] = Number(boue.volatileMatterKg) || 0;
    innerData['extractedWater'] = Number(boue.extractedWater) || 0;
    innerData['mineralMatter'] = Number(boue.mineralMatter) || 0;
    innerData['mineralMatterKg'] = Number(boue.mineralMatter) || 0;

    // Composition CHONS en %
    innerData['C_percent'] = Number(chons.C) || 0;
    innerData['H_percent'] = Number(chons.H) || 0;
    innerData['O_percent'] = Number(chons.O) || 0;
    innerData['N_percent'] = Number(chons.N) || 0;
    innerData['S_percent'] = Number(chons.S) || 0;
    innerData['Cl_percent'] = Number(chons.Cl) || 0;
    innerData['sumPercent'] = chons.sumPercent;

    // Imprécisions
    innerData['impC'] = Number(chons.impC) || 0;
    innerData['impH'] = Number(chons.impH) || 0;
    innerData['impO'] = Number(chons.impO) || 0;
    innerData['impN'] = Number(chons.impN) || 0;
    innerData['impS'] = Number(chons.impS) || 0;
    innerData['impCl'] = Number(chons.impCl) || 0;

    // Masses CHONS en kg/h
    innerData['Cmass'] = chons.kgC;
    innerData['Hmass'] = chons.kgH;
    innerData['Omass'] = chons.kgO;
    innerData['Nmass'] = chons.kgN;
    innerData['Smass'] = chons.kgS;
    innerData['Clmass'] = chons.kgCl;

    // Moles
    innerData['Cmoles'] = chons.kgC / molarMasses.C;
    innerData['Hmoles'] = chons.kgH / molarMasses.H;
    innerData['Omoles'] = chons.kgO / molarMasses.O;
    innerData['Nmoles'] = chons.kgN / molarMasses.N;
    innerData['Smoles'] = chons.kgS / molarMasses.S;
    innerData['Clmoles'] = chons.kgCl / molarMasses.Cl;

    // Pouvoirs calorifiques
    const pci_kJ_kgMV = PCI_kJ_kgMV(boue.sludgeType);
    const pci_kcal_kgMV = PCI_kcal_kgMV(boue.sludgeType);
    const pci_kcal_kg = PCI_kcal_kg(
      Number(boue.dryMatter) || 0,
      Number(boue.volatileMatter) || 0,
      pci_kcal_kgMV
    );
    const pcs_kcal_kgMV = PCS_kcal_kgMV(pci_kcal_kgMV, Number(chons.H) || 0);
    const pcs_kcal_kg = PCS_kcal_kg(
      pci_kcal_kg,
      Number(boue.dryMatter) || 0,
      Number(boue.volatileMatter) || 0,
      Number(chons.H) || 0
    );

    // PCI Dulong (basé sur composition CHONS)
    const pci_dulong = PCI_Dulong(
      Number(chons.C) || 0,
      Number(chons.H) || 0,
      Number(chons.O) || 0,
      Number(chons.S) || 0
    );

    innerData['pciKJkgMV'] = pci_kJ_kgMV;
    innerData['pciKcalKgMV'] = pci_kcal_kgMV;
    innerData['pciKcalKg'] = pci_kcal_kg;
    innerData['pcsKcalKgMV'] = pcs_kcal_kgMV;
    innerData['pcsKcalKg'] = pcs_kcal_kg;
    innerData['pciDulong'] = pci_dulong;

    // Métaux lourds
    Object.keys(heavyMetals).forEach(metal => {
      innerData[`metal_${metal}`] = Number(heavyMetals[metal]) || 0;
    });
  };

  const resetToDefault = () => {
    setFonctionnement({
      daysPerWeek: '7',
      hoursPerDay: '24',
      summaryTotal: 168
    });
    
    setBoue({
      sludgeType: 'PRIMAIRE',
      dryMatter: '25',
      volatileMatter: '70',
      sludgeQuantity: '2000',
      rawMatter: 0,
      volatileMatterKg: 0,
      extractedWater: 0,
      mineralMatter: 0
    });

    const primValues = defaultChonsValues['PRIMAIRE'];
    const primPrecision = precisionChonsValues['PRIMAIRE'];
    setChons({
      C: primValues.C,
      H: primValues.H,
      O: primValues.O,
      N: primValues.N,
      S: primValues.S,
      Cl: primValues.Cl,
      impC: primPrecision.C,
      impH: primPrecision.H,
      impO: primPrecision.O,
      impN: primPrecision.N,
      impS: primPrecision.S,
      impCl: primPrecision.Cl,
      kgC: 0,
      kgH: 0,
      kgO: 0,
      kgN: 0,
      kgS: 0,
      kgCl: 0,
      sumPercent: 100.0
    });

    setHeavyMetals({
      al: '6000',
      as: '20',
      cd: '10',
      cr: '80',
      cu: '400',
      fe: '6000',
      hg: '5',
      ni: '50',
      pb: '100',
      zn: '2000'
    });
  };

  // ============================================
  // EFFETS
  // ============================================

  useEffect(() => {
    updateSummary();
  }, [fonctionnement.daysPerWeek, fonctionnement.hoursPerDay]);

  useEffect(() => {
    updateCalculations();
  }, [boue.dryMatter, boue.volatileMatter, boue.sludgeQuantity]);

  useEffect(() => {
    updateChonsCalculations();
  }, [chons.C, chons.H, chons.O, chons.N, chons.S, chons.Cl, boue.volatileMatterKg]);

  useEffect(() => {
    updateInnerData();
  }, [fonctionnement, boue, chons, heavyMetals]);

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
  // RENDU
  // ============================================

  return (
    <div style={{ padding: '20px', maxWidth: '1200px', margin: '0 auto' }}>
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

      {/* ========== SECTION 1: FONCTIONNEMENT ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Fonctionnement
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
          <div>
            <label style={labelStyle}>Nombre de jours par semaine</label>
            <input
              type="number"
              min="0"
              max="7"
              value={fonctionnement.daysPerWeek}
              onChange={(e) => setFonctionnement({...fonctionnement, daysPerWeek: e.target.value})}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Nombre d'heures par jour</label>
            <input
              type="number"
              min="0"
              max="24"
              step="0.5"
              value={fonctionnement.hoursPerDay}
              onChange={(e) => setFonctionnement({...fonctionnement, hoursPerDay: e.target.value})}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Résumé */}
        {(fonctionnement.daysPerWeek || fonctionnement.hoursPerDay) && (
          <div style={{
            marginTop: '20px',
            padding: '15px',
            background: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '6px',
          }}>
            <h3 style={{ color: '#1e40af', fontSize: '16px', marginBottom: '10px' }}>
              Résumé Fonctionnement
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>Jours/semaine</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                  {fonctionnement.daysPerWeek}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>Heures/jour</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#3b82f6' }}>
                  {fonctionnement.hoursPerDay}
                </div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '11px', color: '#6b7280' }}>Total h/semaine</div>
                <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#10b981' }}>
                  {fonctionnement.summaryTotal}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ========== SECTION 2: CARACTÉRISTIQUES DES BOUES ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Caractéristiques des Boues
        </h2>

        {/* Type de boue */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>Type de boue</label>
          <select
            value={boue.sludgeType}
            onChange={(e) => handleSludgeTypeChange(e.target.value)}
            style={{
              ...inputStyle,
              cursor: 'pointer',
            }}
          >
            <option value="">Sélectionnez un type de boue</option>
            {Object.keys(defaultChonsValues).map(key => (
              <option key={key} value={key}>{key}</option>
            ))}
          </select>
        </div>

        {/* Paramètres d'entrée */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px', marginBottom: '20px' }}>
          <div>
            <label style={labelStyle}>Siccité [%]</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={boue.dryMatter}
              onChange={(e) => setBoue({...boue, dryMatter: e.target.value})}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Matières volatiles [%]</label>
            <input
              type="number"
              min="0"
              max="100"
              step="0.1"
              value={boue.volatileMatter}
              onChange={(e) => setBoue({...boue, volatileMatter: e.target.value})}
              style={inputStyle}
            />
          </div>
          <div>
            <label style={labelStyle}>Quantités de boues [kg MS/h]</label>
            <input
              type="number"
              min="0"
              step="0.1"
              value={boue.sludgeQuantity}
              onChange={(e) => setBoue({...boue, sludgeQuantity: e.target.value})}
              style={inputStyle}
            />
          </div>
        </div>

        {/* Résultats calculés */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px' }}>
          {[
            { label: 'Matière brute [kg/h]', value: boue.rawMatter },
            { label: 'Matière volatile [kg/h]', value: boue.volatileMatterKg },
            { label: 'Matière minérale [kg/h]', value: boue.mineralMatter },
            { label: 'Eau extraite [kg/h]', value: boue.extractedWater }
          ].map((item, i) => (
            <div key={i}>
              <label style={labelStyle}>{item.label}</label>
              <input
                type="text"
                value={item.value}
                readOnly
                style={readOnlyStyle}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ========== SECTION 3: COMPOSITION CHONS ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          Composition Massique des MV (CHONS)
        </h2>

        {/* En-têtes */}
        <div style={{ display: 'flex', marginBottom: '8px', fontWeight: 'bold', fontSize: '12px' }}>
          <div style={{ width: '150px', paddingLeft: '10px' }}></div>
          {['C', 'H', 'O', 'N', 'S', 'Cl', 'SUM'].map(elem => (
            <div key={elem} style={{ width: '90px', textAlign: 'center' }}>{elem}</div>
          ))}
        </div>

        {/* Ligne 1: Valeurs [%] */}
        <div style={{ display: 'flex', marginBottom: '8px', alignItems: 'center' }}>
          <div style={{ width: '150px', fontSize: '13px', fontWeight: '600', paddingLeft: '10px' }}>
            Valeurs [%]
          </div>
          {['C', 'H', 'O', 'N', 'S', 'Cl'].map(elem => (
            <div key={elem} style={{ width: '90px', padding: '0 5px' }}>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={chons[elem]}
                onChange={(e) => setChons({...chons, [elem]: e.target.value})}
                style={inputStyle}
              />
            </div>
          ))}
          <div style={{ width: '90px', padding: '0 5px' }}>
            <input
              type="text"
              value={chons.sumPercent.toFixed(1)}
              readOnly
              style={{
                ...readOnlyStyle,
                backgroundColor: chons.sumPercent > 100.5 || chons.sumPercent < 99.5 ? '#fee2e2' : '#dcfce7'
              }}
            />
          </div>
        </div>

        {/* Ligne 2: Imprécisions [%] */}
        <div style={{ display: 'flex', marginBottom: '8px', alignItems: 'center' }}>
          <div style={{ width: '150px', fontSize: '13px', fontWeight: '600', paddingLeft: '10px' }}>
            Imprécisions [%]
          </div>
          {['C', 'H', 'O', 'N', 'S', 'Cl'].map(elem => (
            <div key={elem} style={{ width: '90px', padding: '0 5px' }}>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={chons[`imp${elem}`]}
                onChange={(e) => setChons({...chons, [`imp${elem}`]: e.target.value})}
                style={inputStyle}
              />
            </div>
          ))}
          <div style={{ width: '90px' }}></div>
        </div>

        {/* Ligne 3: kg/h */}
        <div style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ width: '150px', fontSize: '13px', fontWeight: '600', paddingLeft: '10px' }}>
            kg/h
          </div>
          {['C', 'H', 'O', 'N', 'S', 'Cl'].map(elem => (
            <div key={elem} style={{ width: '90px', padding: '0 5px' }}>
              <input
                type="text"
                value={chons[`kg${elem}`].toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#fef3c7'
                }}
              />
            </div>
          ))}
          <div style={{ width: '90px', padding: '0 5px' }}>
            <input
              type="text"
              value={(chons.kgC + chons.kgH + chons.kgO + chons.kgN + chons.kgS + chons.kgCl).toFixed(2)}
              readOnly
              style={{
                ...readOnlyStyle,
                backgroundColor: '#fef3c7'
              }}
            />
          </div>
        </div>
      </div>

      {/* ========== SECTION 3.5: POUVOIRS CALORIFIQUES ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          🔥 Pouvoirs Calorifiques
        </h2>

        {/* Pouvoirs calorifiques de la MV */}
        <div style={{ marginBottom: '25px' }}>
          <h3 style={{ 
            color: '#374151', 
            fontSize: '16px', 
            marginBottom: '15px', 
            fontWeight: '600',
            borderBottom: '2px solid #e5e7eb',
            paddingBottom: '8px'
          }}>
            Matière Volatile (MV)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
            <div>
              <label style={labelStyle}>PCI [kJ/kg MV]</label>
              <input
                type="text"
                value={PCI_kJ_kgMV(boue.sludgeType)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#fef3c7',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={labelStyle}>PCI [kcal/kg MV]</label>
              <input
                type="text"
                value={PCI_kcal_kgMV(boue.sludgeType).toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#fef3c7',
                  fontSize: '14px'
                }}
              />
            </div>
            <div>
              <label style={labelStyle}>PCS [kcal/kg MV]</label>
              <input
                type="text"
                value={PCS_kcal_kgMV(
                  PCI_kcal_kgMV(boue.sludgeType),
                  Number(chons.H) || 0
                ).toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#dcfce7',
                  fontSize: '14px'
                }}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                PCS = PCI + 598 × 9 × H%
              </div>
            </div>
            <div>
              <label style={labelStyle}>PCI Dulong [kcal/kg MV]</label>
              <input
                type="text"
                value={PCI_Dulong(
                  Number(chons.C) || 0,
                  Number(chons.H) || 0,
                  Number(chons.O) || 0,
                  Number(chons.S) || 0
                ).toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#e0e7ff',
                  fontSize: '14px'
                }}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                80.9×C + 342.5×(H-O/8) + 22.5×S
              </div>
            </div>
          </div>
        </div>

        {/* Pouvoirs calorifiques de la boue brute */}
        <div>
          <h3 style={{ 
            color: '#374151', 
            fontSize: '16px', 
            marginBottom: '15px', 
            fontWeight: '600',
            borderBottom: '2px solid #e5e7eb',
            paddingBottom: '8px'
          }}>
            Boue Brute (avec humidité)
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px' }}>
            <div>
              <label style={labelStyle}>PCI [kcal/kg boue brute]</label>
              <input
                type="text"
                value={PCI_kcal_kg(
                  Number(boue.dryMatter) || 0,
                  Number(boue.volatileMatter) || 0,
                  PCI_kcal_kgMV(boue.sludgeType)
                ).toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#fed7aa',
                  fontSize: '14px'
                }}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                PCI = (MS% × MV% × PCI_MV) - ((1-MS%) × 598)
              </div>
            </div>
            <div>
              <label style={labelStyle}>PCS [kcal/kg boue brute]</label>
              <input
                type="text"
                value={PCS_kcal_kg(
                  PCI_kcal_kg(
                    Number(boue.dryMatter) || 0,
                    Number(boue.volatileMatter) || 0,
                    PCI_kcal_kgMV(boue.sludgeType)
                  ),
                  Number(boue.dryMatter) || 0,
                  Number(boue.volatileMatter) || 0,
                  Number(chons.H) || 0
                ).toFixed(2)}
                readOnly
                style={{
                  ...readOnlyStyle,
                  backgroundColor: '#bbf7d0',
                  fontSize: '14px'
                }}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                PCS = PCI + 598 × (9 × MS% × MV% × H% + (100-MS)%)
              </div>
            </div>
          </div>
        </div>

        {/* Résumé visuel avec VERSION ROBUSTE */}
        <div style={{ 
          marginTop: '20px', 
          padding: '15px', 
          background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)', 
          border: '2px solid #f59e0b', 
          borderRadius: '8px' 
        }}>
          <h4 style={{ color: '#78350f', marginBottom: '10px', fontSize: '15px', fontWeight: '600' }}>
            📊 Résumé Énergétique
          </h4>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '15px', 
            fontSize: '13px', 
            color: '#78350f' 
          }}>
            <div style={{ background: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '6px' }}>
              <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '5px' }}>PCI Matière Volatile</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {PCI_kcal_kgMV(boue.sludgeType).toFixed(0)} <span style={{ fontSize: '12px' }}>kcal/kg</span>
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '6px' }}>
              <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '5px' }}>PCI Boue Brute</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {PCI_kcal_kg(
                  Number(boue.dryMatter) || 0,
                  Number(boue.volatileMatter) || 0,
                  PCI_kcal_kgMV(boue.sludgeType)
                ).toFixed(0)} <span style={{ fontSize: '12px' }}>kcal/kg</span>
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.7)', padding: '10px', borderRadius: '6px' }}>
              <div style={{ fontSize: '11px', opacity: 0.8, marginBottom: '5px' }}>Énergie Totale</div>
              <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
                {(() => {
                  const pci = PCI_kcal_kgMV(boue.sludgeType) || 0;
                  const mv = Number(boue.volatileMatterKg) || 0;
                  const energieTotale = (pci * mv) / 1000;
                  return energieTotale.toFixed(0);
                })()} <span style={{ fontSize: '12px' }}>Mcal/h</span>
              </div>
            </div>
          </div>
        </div>

        {/* Explications */}
        <div style={{ marginTop: '15px', padding: '12px', background: '#eff6ff', border: '1px solid #3b82f6', borderRadius: '6px' }}>
          <h4 style={{ color: '#1e40af', marginBottom: '8px', fontSize: '14px', fontWeight: '600' }}>
            ℹ️ Explications
          </h4>
          <ul style={{ fontSize: '12px', color: '#1e3a8a', margin: 0, paddingLeft: '20px', lineHeight: '1.6' }}>
            <li><strong>PCI (Pouvoir Calorifique Inférieur)</strong> : Énergie libérée sans récupération de chaleur latente de l'eau</li>
            <li><strong>PCS (Pouvoir Calorifique Supérieur)</strong> : Énergie libérée avec récupération totale de chaleur latente</li>
            <li><strong>598 kcal/kg</strong> : Chaleur latente de vaporisation de l'eau</li>
            <li><strong>Coefficient 9</strong> : Rapport molaire H₂O/H₂ (1 kg H₂ produit 9 kg H₂O)</li>
            <li><strong>Formule de Dulong</strong> : Calcul théorique basé sur la composition élémentaire CHONS</li>
            <li>Les valeurs dépendent du <strong>type de boue</strong>, de la <strong>siccité (MS%)</strong>, et de la <strong>teneur en hydrogène (H%)</strong></li>
          </ul>
        </div>
      </div>

      {/* ========== SECTION 4: MÉTAUX LOURDS ========== */}
      <div style={{
        background: 'white',
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      }}>
        <h2 style={{ color: '#1a202c', fontSize: '20px', marginBottom: '20px' }}>
          ⚗️ Teneur en Métaux Lourds [mg/kg MS]
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
          {[
            { label: 'Al (Aluminium)', id: 'al', default: '6000' },
            { label: 'As (Arsenic)', id: 'as', default: '20' },
            { label: 'Cd (Cadmium)', id: 'cd', default: '10' },
            { label: 'Cr (Chrome)', id: 'cr', default: '80' },
            { label: 'Cu (Cuivre)', id: 'cu', default: '400' },
            { label: 'Fe (Fer)', id: 'fe', default: '6000' },
            { label: 'Hg (Mercure)', id: 'hg', default: '5' },
            { label: 'Ni (Nickel)', id: 'ni', default: '50' },
            { label: 'Pb (Plomb)', id: 'pb', default: '100' },
            { label: 'Zn (Zinc)', id: 'zn', default: '2000' }
          ].map(metal => (
            <div key={metal.id}>
              <label style={labelStyle}>{metal.label}</label>
              <input
                type="number"
                min="0"
                step="0.1"
                value={heavyMetals[metal.id]}
                onChange={(e) => setHeavyMetals({...heavyMetals, [metal.id]: e.target.value})}
                style={inputStyle}
              />
              <div style={{ fontSize: '11px', color: '#6b7280', marginTop: '4px' }}>
                Défaut: {metal.default} mg/kg MS
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Note d'information */}
      <div style={{ marginTop: '20px', padding: '15px', background: '#e0f2fe', border: '1px solid #0ea5e9', borderRadius: '8px' }}>
        <p style={{ fontSize: '14px', color: '#0c4a6e', margin: 0 }}>
          <strong>💡 Information :</strong> Les caractéristiques de combustion et les calculs d'air de combustion se trouvent dans l'onglet <strong>"Combustion & Air"</strong>.
          Les données CHONS et les pouvoirs calorifiques sont automatiquement synchronisés entre les onglets via innerData.
        </p>
      </div>
    </div>
  );
};

export default BouesTab;