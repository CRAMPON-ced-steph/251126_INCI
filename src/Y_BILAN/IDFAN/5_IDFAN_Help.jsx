import React from 'react';
import { getLanguageCode } from '../../F_Gestion_Langues/Fonction_Traduction';
import { translations } from './IDFAN_traduction';

const IDFANhelp = ({ currentLanguage = 'fr' }) => {
  const languageCode = getLanguageCode(currentLanguage);
  const t = (key) => {
    return translations[languageCode]?.[key] || translations['fr']?.[key] || key;
  };

  return (
    <div className="help-container">
      <h2>{t('ID FAN (Induced Draft Fan)')}</h2>
      
      <p>{t('For an ID FAN (induced draft fan), typical overall efficiency ranges between 60% and 75%, depending on configuration and equipment quality.')}</p>
      
      <h3>{t('Detail by component:')}</h3>
      
      <h4>{t('Centrifugal fan')}</h4>
      <ul>
        <li>{t('Efficiency: 70-80% (optimized)')}</li>
        <li>{t('Efficiency: 60-75% (standard)')}</li>
      </ul>
      
      <h4>{t('Electric motor')}</h4>
      <ul>
        <li>{t('Efficiency: 90-95% (high efficiency motor)')}</li>
        <li>{t('Efficiency: 85-92% (standard motor)')}</li>
      </ul>
      
      <h4>{t('Transmission')}</h4>
      <ul>
        <li>{t('Direct: 98-99%')}</li>
        <li>{t('Belts: 94-96%')}</li>
        <li>{t('Gear reducer: 95-98%')}</li>
      </ul>
      
      <h3>{t('Overall efficiency calculation:')}</h3>
      <p className="formula">{t('η_global = η_fan × η_motor × η_transmission')}</p>
      
      <h4>{t('Optimal configuration:')}</h4>
      <ul>
        <li>{t('Fan: 75%')}</li>
        <li>{t('Motor: 93%')}</li>
        <li>{t('Direct transmission: 98%')}</li>
        <li>{t('Overall efficiency = 0.75 × 0.93 × 0.98 = 68%')}</li>
      </ul>
      
      <h4>{t('Standard configuration:')}</h4>
      <ul>
        <li>{t('Fan: 65%')}</li>
        <li>{t('Motor: 90%')}</li>
        <li>{t('Belt transmission: 95%')}</li>
        <li>{t('Overall efficiency = 0.65 × 0.90 × 0.95 = 56%')}</li>
      </ul>
      
      <h3>{t('Recommendations for your code:')}</h3>
      <p>{t('For typical industrial applications, I recommend these default values:')}</p>
      <pre className="code-block">
{`const initialEmissions_IDFAN = {
  'Fan efficiency [%]': 72,        // ${t('Realistic for a good fan')}
  'Motor efficiency [%]': 91,      // ${t('Standard IE3 motor')}
  'Transmission efficiency [%]': 97, // ${t('Quality belt transmission')}
  'Safety factor [-]': 1.15,      // ${t('Standard safety factor')}
  // ...
};`}
      </pre>
      <p>{t('Resulting overall efficiency: 72% × 91% × 97% = 63%')}</p>
      
      <h3>{t('Influencing factors:')}</h3>
      <ul>
        <li>{t('Size: Large fans have better efficiencies')}</li>
        <li>{t('Operating point: Optimal near BEP (Best Efficiency Point)')}</li>
        <li>{t('Wear: Efficiency decreases with fouling')}</li>
        <li>{t('Variable speed: Improves efficiency at partial load')}</li>
      </ul>
      
      <p className="conclusion">{t('An overall efficiency of 65% is a good reference value for a well-sized ID FAN.')}</p>
    </div>
  );
};

export default IDFANhelp;