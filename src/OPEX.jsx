import React, { useState, useEffect } from 'react';
import InputField from './C_Components/input_retro';
import DropdownField from './C_Components/input_retro_deroulant';
import CountryDropdown from './C_Components/input_retro_double_deroulant';
import { updateOpexData } from './A_Transverse_fonction/opexDataService';
import { getOPEXTranslations } from './OPEX_traduction';
import { getLanguageCode } from './F_Gestion_Langues/Fonction_Traduction';

const OPEX_form = ({ onClose, currentLanguage = 'fr' }) => {
  
  const languageCode = getLanguageCode(currentLanguage);
  const t = getOPEXTranslations(languageCode);

  // Options for countries with their CO2 ratios
  const countryOptions = [
    { value: 'FR', label: 'France', ratio: 83 },
    { value: 'DE', label: 'Germany', ratio: 350 },
    { value: 'ES', label: 'Spain', ratio: 200 },
    { value: 'IT', label: 'Italy', ratio: 280 },
    { value: 'UK', label: 'United Kingdom', ratio: 220 },
    { value: 'PL', label: 'Poland', ratio: 650 },
    { value: 'NL', label: 'Netherlands', ratio: 280 },
    { value: 'BE', label: 'Belgium', ratio: 150 },
    { value: 'AT', label: 'Austria', ratio: 120 },
    { value: 'CH', label: 'Switzerland', ratio: 40 },
    { value: 'NO', label: 'Norway', ratio: 20 },
    { value: 'SE', label: 'Sweden', ratio: 35 },
    { value: 'DK', label: 'Denmark', ratio: 110 },
    { value: 'FI', label: 'Finland', ratio: 85 },
    { value: 'PT', label: 'Portugal', ratio: 240 },
    { value: 'GR', label: 'Greece', ratio: 550 },
    { value: 'CZ', label: 'Czech Republic', ratio: 430 },
    { value: 'HU', label: 'Hungary', ratio: 250 },
    { value: 'SK', label: 'Slovakia', ratio: 180 },
    { value: 'SI', label: 'Slovenia', ratio: 270 }
  ];
  const defaultValues = {
    // Section 1: Général
    activeTab: 1,
    selectedCountryCode: 'FR',
    selectedRatio: 83,
    ratioElec: 83,
    currency: '€',
    availability: 8760,

    // Section 2: Transportation Type
    truck15TCO2: 0.238,
    truck15TPrice: 0.25,
    truck20TCO2: 0.223,
    truck20TPrice: 0.24,
    truck25TCO2: 0.119,
    truck25TPrice: 0.23,

    // Section 3: Compressed Air
    airPressure: 7,
    compressorType: 'à vis',
    powerRatio: 0.11,
    airConsumptionPrice: 0.1,

    // Section 4: Electricité
    purchaseElectricityPrice: 200,
    sellingElectricityPrice: 120,

    // Section 5: Gas
    gasTypes: {
      naturalGasH: {molecule: 80, co2Emission: 197},
      naturalGasL: {molecule: 80, co2Emission: 200},
      processGas: {molecule: 60, co2Emission: 210},
    },

    // Section 6: Steam
    steamPrices: {
      highPressure: 40,
      lowPressure1: 30,
      lowPressure2: 25,
      fatal: 10
    },

    // Section 7: Water
    waterPrices: {
      potable: 3,
      cooling: 1,
      demineralized: 5,
      soft: 2,
      river: 0.5
    },

    // Section 8: Byproducts
    byproducts: [
      {
        name: "Incineration ash / clinker / residues",
        cost: 150,
        truckType: 25,
        distance: 30,
        co2PerTKm: 0.119,
        co2PerTrip: 89.25
      },
      {
        name: "Boiler ashes disposal",
        cost: 100,
        truckType: 25,
        distance: 30,
        co2PerTKm: 0.119,
        co2PerTrip: 89.25
      },
      {
        name: "Fly ashes disposal",
        cost: 100,
        truckType: 25,
        distance: 30,
        co2PerTKm: 0.119,
        co2PerTrip: 89.25
      }
    ],

    // Section 9: Fuel Types
    fuelTypes: {
      FOD: {liquid: 1.04, co2Emission: 3.85},
      FOL: {liquid: 0.8, co2Emission: 3.64},
      FOM: {liquid: 0.75, co2Emission: 3.64},
      FOH: {liquid: 0.70, co2Emission: 3.64},
      MDO: {liquid: 1.1, co2Emission: 3.86},
      HFO: {liquid: 0.70, co2Emission: 3.64},
    },

    // Section 10: Reagents
    reagentsTypes: {
      CaOH2: {cost: 0.1, Purity: 90, CO2emission: 0.846, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      CaO: {cost: 0.1, Purity: 95, CO2emission: 1.11, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      CaCO3: {cost: 0.1, Purity: 95, CO2emission: 0.76, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      HCO3: {cost: 1, Purity: 100, CO2emission: 1.166, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      NaOH: {cost: 0.3, Purity: 100, CO2emission: 1.174, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      NaOHCO3: {cost: 200, Purity: 100, CO2emission: 0.76, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      NH3: {cost: 0.05, Purity: 95, CO2emission: 2.11, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      Urea: {cost: 0.05, Purity: 95, CO2emission: 0.76, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      NaBr_CaBr2: {cost: 1, Purity: 52, CO2emission: 0.76, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
      CAP: {cost: 1, Purity: 100, CO2emission: 0.99, truckType: 25, distance: 30, co2PerTKm: 0.119, co2PerTrip: 3.57},
    }
  };

  // Load from localStorage
  const loadFromLocalStorage = (key, defaultValue) => {
    try {
      const savedValue = localStorage.getItem(key);
      return savedValue ? JSON.parse(savedValue) : defaultValue;
    } catch (error) {
      console.error(`Error loading ${key} from localStorage:`, error);
      return defaultValue;
    }
  };

  // State management
  const [activeTab, setActiveTab] = useState(loadFromLocalStorage('opex_activeTab', defaultValues.activeTab));
  const [selectedCountryCode, setSelectedCountryCode] = useState(loadFromLocalStorage('opex_selectedCountryCode', defaultValues.selectedCountryCode));
  const [selectedRatio, setSelectedRatio] = useState(loadFromLocalStorage('opex_selectedRatio', defaultValues.selectedRatio));
  const [ratioElec, setRatioElec] = useState(loadFromLocalStorage('opex_ratioElec', defaultValues.ratioElec));
  const [currency, setCurrency] = useState(loadFromLocalStorage('opex_currency', defaultValues.currency));
  const [availability, setAvailability] = useState(loadFromLocalStorage('opex_availability', defaultValues.availability));

  // Transportation
  const [truck15TCO2, setTruck15TCO2] = useState(loadFromLocalStorage('opex_truck15TCO2', defaultValues.truck15TCO2));
  const [truck15TPrice, setTruck15TPrice] = useState(loadFromLocalStorage('opex_truck15TPrice', defaultValues.truck15TPrice));
  const [truck20TCO2, setTruck20TCO2] = useState(loadFromLocalStorage('opex_truck20TCO2', defaultValues.truck20TCO2));
  const [truck20TPrice, setTruck20TPrice] = useState(loadFromLocalStorage('opex_truck20TPrice', defaultValues.truck20TPrice));
  const [truck25TCO2, setTruck25TCO2] = useState(loadFromLocalStorage('opex_truck25TCO2', defaultValues.truck25TCO2));
  const [truck25TPrice, setTruck25TPrice] = useState(loadFromLocalStorage('opex_truck25TPrice', defaultValues.truck25TPrice));

  // Compressed Air
  const [airPressure, setAirPressure] = useState(loadFromLocalStorage('opex_airPressure', defaultValues.airPressure));
  const [compressorType, setCompressorType] = useState(loadFromLocalStorage('opex_compressorType', defaultValues.compressorType));
  const [powerRatio, setPowerRatio] = useState(loadFromLocalStorage('opex_powerRatio', defaultValues.powerRatio));
  const [airConsumptionPrice, setAirConsumptionPrice] = useState(loadFromLocalStorage('opex_airConsumptionPrice', defaultValues.airConsumptionPrice));

  // Electricity
  const [purchaseElectricityPrice, setPurchaseElectricityPrice] = useState(loadFromLocalStorage('opex_purchaseElectricityPrice', defaultValues.purchaseElectricityPrice));
  const [sellingElectricityPrice, setSellingElectricityPrice] = useState(loadFromLocalStorage('opex_sellingElectricityPrice', defaultValues.sellingElectricityPrice));

  // Gas, Steam, Water, Byproducts
  const [gasTypes, setGasTypes] = useState(loadFromLocalStorage('opex_gasTypes', defaultValues.gasTypes));
  const [steamPrices, setSteamPrices] = useState(loadFromLocalStorage('opex_steamPrices', defaultValues.steamPrices));
  const [waterPrices, setWaterPrices] = useState(loadFromLocalStorage('opex_waterPrices', defaultValues.waterPrices));
  const [byproducts, setByproducts] = useState(loadFromLocalStorage('opex_byproducts', defaultValues.byproducts));
  const [fuelTypes, setFuelTypes] = useState(loadFromLocalStorage('opex_fuelTypes', defaultValues.fuelTypes));
  const [reagentsTypes, setReagentsTypes] = useState(loadFromLocalStorage('opex_reagentsTypes', defaultValues.reagentsTypes));

  // Save to localStorage effects
  useEffect(() => {
    localStorage.setItem('opex_activeTab', JSON.stringify(activeTab));
    localStorage.setItem('opex_selectedCountryCode', JSON.stringify(selectedCountryCode));
    localStorage.setItem('opex_selectedRatio', JSON.stringify(selectedRatio));
    localStorage.setItem('opex_ratioElec', JSON.stringify(ratioElec));
    localStorage.setItem('opex_currency', JSON.stringify(currency));
    localStorage.setItem('opex_availability', JSON.stringify(availability));
  }, [activeTab, selectedCountryCode, selectedRatio, ratioElec, currency, availability]);

  useEffect(() => {
    localStorage.setItem('opex_truck15TCO2', JSON.stringify(truck15TCO2));
    localStorage.setItem('opex_truck15TPrice', JSON.stringify(truck15TPrice));
    localStorage.setItem('opex_truck20TCO2', JSON.stringify(truck20TCO2));
    localStorage.setItem('opex_truck20TPrice', JSON.stringify(truck20TPrice));
    localStorage.setItem('opex_truck25TCO2', JSON.stringify(truck25TCO2));
    localStorage.setItem('opex_truck25TPrice', JSON.stringify(truck25TPrice));
  }, [truck15TCO2, truck15TPrice, truck20TCO2, truck20TPrice, truck25TCO2, truck25TPrice]);

  useEffect(() => {
    localStorage.setItem('opex_airPressure', JSON.stringify(airPressure));
    localStorage.setItem('opex_compressorType', JSON.stringify(compressorType));
    localStorage.setItem('opex_powerRatio', JSON.stringify(powerRatio));
    localStorage.setItem('opex_airConsumptionPrice', JSON.stringify(airConsumptionPrice));
  }, [airPressure, compressorType, powerRatio, airConsumptionPrice]);

  useEffect(() => {
    localStorage.setItem('opex_purchaseElectricityPrice', JSON.stringify(purchaseElectricityPrice));
    localStorage.setItem('opex_sellingElectricityPrice', JSON.stringify(sellingElectricityPrice));
  }, [purchaseElectricityPrice, sellingElectricityPrice]);

  useEffect(() => {
    localStorage.setItem('opex_gasTypes', JSON.stringify(gasTypes));
    localStorage.setItem('opex_fuelTypes', JSON.stringify(fuelTypes));
    localStorage.setItem('opex_reagentsTypes', JSON.stringify(reagentsTypes));
    localStorage.setItem('opex_steamPrices', JSON.stringify(steamPrices));
    localStorage.setItem('opex_waterPrices', JSON.stringify(waterPrices));
    localStorage.setItem('opex_byproducts', JSON.stringify(byproducts));
  }, [gasTypes, fuelTypes, reagentsTypes, steamPrices, waterPrices, byproducts]);

  // Tab configuration
  const tabs = [
    { id: 1, title: t.general || "Général" },
    { id: 2, title: t.transport || "Transport" },
    { id: 3, title: t.compressedAir || "Air Comprimé" },
    { id: 4, title: t.energy || "Energie" },
    { id: 5, title: t.gas || "Gaz" },
    { id: 6, title: t.steam || "Vapeur" },
    { id: 7, title: t.water || "Eau" },
    { id: 8, title: t.byproducts || "Sous-produits" },
    { id: 9, title: t.fuel || "Fuel" },
    { id: 10, title: t.reagents || "Reagents" }
  ];

  // Air compressor power ratio mapping
  const airCompressorPowerRatios = {
    7: {'à piston sec': 0.17,'à spirales non lub': 0.15,'à lobes': 0.13,'à vis': 0.11},
    10: {'à piston sec': 0,'à spirales non lub': 0.25,'à vis': 0.13,'à lobes': 0},
    13: {'à piston sec': 0.2,'à spirales non lub': 0,'à vis': 0.16,'à lobes': 0},
    15: {'à piston sec': 0,'à spirales non lub': 0,'à vis': 0.19,'à lobes': 0}
  };

  // Effect for air compressor selection
  useEffect(() => {
    const ratio = airCompressorPowerRatios[airPressure]?.[compressorType] || 0;
    setPowerRatio(ratio);
  }, [airPressure, compressorType]);

  // Calculate CO2 per trip for byproducts
  useEffect(() => {
    const updatedByproducts = byproducts.map(item => ({
      ...item,
      co2PerTrip: item.co2PerTKm * item.distance 
    }));
    setByproducts(updatedByproducts);
  }, [byproducts.map(item => `${item.co2PerTKm}-${item.distance}`).join(',')]);

  // Update reagent CO2 per trip calculations
  useEffect(() => {
    setReagentsTypes(prevState => {
      const updatedReagents = { ...prevState };
      Object.keys(updatedReagents).forEach(reagentKey => {
        const reagent = updatedReagents[reagentKey];
        const newCo2PerTrip = reagent.co2PerTKm * reagent.truckType * reagent.distance * 2;
        updatedReagents[reagentKey] = {
          ...reagent,
          co2PerTrip: parseFloat(newCo2PerTrip.toFixed(3))
        };
      });
      return updatedReagents;
    });
  }, [JSON.stringify(Object.keys(reagentsTypes).reduce((acc, key) => {
    acc[key] = {
      co2PerTKm: reagentsTypes[key]?.co2PerTKm,
      truckType: reagentsTypes[key]?.truckType,
      distance: reagentsTypes[key]?.distance
    };
    return acc;
  }, {}))]);

  // Update OPEX data service
  useEffect(() => {
    updateOpexData({
      availability,
      ratioElec,
      currency,
      selectedCountryCode,
      selectedRatio,
      truck15TCO2,
      truck15TPrice,
      truck20TCO2,
      truck20TPrice,
      truck25TCO2,
      truck25TPrice,
      airPressure,
      compressorType,
      powerRatio,
      airConsumptionPrice,
      purchaseElectricityPrice,
      sellingElectricityPrice,
      gasTypes,
      fuelTypes,
      reagentsTypes,
      steamPrices,
      waterPrices,
      byproducts
    });
  }, [
    availability, ratioElec, currency, selectedCountryCode, selectedRatio,
    truck15TCO2, truck15TPrice, truck20TCO2, truck20TPrice, truck25TCO2, truck25TPrice,
    airPressure, compressorType, powerRatio, airConsumptionPrice,
    purchaseElectricityPrice, sellingElectricityPrice,
    gasTypes, fuelTypes, reagentsTypes, steamPrices, waterPrices, byproducts
  ]);

  const handleCountryChange = (e) => {
    const countryCode = e.target.value;
    setSelectedCountryCode(countryCode);
    
    // Mettre à jour le ratio en fonction du pays sélectionné
    const country = countryOptions.find(c => c.value === countryCode);
    if (country) {
      setSelectedRatio(country.ratio);
      setRatioElec(country.ratio);
    }
  };

  // Handlers
  const handleGasTypeChange = (type, field, value) => {
    setGasTypes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: parseFloat(value) || 0
      }
    }));
  };

  const handleFuelTypeChange = (type, field, value) => {
    setFuelTypes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: parseFloat(value) || 0
      }
    }));
  };

  const handleWaterPriceChange = (type, value) => {
    setWaterPrices(prev => ({
      ...prev,
      [type]: parseFloat(value) || 0
    }));
  };

  const handleByproductChange = (index, field, value) => {
    const updatedByproducts = [...byproducts];
    updatedByproducts[index] = {
      ...updatedByproducts[index],
      [field]: field === 'name' ? value : (parseFloat(value) || 0)
    };
    setByproducts(updatedByproducts);
  };

  const handleSteamPriceChange = (type, value) => {
    setSteamPrices(prev => ({
      ...prev,
      [type]: parseFloat(value) || 0
    }));
  };

  const handleReagentChange = (type, field, value) => {
    setReagentsTypes(prev => ({
      ...prev,
      [type]: {
        ...prev[type],
        [field]: field === 'Purity' || field === 'distance' || field === 'truckType' ? 
          parseInt(value) || 0 : parseFloat(value) || 0
      }
    }));
  };

  // Reset handlers
  const handleReset = () => {
    Object.keys(localStorage).forEach(key => {
      if (key.startsWith('opex_')) {
        localStorage.removeItem(key);
      }
    });
    window.location.reload();
  };

  const handleSave = () => {
    // Save functionality can be implemented here
    console.log('Data saved successfully');
  };

  const handleCancel = () => {
    if (onClose) {
      onClose();
    } else {
      window.location.reload();
    }
  };

  // Currency options
  const zoneCurrency = ['€', '$'];
  const handleCurrencyChange = (e) => setCurrency(e.target.value);

  // Pressure options  
  const pressureOptions = ['7', '10', '13', '15'];
  const handlePressureChange = (e) => setAirPressure(e.target.value);

  // Compressor type options
  const compressorTypeOptions = ['à lobes', 'à vis', 'à piston sec', 'à spirales non lub'];
  const handlecompressorTypeOptionsChange = (e) => setCompressorType(e.target.value);

  return (
    <div className="container mx-auto p-4">
      <h1>{t.opexParameters || "Paramètres OPEX"}</h1>
  
      {/* Tab navigation */}
      <div style={{ display: 'flex', marginBottom: '20px' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`px-4 py-2 font-medium transition-colors duration-200 ${
              activeTab === tab.id
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-blue-500 hover:text-white'
            }`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.title}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="cadre_param_bilan">
        {activeTab === 1 && (
          <div>
            <h2>{t.general || "Général"}</h2>
            <CountryDropdown 
              label={t.country || "Pays"} 
              value={selectedCountryCode} 
              onChange={handleCountryChange} 
              unit=""
              options={countryOptions}
            />
            <InputField 
              label={t.ratioElec || "Ratio elec"} 
              unit="[g CO2/kWhé]" 
              value={ratioElec} 
              onChange={(e) => setRatioElec(parseFloat(e.target.value) || 0)} 
            />
            <DropdownField 
              label={t.currency || "Devise"} 
              value={currency} 
              onChange={handleCurrencyChange} 
              unit="" 
              options={zoneCurrency}
            />
            <InputField 
              label={t.availability || "Availability"} 
              unit="[h]" 
              value={availability} 
              onChange={(e) => setAvailability(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 2 && (
          <div>
            <h2>{t.transportationType || "Transportation Type"}</h2>
            <h4>{t.truck15T || "Camion de 15 T"}</h4>
            <InputField 
              label={t.co2EmissionPerKmPerT || "CO2 emission par km par T"} 
              unit="[kgCO2/T.km]" 
              value={truck15TCO2} 
              onChange={(e) => setTruck15TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label={t.evacuationPrice || "Prix evacuation"} 
              unit="[Prix/km]" 
              value={truck15TPrice} 
              onChange={(e) => setTruck15TPrice(parseFloat(e.target.value) || 0)} 
            />
            <h4>{t.truck20T || "Camion de 20 T"}</h4>
            <InputField 
              label={t.co2EmissionPerKmPerT || "CO2 emission par km par T"} 
              unit="[kgCO2/T.km]" 
              value={truck20TCO2} 
              onChange={(e) => setTruck20TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label={t.evacuationPrice || "Prix evacuation"} 
              unit="[Prix/km]" 
              value={truck20TPrice} 
              onChange={(e) => setTruck20TPrice(parseFloat(e.target.value) || 0)} 
            />
            <h4>{t.truck25T || "Camion de 25 T"}</h4>
            <InputField 
              label={t.co2EmissionPerKmPerT || "CO2 emission par km par T"} 
              unit="[kgCO2/T.km]" 
              value={truck25TCO2} 
              onChange={(e) => setTruck25TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label={t.evacuationPrice || "Prix evacuation"} 
              unit="[Prix/km]" 
              value={truck25TPrice} 
              onChange={(e) => setTruck25TPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 3 && (
          <div>
            <h2>{t.compressedAirN2 || "Compressed air / N2 produced on site"}</h2>
            <h3>{t.compressedAirProducedByPlant || "Air comprimé produit par l'usine"}</h3>
            <DropdownField 
              label={t.compressedAirPressure || "Pression du réseau d'air comprimé"} 
              value={airPressure} 
              onChange={handlePressureChange} 
              unit="bar" 
              options={pressureOptions}
            />
            <DropdownField 
              label={t.airCompressorTechnology || "Technologie de compresseur d'air"} 
              value={compressorType} 
              onChange={handlecompressorTypeOptionsChange} 
              unit="" 
              options={compressorTypeOptions}
            />
            <InputField 
              label={t.electricConsumptionRatio || "Ratio de conso élec"} 
              unit="[kWh/Nm3]" 
              value={powerRatio} 
              readOnly 
            />
            <h3>{t.compressedAirPrice || "Prix de l'air comprimé"}</h3>
            <InputField 
              label={t.consumptionPrice || "Prix de la consommation"} 
              unit="[k€/1000 Nm3]" 
              value={airConsumptionPrice} 
              onChange={(e) => setAirConsumptionPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 4 && (
          <div>
            <h3>{t.electricity || "Electricité"}</h3>
            <InputField 
              label={t.purchasePriceElectricity || "Purchase price of electricity"} 
              unit="[€/MWh]" 
              value={purchaseElectricityPrice} 
              onChange={(e) => setPurchaseElectricityPrice(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label={t.sellingPriceElectricity || "Selling price of electricity"} 
              unit="[€/MWh]" 
              value={sellingElectricityPrice} 
              onChange={(e) => setSellingElectricityPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 5 && (
          <div>
            <h3>{t.gas || "Gas"}</h3>
            <h4>{t.naturalGasHType || "Natural gas H type"}</h4>
            <InputField 
              label={t.natGasMolecule || "Nat gas molecule"} 
              unit="[€/MWh PCS]" 
              value={gasTypes.naturalGasH.molecule} 
              onChange={(e) => handleGasTypeChange('naturalGasH', 'molecule', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "Emission de CO2"} 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.naturalGasH.co2Emission} 
              onChange={(e) => handleGasTypeChange('naturalGasH', 'co2Emission', e.target.value)} 
            />
            <h4>{t.naturalGasLType || "Natural gas L type"}</h4>
            <InputField 
              label={t.natGasMolecule || "Nat gas molecule"} 
              unit="[€/MWh PCS]" 
              value={gasTypes.naturalGasL.molecule} 
              onChange={(e) => handleGasTypeChange('naturalGasL', 'molecule', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "Emission de CO2"} 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.naturalGasL.co2Emission} 
              onChange={(e) => handleGasTypeChange('naturalGasL', 'co2Emission', e.target.value)} 
            />
            <h4>{t.processGas || "Process gas"}</h4>
            <InputField 
              label={t.natGasMolecule || "Nat gas molecule"} 
              unit="[€/MWh PCS]" 
              value={gasTypes.processGas.molecule} 
              onChange={(e) => handleGasTypeChange('processGas', 'molecule', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "Emission de CO2"} 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.processGas.co2Emission} 
              onChange={(e) => handleGasTypeChange('processGas', 'co2Emission', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 6 && (
          <div>
            <h2>{t.steamSellingPrice || "Steam selling price"}</h2>
            <InputField 
              label={t.steamHighPressure || "Steam High Pressure"} 
              unit="[€/T]" 
              value={steamPrices.highPressure} 
              onChange={(e) => handleSteamPriceChange('highPressure', e.target.value)} 
            />
            <InputField 
              label={t.steamLowPressureP1 || "Steam LowPressure P1"} 
              unit="[€/T]" 
              value={steamPrices.lowPressure1} 
              onChange={(e) => handleSteamPriceChange('lowPressure1', e.target.value)} 
            />
            <InputField 
              label={t.steamLowPressureP2 || "Steam LowPressure P2"} 
              unit="[€/T]" 
              value={steamPrices.lowPressure2} 
              onChange={(e) => handleSteamPriceChange('lowPressure2', e.target.value)} 
            />
            <InputField 
              label={t.fatalSteam || "Fatal Steam"} 
              unit="[€/MWh]" 
              value={steamPrices.fatal} 
              onChange={(e) => handleSteamPriceChange('fatal', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 7 && (
          <div>
            <h2>{t.water || "Water"}</h2>            
            <InputField 
              label={t.potableWater || "Potable water"} 
              unit="[€/m3]" 
              value={waterPrices.potable} 
              onChange={(e) => handleWaterPriceChange('potable', e.target.value)} 
            />
            <InputField 
              label={t.coolingWater || "Cooling water"} 
              unit="[€/m3]" 
              value={waterPrices.cooling} 
              onChange={(e) => handleWaterPriceChange('cooling', e.target.value)} 
            />
            <InputField 
              label={t.demineralizedWater || "Demineralized water"} 
              unit="[€/m3]" 
              value={waterPrices.demineralized} 
              onChange={(e) => handleWaterPriceChange('demineralized', e.target.value)} 
            />
            <InputField 
              label={t.softWater || "Soft water"} 
              unit="[€/m3]" 
              value={waterPrices.soft} 
              onChange={(e) => handleWaterPriceChange('soft', e.target.value)} 
            />
            <InputField 
              label={t.riverWater || "River water"} 
              unit="[€/m3]" 
              value={waterPrices.river} 
              onChange={(e) => handleWaterPriceChange('river', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 8 && (
          <div>
            <h2 className="text-xl font-semibold mb-4 text-left">{t.byproductsShippingTreatment || "Byproducts : shipping + treatment"}</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full bg-white table-fixed">
                <colgroup>
                  <col style={{width: '25%'}} />
                  <col style={{width: '20%'}} />
                  <col style={{width: '15%'}} />
                  <col style={{width: '12%'}} />
                  <col style={{width: '18%'}} />
                  <col style={{width: '18%'}} />
                </colgroup>
                <thead>
                  <tr>
                    <th className="p-1 border text-center text-sm">{t.product || "Produit"}</th>
                    <th className="p-1 border text-center text-sm">{t.cost || "Cost"} (€/T)</th>
                    <th className="p-1 border text-center text-sm">{t.truckType || "Truck Type"} [T]</th>
                    <th className="p-1 border text-center text-sm">{t.distance || "Distance"} [km]</th>
                    <th className="p-1 border text-center text-sm">kg.CO2/T.km</th>
                    <th className="p-1 border text-center text-sm">kg CO2/trajet</th>
                  </tr>
                </thead>
                <tbody>
                  {byproducts.map((item, index) => {
                    const getCO2PerTKm = (truckType) => {
                      switch(parseInt(truckType)) {
                        case 15: return truck15TCO2;
                        case 20: return truck20TCO2;
                        case 25: return truck25TCO2;
                        default: return 0;
                      }
                    };
                    
                    return (
                      <tr key={index}>
                        <td className="p-1 border">
                          <span className="block text-sm text-center truncate" title={item.name}>{item.name}</span>
                        </td>
                        <td className="p-1 border">
                          <input 
                            type="number" 
                            step="0.01"
                            className="w-full p-1 text-center text-sm"
                            value={item.cost}
                            onChange={(e) => handleByproductChange(index, 'cost', e.target.value)}
                          />
                        </td>
                        <td className="p-1 border text-center">
                          <select
                            className="w-full p-1 text-center text-sm"
                            value={item.truckType.toString()}
                            onChange={(e) => {
                              const truckType = parseInt(e.target.value);
                              const updatedByproducts = [...byproducts];
                              updatedByproducts[index] = {
                                ...updatedByproducts[index],
                                truckType: truckType,
                                co2PerTKm: getCO2PerTKm(truckType)
                              };
                              setByproducts(updatedByproducts);
                            }}
                          >
                            <option value="15">15 T</option>
                            <option value="20">20 T</option>
                            <option value="25">25 T</option>
                          </select>
                        </td>
                        <td className="p-1 border">
                          <input 
                            type="number" 
                            step="1"
                            className="w-full p-1 text-center text-sm"
                            value={item.distance}
                            onChange={(e) => handleByproductChange(index, 'distance', e.target.value)}
                          />
                        </td>
                        <td className="p-1 border">
                          <div className="w-full p-1 text-center text-sm bg-gray-100">
                            {getCO2PerTKm(item.truckType).toFixed(3)}
                          </div>
                        </td>
                        <td className="p-1 border">
                          <div className="w-full p-1 text-center text-sm bg-gray-100">
                            {item.co2PerTrip.toFixed(2)}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 9 && (
          <div>
            <h3>{t.fuel || "Fuel"}</h3>
            {Object.entries(fuelTypes).map(([fuelKey, fuelData]) => (
              <div key={fuelKey}>
                <h4>{fuelKey}</h4>
                <InputField 
                  label={fuelKey} 
                  unit="[€/kg]" 
                  value={fuelData.liquid} 
                  onChange={(e) => handleFuelTypeChange(fuelKey, 'liquid', e.target.value)} 
                />
                <InputField 
                  label={t.co2Emission || "Emission de CO2"} 
                  unit="[kgCO2/kg]" 
                  value={fuelData.co2Emission} 
                  onChange={(e) => handleFuelTypeChange(fuelKey, 'co2Emission', e.target.value)} 
                />
              </div>
            ))}
          </div>
        )}

        {activeTab === 10 && (
          <div>
            <h3>{t.reagents || "Reagents"}</h3>
            
            <h4>{t.slakedLime || "Slaked Lime (Ca(OH)2)"}</h4>
            <InputField 
              label={t.cost || "Cost"} 
              unit="[€/kg]" 
              value={reagentsTypes.CaOH2.cost} 
              onChange={(e) => handleReagentChange('CaOH2', 'cost', e.target.value)} 
            />
            <InputField 
              label={t.Purity || "Purity"} 
              unit="[%]" 
              value={reagentsTypes.CaOH2.Purity} 
              onChange={(e) => handleReagentChange('CaOH2', 'Purity', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "CO2 Emission"} 
              unit="[kgCO2/kg]" 
              value={reagentsTypes.CaOH2.CO2emission} 
              onChange={(e) => handleReagentChange('CaOH2', 'CO2emission', e.target.value)} 
            />
            <InputField 
              label={t.truckType || "Truck Type"} 
              unit="[tons]" 
              value={reagentsTypes.CaOH2.truckType} 
              onChange={(e) => handleReagentChange('CaOH2', 'truckType', e.target.value)} 
            />
            <InputField 
              label={t.distance || "Distance"} 
              unit="[km]" 
              value={reagentsTypes.CaOH2.distance} 
              onChange={(e) => handleReagentChange('CaOH2', 'distance', e.target.value)} 
            />
            <InputField 
              label={t.co2PerTKm || "CO2 par TKm"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaOH2.co2PerTKm}
              onChange={(e) => handleReagentChange('CaOH2', 'co2PerTKm', e.target.value)} 
            />
            <InputField 
              label={t.co2PerDelivery || "CO2 par livraison"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaOH2.co2PerTrip}
              readOnly
            />

            <h4>{t.quickLime || "Quick Lime (CaO)"}</h4>
            <InputField 
              label={t.cost || "Cost"} 
              unit="[€/kg]"
              value={reagentsTypes.CaO.cost} 
              onChange={(e) => handleReagentChange('CaO', 'cost', e.target.value)} 
            />
            <InputField 
              label={t.Purity || "Purity"} 
              unit="[%]" 
              value={reagentsTypes.CaO.Purity} 
              onChange={(e) => handleReagentChange('CaO', 'Purity', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "CO2 Emission"} 
              unit="[kgCO2/kg]" 
              value={reagentsTypes.CaO.CO2emission} 
              onChange={(e) => handleReagentChange('CaO', 'CO2emission', e.target.value)} 
            />
            <InputField 
              label={t.truckType || "Truck Type"} 
              unit="[tons]"
              value={reagentsTypes.CaO.truckType} 
              onChange={(e) => handleReagentChange('CaO', 'truckType', e.target.value)} 
            />
            <InputField 
              label={t.distance || "Distance"} 
              unit="[km]" 
              value={reagentsTypes.CaO.distance} 
              onChange={(e) => handleReagentChange('CaO', 'distance', e.target.value)} 
            />
            <InputField 
              label={t.co2PerTKm || "CO2 per TKm"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaO.co2PerTKm} 
              onChange={(e) => handleReagentChange('CaO', 'co2PerTKm', e.target.value)} 
            />
            <InputField 
              label={t.co2PerDelivery || "CO2 par livraison"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaO.co2PerTrip} 
              readOnly
            />

            <h4>{t.calciumCarbonate || "Calcium Carbonate (CaCO3)"}</h4>
            <InputField 
              label={t.cost || "Cost"} 
              unit="[€/kg]" 
              value={reagentsTypes.CaCO3.cost} 
              onChange={(e) => handleReagentChange('CaCO3', 'cost', e.target.value)} 
            />
            <InputField 
              label={t.Purity || "Purity"} 
              unit="[%]" 
              value={reagentsTypes.CaCO3.Purity}  
              onChange={(e) => handleReagentChange('CaCO3', 'Purity', e.target.value)} 
            />
            <InputField 
              label={t.co2Emission || "CO2 Emission"} 
              unit="[kgCO2/kg]" 
              value={reagentsTypes.CaCO3.CO2emission} 
              onChange={(e) => handleReagentChange('CaCO3', 'CO2emission', e.target.value)} 
            />
            <InputField 
              label={t.truckType || "Truck Type"} 
              unit="[tons]" 
              value={reagentsTypes.CaCO3.truckType} 
              onChange={(e) => handleReagentChange('CaCO3', 'truckType', e.target.value)} 
            />
            <InputField 
              label={t.distance || "Distance"} 
              unit="[km]" 
              value={reagentsTypes.CaCO3.distance} 
              onChange={(e) => handleReagentChange('CaCO3', 'distance', e.target.value)} 
            />
            <InputField 
              label={t.co2PerTKm || "CO2 per TKm"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaCO3.co2PerTKm} 
              onChange={(e) => handleReagentChange('CaCO3', 'co2PerTKm', e.target.value)} 
            />
            <InputField 
              label={t.co2PerDelivery || "CO2 par livraison"} 
              unit="[kgCO2/t.km]" 
              value={reagentsTypes.CaCO3.co2PerTrip} 
              readOnly
            />

            {/* Autres réactifs avec la même structure */}
            {Object.entries(reagentsTypes).filter(([key]) => !['CaOH2', 'CaO', 'CaCO3'].includes(key)).map(([reagentKey, reagentData]) => (
              <div key={reagentKey}>
                <h4>{t[reagentKey] || reagentKey}</h4>
                <InputField 
                  label={t.cost || "Cost"} 
                  unit="[€/kg]" 
                  value={reagentData.cost} 
                  onChange={(e) => handleReagentChange(reagentKey, 'cost', e.target.value)} 
                />
                <InputField 
                  label={t.Purity || "Purity"} 
                  unit="[%]" 
                  value={reagentData.Purity} 
                  onChange={(e) => handleReagentChange(reagentKey, 'Purity', e.target.value)} 
                />
                <InputField 
                  label={t.co2Emission || "CO2 Emission"} 
                  unit="[kgCO2/kg]" 
                  value={reagentData.CO2emission} 
                  onChange={(e) => handleReagentChange(reagentKey, 'CO2emission', e.target.value)} 
                />
                <InputField 
                  label={t.truckType || "Truck Type"} 
                  unit="[tons]" 
                  value={reagentData.truckType} 
                  onChange={(e) => handleReagentChange(reagentKey, 'truckType', e.target.value)} 
                />
                <InputField 
                  label={t.distance || "Distance"} 
                  unit="[km]" 
                  value={reagentData.distance}
                  onChange={(e) => handleReagentChange(reagentKey, 'distance', e.target.value)} 
                />
                <InputField 
                  label={t.co2PerTKm || "CO2 per TKm"} 
                  unit="[kgCO2/t.km]" 
                  value={reagentData.co2PerTKm} 
                  onChange={(e) => handleReagentChange(reagentKey, 'co2PerTKm', e.target.value)} 
                />
                <InputField 
                  label={t.co2PerDelivery || "CO2 par livraison"} 
                  unit="[kgCO2/t.km]" 
                  value={reagentData.co2PerTrip} 
                  readOnly
                />
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Controls */}
      <div className="flex justify-end mt-6">
        <button 
          type="button" 
          className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-6 rounded mr-4"
          onClick={handleReset}
        >
          {t.reset || "Réinitialiser"}
        </button>
        <button 
          type="button" 
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-6 rounded mr-4"
          onClick={handleSave}
        >
          {t.save || "Enregistrer"}
        </button>
        <button 
          type="button" 
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-6 rounded"
          onClick={handleCancel}
        >
          {t.cancel || "Annuler"}
        </button>
      </div>
    </div>
  );
};

export default OPEX_form;