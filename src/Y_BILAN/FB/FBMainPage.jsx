import React, { useState } from 'react';
import BouesTab from './1_BouesTab';
//import CombustionParameters from './1_Combustion_essai';
import CombustionTab from './2_CombustionTab2';

//import CombustionTab from './2_CombustionEtBilan';

//import FBdesignVoute from './4_FB_Design_VOUTE';
//import FBopex from './5_FB_Opex';

//OPEX sans le cout

import PrintButton from '../../C_Components/Windows_print';
import Input_bilan from '../../C_Components/MiseEnFormeInputParamBilan';
import '../../index.css';

import { getTranslatedParameter, getLanguageCode } from '../../F_Gestion_Langues/Fonction_Traduction';
import { translations } from './FB_traduction';

const FBMainPage = ({ nodeData, title, onSendData, onClose, onGoBack, currentLanguage = 'fr' }) => {
  const [innerData, setInnerData] = useState({});
  
  const tabs = [
    {
      name: 'boues',
      label: 'Caractéristiques des Boues',
      content: (
        <BouesTab 
          innerData={innerData}
          currentLanguage="fr"
        />
      ),
    },


    {
      name: 'combustion',
      label: 'Combustion & Air',
      content: (
        <CombustionTab 
          innerData={innerData}
          currentLanguage="fr"
        />
      )
    },



  ];

  const [activeTab, setActiveTab] = useState(tabs[0].name);
  
  const renderTabContent = () => {
    const active = tabs.find((tab) => tab.name === activeTab);
    return active ? active.content : null;
  };

  const clearForm = () => {
    setInnerData({});
    // Force le rafraîchissement en changeant de clé
    window.location.reload();
  };

  const saveData = () => {
    // Préparer les données pour enregistrement
    const data = {
      fonctionnement: {
        jours: innerData.daysPerWeek || 0,
        heures: innerData.hoursPerDay || 0,
        total: innerData.totalHoursPerWeek || 0
      },
      boues: {
        type: innerData.sludgeType || '',
        siccite: innerData.dryMatter || 0,
        matiereVolatile: innerData.volatileMatter || 0,
        quantite: innerData.sludgeQuantity || 0,
        matiereBrute: innerData.rawMatter || 0,
        volatileKg: innerData.volatileMatterKg || 0,
        eauExtraite: innerData.extractedWater || 0,
        matiereMinerale: innerData.mineralMatter || 0
      },
      chons: {
        C: innerData.C_percent || 0,
        H: innerData.H_percent || 0,
        O: innerData.O_percent || 0,
        N: innerData.N_percent || 0,
        S: innerData.S_percent || 0,
        Cl: innerData.Cl_percent || 0,
        sumPercent: innerData.sumPercent || 0
      },
      combustion: {
        type: innerData.fuelType || '',
        densite: innerData.fuelDensity || 0,
        pci: innerData.fuelPCI || 0,
        excessAir: innerData.excessAir || 0,
        masseGaz: innerData.gasMass || 0,
        r0: innerData.paramR0 || 0,
        v0: innerData.paramV0 || 0,
        b1: innerData.paramB1 || 0
      },
      airCombustion: {
        volumeTotal: innerData.volumeTOT || 0,
        masseAirSec: innerData.masseAirSecComburant || 0,
        volumeAirSec: innerData.volumeAirSec || 0
      }
    };

    let summary = `DONNÉES ENREGISTRÉES AVEC SUCCÈS\n\n`;
    summary += `📅 FONCTIONNEMENT\n`;
    summary += `• ${data.fonctionnement.jours} jours/semaine × ${data.fonctionnement.heures} h/jour\n`;
    summary += `• Total: ${data.fonctionnement.total} heures/semaine\n\n`;

    summary += `🧪 CARACTÉRISTIQUES DES BOUES\n`;
    summary += `• Type: ${data.boues.type}\n`;
    summary += `• Siccité: ${data.boues.siccite}%\n`;
    summary += `• Quantité: ${data.boues.quantite} kg MS/h\n`;
    summary += `• Matière volatile: ${data.boues.volatileKg} kg/h\n\n`;

    summary += `🔥 COMBUSTION\n`;
    summary += `• Combustible: ${data.combustion.type}\n`;
    summary += `• PCI: ${data.combustion.pci} kCal/kg\n`;
    summary += `• Excès d'air: ${data.combustion.excessAir}%\n`;
    summary += `• Paramètre B1: ${data.combustion.b1}\n\n`;

    summary += `💨 AIR DE COMBUSTION\n`;
    summary += `• Volume total: ${data.airCombustion.volumeTotal} m³/h\n`;
    summary += `• Masse air sec: ${data.airCombustion.masseAirSec} kg/h\n\n`;

    summary += `Les données ont été sauvegardées et sont prêtes pour l'export.\n`;
    summary += `➡️ Les données sont synchronisées entre les onglets.`;

    alert(summary);

    localStorage.setItem('bouesData', JSON.stringify(data));
    console.log('Données sauvegardées:', data);
    console.log('innerData complet:', innerData);
  };

  const isSaveBtnDisabled = () => {
    return !innerData.daysPerWeek ||
      !innerData.hoursPerDay ||
      !innerData.sludgeType ||
      !innerData.dryMatter ||
      !innerData.sludgeQuantity ||
      !innerData.fuelType ||
      !innerData.excessAir;
  };

  return (
    <div className="container">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
        }}
      >
        <h1>Caractéristiques de Fonctionnement - Four à Lit Fluidisé</h1>
        
        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={clearForm}
            style={{
              padding: '8px 16px',
              background: '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Effacer
          </button>
          
          <button
            onClick={saveData}
            disabled={isSaveBtnDisabled()}
            style={{
              padding: '8px 16px',
              background: isSaveBtnDisabled() ? '#9ca3af' : '#28a745',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: isSaveBtnDisabled() ? 'not-allowed' : 'pointer',
              fontSize: '14px',
              fontWeight: '600'
            }}
          >
            Enregistrer
          </button>
        </div>
      </div>

      <div className="underline"></div>

      {/* Système d'onglets */}
      <div
        style={{
          display: 'flex',
          borderBottom: '2px solid #ddd',
          marginBottom: '20px',
          flex: 1,
        }}
      >
        {tabs.map((tab) => (
          <button
            key={tab.name}
            onClick={() => setActiveTab(tab.name)}
            style={{
              padding: '10px 20px',
              background: activeTab === tab.name ? '#4a90e2' : 'white',
              color: activeTab === tab.name ? 'white' : '#333',
              border: 'none',
              borderBottom:
                activeTab === tab.name
                  ? '2px solid #4a90e2'
                  : '2px solid transparent',
              cursor: 'pointer',
              fontWeight: activeTab === tab.name ? 'bold' : 'normal',
              flex: 1,
              minWidth: '200px',
              fontSize: '14px',
              transition: 'all 0.3s ease',
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Contenu de l'onglet actif */}
      <div
        style={{
          padding: '20px',
          background: '#f9f9f9',
          borderRadius: '8px',
          minHeight: '500px'
        }}
      >
        {renderTabContent()}
      </div>
    </div>
  );
};

export default FBMainPage;