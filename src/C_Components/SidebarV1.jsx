import React, { useState } from 'react';

import { getSidebarTranslations } from './SidebarV1_traduction';
import { getLanguageCode } from '../F_Gestion_Langues/Fonction_Traduction';

const Sidebar = ({ onAddNode, currentLanguage = 'fr' }) => {
  const [openSection, setOpenSection] = useState(null);
  const toggleSection = (section) => {
    setOpenSection(openSection === section ? null : section);
  };

  const languageCode = getLanguageCode(currentLanguage);
  const t = getSidebarTranslations(languageCode);

  return (
    <div style={{ width: '180px', borderRight: '1px solid #ddd', padding: '10px' }}>
      <div>
        <h3 onClick={() => toggleSection('Furnace')} style={{ cursor: 'pointer' }}>
          {t.furnace}
        </h3>
        {openSection === 'Furnace' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={() => onAddNode('RK')}>{t.addRotaryKiln}</button>
            <button onClick={() => onAddNode('GF')}>{t.addGrateFurnace}</button>
            <button onClick={() => onAddNode('FB')}>{t.addFluidizedBed}</button>
          </div>
        )}
      </div>

      <div>
        <h3 onClick={() => toggleSection('Energy_recovery')} style={{ cursor: 'pointer' }}>
          {t.energyRecovery}
        </h3>
        {openSection === 'Energy_recovery' && (
          <button onClick={() => onAddNode('WHB')}>{t.addWasteHeatBoiler}</button>
        )}
      </div>

      <div>
        <h3 onClick={() => toggleSection('Dry_treatment')} style={{ cursor: 'pointer' }}>
          {t.dryTreatment}
        </h3>
        {openSection === 'Dry_treatment' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={() => onAddNode('BHF')}>{t.addBHF}</button>
            <button onClick={() => onAddNode('ELECTROFILTER')}>{t.addElectrofilter}</button>
            <button onClick={() => onAddNode('CYCLONE')}>{t.addCyclone}</button>
            <button onClick={() => onAddNode('REACTOR')}>{t.addReactor}</button>
          </div>
        )}
      </div>

      <div>
        <h3 onClick={() => toggleSection('Wet_treatment')} style={{ cursor: 'pointer' }}>
          {t.wetTreatment}
        </h3>
        {openSection === 'Wet_treatment' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={() => onAddNode('QUENCH')}>{t.addQuench}</button>
            <button onClick={() => onAddNode('COOLINGTOWER')}>{t.addCoolingTower}</button>
            <button onClick={() => onAddNode('DENOX')}>{t.addDenoxCatalyst}</button>
            <button onClick={() => onAddNode('SCRUBBER')}>{t.addScrubber}</button>
          </div>
        )}
      </div>

      <div>
        <h3 onClick={() => toggleSection('Exit')} style={{ cursor: 'pointer' }}>
          {t.exit}
        </h3>
        {openSection === 'Exit' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={() => onAddNode('IDFAN')}>{t.addIDFan}</button>
            <button onClick={() => onAddNode('STACK')}>{t.addStack}</button>
            <button onClick={() => onAddNode('CO2')}>{t.addCO2Capture}</button>
          </div>
        )}
      </div>

      {/* 
      <div>
        <h3 onClick={() => toggleSection('Diagramme')} style={{ cursor: 'pointer' }}>
          {t.diagrams}
        </h3>
        {openSection === 'Diagramme' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button onClick={() => onAddNode('HZ_DIAGRAMME')}>{t.hzDiagram}</button>
            <button onClick={() => onAddNode('NHZ_DIAGRAMME')}>{t.nhzDiagram}</button>
          </div>
        )}
      </div> 
      */}
    </div>
  );
};

export default Sidebar;