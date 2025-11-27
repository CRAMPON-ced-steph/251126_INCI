import React, { useState, useEffect } from 'react';
import InputField from './C_Components/input_retro';
import DropdownField from './C_Components/input_retro_deroulant';
import CountryDropdown from './C_Components/input_retro_double_deroulant';
import { updateOpexData } from './A_Transverse_fonction/opexDataService';

//import { getOPEXtranslations } from './OPEX_traduction';
import { getLanguageCode } from './F_Gestion_Langues/Fonction_Traduction';

const OPEX_form = ({ onClose,  currentLanguage = 'fr' }) => {
  
  const languageCode = getLanguageCode(currentLanguage);
  const t = getOPEXTranslations(languageCode);
  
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
    { id: 1, title: "Général" },
    { id: 2, title: "Transport" },
    { id: 3, title: "Air Comprimé" },
    { id: 4, title: "Energie" },
    { id: 5, title: "Gaz" },
    { id: 6, title: "Vapeur" },
    { id: 7, title: "Eau" },
    { id: 8, title: "Sous-produits" },
    { id: 9, title: "Fuel" },
    { id: 10, title: "Reagents" }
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
  }, [byproducts]);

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
  };

  const handleCancel = () => {
    window.location.reload();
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





      <h1>Paramètres OPEX</h1>
  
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
            <h2>Général</h2>
            <CountryDropdown 
              label="Pays" 
              value={selectedCountryCode} 
              onChange={handleCountryChange} 
              unit=""
            />
            <InputField 
              label="Ratio elec" 
              unit="[g CO2/kWhé]" 
              value={selectedRatio} 
              onChange={(e) => setRatioElec(e.target.value)} 
            />
            <DropdownField 
              label="Devise" 
              value={currency} 
              onChange={handleCurrencyChange} 
              unit="" 
              options={zoneCurrency}
            />
            <InputField 
              label="Availability" 
              unit="[h]" 
              value={availability} 
              onChange={(e) => setAvailability(e.target.value)} 
            />
          </div>
        )}

        {activeTab === 2 && (
          <div>
            <h2>Transportation Type</h2>
            <h4>Camion de 15 T</h4>
            <InputField 
              label="CO2 emission par km par T" 
              unit="[kgCO2/T.km]" 
              value={truck15TCO2} 
              onChange={(e) => setTruck15TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label="Prix evacuation" 
              unit="[Prix/km]" 
              value={truck15TPrice} 
              onChange={(e) => setTruck15TPrice(parseFloat(e.target.value) || 0)} 
            />
            <h4>Camion de 20 T</h4>
            <InputField 
              label="CO2 emission par km par T" 
              unit="[kgCO2/T.km]" 
              value={truck20TCO2} 
              onChange={(e) => setTruck20TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label="Prix evacuation" 
              unit="[Prix/km]" 
              value={truck20TPrice} 
              onChange={(e) => setTruck20TPrice(parseFloat(e.target.value) || 0)} 
            />
            <h4>Camion de 25 T</h4>
            <InputField 
              label="CO2 emission par km par T" 
              unit="[kgCO2/T.km]" 
              value={truck25TCO2} 
              onChange={(e) => setTruck25TCO2(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label="Prix evacuation" 
              unit="[Prix/km]" 
              value={truck25TPrice} 
              onChange={(e) => setTruck25TPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 3 && (
          <div>
            <h2>Compressed air / N2 produced on site</h2>
            <h3>Air comprimé produit par l'usine</h3>
            <DropdownField 
              label="Pression du réseau d'air comprimé" 
              value={airPressure} 
              onChange={handlePressureChange} 
              unit="bar" 
              options={pressureOptions}
            />
            <DropdownField 
              label="Technologie de compresseur d'air" 
              value={compressorType} 
              onChange={handlecompressorTypeOptionsChange} 
              unit="" 
              options={compressorTypeOptions}
            />
            <InputField 
              label="Ratio de conso élec" 
              unit="[kWh/Nm3]" 
              value={powerRatio} 
              readOnly 
            />
            <h3>Prix de l'air comprimé</h3>
            <InputField 
              label="Prix de la consommation" 
              unit="[k€/1000 Nm3]" 
              value={airConsumptionPrice} 
              onChange={(e) => setAirConsumptionPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 4 && (
          <div>
            <h3>Electricité</h3>
            <InputField 
              label="Purchase price of electricity" 
              unit="[€/MWh]" 
              value={purchaseElectricityPrice} 
              onChange={(e) => setPurchaseElectricityPrice(parseFloat(e.target.value) || 0)} 
            />
            <InputField 
              label="Selling price of electricity" 
              unit="[€/MWh]" 
              value={sellingElectricityPrice} 
              onChange={(e) => setSellingElectricityPrice(parseFloat(e.target.value) || 0)} 
            />
          </div>
        )}

        {activeTab === 5 && (
          <div>
            <h3>Gas</h3>
            <h4>Natural gas H type</h4>
            <InputField 
              label="Nat gas molecule" 
              unit="[€/MWh PCS]" 
              value={gasTypes.naturalGasH.molecule} 
              onChange={(e) => handleGasTypeChange('naturalGasH', 'molecule', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.naturalGasH.co2Emission} 
              onChange={(e) => handleGasTypeChange('naturalGasH', 'co2Emission', e.target.value)} 
            />
            <h4>Natural gas L type</h4>
            <InputField 
              label="Nat gas molecule" 
              unit="[€/MWh PCS]" 
              value={gasTypes.naturalGasL.molecule} 
              onChange={(e) => handleGasTypeChange('naturalGasL', 'molecule', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.naturalGasL.co2Emission} 
              onChange={(e) => handleGasTypeChange('naturalGasL', 'co2Emission', e.target.value)} 
            />
            <h4>Process gas</h4>
            <InputField 
              label="Nat gas molecule" 
              unit="[€/MWh PCS]" 
              value={gasTypes.processGas.molecule} 
              onChange={(e) => handleGasTypeChange('processGas', 'molecule', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/MWhPCs]" 
              value={gasTypes.processGas.co2Emission} 
              onChange={(e) => handleGasTypeChange('processGas', 'co2Emission', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 6 && (
          <div>
            <h2>Steam selling price</h2>
            <InputField 
              label="Steam High Pressure" 
              unit="[€/T]" 
              value={steamPrices.highPressure} 
              onChange={(e) => handleSteamPriceChange('highPressure', e.target.value)} 
            />
            <InputField 
              label="Steam LowPressure P1" 
              unit="[€/T]" 
              value={steamPrices.lowPressure1} 
              onChange={(e) => handleSteamPriceChange('lowPressure1', e.target.value)} 
            />
            <InputField 
              label="Steam LowPressure P2" 
              unit="[€/T]" 
              value={steamPrices.lowPressure2} 
              onChange={(e) => handleSteamPriceChange('lowPressure2', e.target.value)} 
            />
            <InputField 
              label="Fatal Steam" 
              unit="[€/MWh]" 
              value={steamPrices.fatal} 
              onChange={(e) => handleSteamPriceChange('fatal', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 7 && (
          <div>
            <h2>Water</h2>            
            <InputField 
              label="Potable water" 
              unit="[€/m3]" 
              value={waterPrices.potable} 
              onChange={(e) => handleWaterPriceChange('potable', e.target.value)} 
            />
            <InputField 
              label="Cooling water" 
              unit="[€/m3]" 
              value={waterPrices.cooling} 
              onChange={(e) => handleWaterPriceChange('cooling', e.target.value)} 
            />
            <InputField 
              label="Demineralized water" 
              unit="[€/m3]" 
              value={waterPrices.demineralized} 
              onChange={(e) => handleWaterPriceChange('demineralized', e.target.value)} 
            />
            <InputField 
              label="Soft water" 
              unit="[€/m3]" 
              value={waterPrices.soft} 
              onChange={(e) => handleWaterPriceChange('soft', e.target.value)} 
            />
            <InputField 
              label="River water" 
              unit="[€/m3]" 
              value={waterPrices.river} 
              onChange={(e) => handleWaterPriceChange('river', e.target.value)} 
            />
          </div>
        )}

        {activeTab === 8 && (
          <div>
            <h2 className="text-xl font-semibold mb-4 text-left">Byproducts : shipping + treatment</h2>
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
                    <th className="p-1 border text-center text-sm">Produit</th>
                    <th className="p-1 border text-center text-sm">Cost (€/T)</th>
                    <th className="p-1 border text-center text-sm">Truck Type [T]</th>
                    <th className="p-1 border text-center text-sm">Distance [km]</th>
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
            <h3>Fuel</h3>
            <h4>FOD</h4>
            <InputField 
              label="FOD" 
              unit="[€/kg]" 
              value={fuelTypes.FOD.liquid} 
              onChange={(e) => handleFuelTypeChange('FOD', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.FOD.co2Emission} 
              onChange={(e) => handleFuelTypeChange('FOD', 'co2Emission', e.target.value)} 
            />

            <h4>FOL</h4>
            <InputField 
              label="FOL" 
              unit="[€/kg]" 
              value={fuelTypes.FOL.liquid} 
              onChange={(e) => handleFuelTypeChange('FOL', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.FOL.co2Emission} 
              onChange={(e) => handleFuelTypeChange('FOL', 'co2Emission', e.target.value)} 
            />

            <h4>FOM</h4>
            <InputField 
              label="FOM" 
              unit="[€/kg]" 
              value={fuelTypes.FOM.liquid} 
              onChange={(e) => handleFuelTypeChange('FOM', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.FOM.co2Emission} 
              onChange={(e) => handleFuelTypeChange('FOM', 'co2Emission', e.target.value)} 
            />

            <h4>FOH</h4>
            <InputField 
              label="FOH" 
              unit="[€/kg]" 
              value={fuelTypes.FOH.liquid} 
              onChange={(e) => handleFuelTypeChange('FOH', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.FOH.co2Emission} 
              onChange={(e) => handleFuelTypeChange('FOH', 'co2Emission', e.target.value)} 
            />

            <h4>MDO</h4>
            <InputField 
              label="MDO" 
              unit="[€/kg]" 
              value={fuelTypes.MDO.liquid} 
              onChange={(e) => handleFuelTypeChange('MDO', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.MDO.co2Emission} 
              onChange={(e) => handleFuelTypeChange('MDO', 'co2Emission', e.target.value)} 
            />

            <h4>HFO</h4>
            <InputField 
              label="HFO" 
              unit="[€/kg]" 
              value={fuelTypes.HFO.liquid} 
              onChange={(e) => handleFuelTypeChange('HFO', 'liquid', e.target.value)} 
            />
            <InputField 
              label="Emission de CO2" 
              unit="[kgCO2/kg]" 
              value={fuelTypes.HFO.co2Emission} 
              onChange={(e) => handleFuelTypeChange('HFO', 'co2Emission', e.target.value)} 
            />
          </div>
        )}

{activeTab === 10 && (
  < div >
    < h3 >Reagents</h3>
    
    < h4 >Slaked Lime (Ca(OH)2)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.CaOH2.cost} 
      onChange={(e) => handleReagentChange('CaOH2', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.CaOH2.Purity} 
      onChange={(e) => handleReagentChange('CaOH2', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.CaOH2.CO2emission} 
      onChange={(e) => handleReagentChange('CaOH2', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.CaOH2.truckType} 
      onChange={(e) => handleReagentChange('CaOH2', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.CaOH2.distance} 
      onChange={(e) => handleReagentChange('CaOH2', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 par TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaOH2.co2PerTKm}
      onChange={(e) => handleReagentChange('CaOH2', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaOH2.co2PerTrip}
      onChange={(e) => handleReagentChange('CaOH2', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Quick Lime (CaO)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]"
      value={reagentsTypes.CaO.cost} 
      onChange={(e) => handleReagentChange('CaO', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.CaO.Purity} 
      onChange={(e) => handleReagentChange('CaO', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.CaO.CO2emission} 
      onChange={(e) => handleReagentChange('CaO', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]"
      value={reagentsTypes.CaO.truckType} 
      onChange={(e) => handleReagentChange('CaO', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.CaO.distance} 
      onChange={(e) => handleReagentChange('CaO', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaO.co2PerTKm} 
      onChange={(e) => handleReagentChange('CaO', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaO.co2PerTrip} 
      onChange={(e) => handleReagentChange('CaO', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Calcium Carbonate (CaCO3)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.CaCO3.cost} 
      onChange={(e) => handleReagentChange('CaCO3', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.CaCO3.purity}  
      onChange={(e) => handleReagentChange('CaCO3', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.CaCO3.CO2emission} 
      onChange={(e) => handleReagentChange('CaCO3', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.CaCO3.truckType} 
      onChange={(e) => handleReagentChange('CaCO3', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.CaCO3.distance} 
      onChange={(e) => handleReagentChange('CaCO3', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaCO3.co2PerTKm} 
      onChange={(e) => handleReagentChange('CaCO3', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CaCO3.co2PerTrip} 
      onChange={(e) => handleReagentChange('CaCO3', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Bicarbonate (HCO3)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.HCO3.cost} 
      onChange={(e) => handleReagentChange('HCO3', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.HCO3.Purity}  
      onChange={(e) => handleReagentChange('HCO3', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.HCO3.CO2emission} 
      onChange={(e) => handleReagentChange('HCO3', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.HCO3.truckType} 
      onChange={(e) => handleReagentChange('HCO3', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.HCO3.distance} 
      onChange={(e) => handleReagentChange('HCO3', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.HCO3.co2PerTKm} 
      onChange={(e) => handleReagentChange('HCO3', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.HCO3.co2PerTrip} 
      onChange={(e) => handleReagentChange('HCO3', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Caustic Soda (NaOH)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.NaOH.cost} 
      onChange={(e) => handleReagentChange('NaOH', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.NaOH.Purity} 
      onChange={(e) => handleReagentChange('NaOH', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.NaOH.CO2emission} 
      onChange={(e) => handleReagentChange('NaOH', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.NaOH.truckType} 
      onChange={(e) => handleReagentChange('NaOH', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.NaOH.distance} 
      onChange={(e) => handleReagentChange('NaOH', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NaOH.co2PerTKm} 
      onChange={(e) => handleReagentChange('NaOH', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]"
      value={reagentsTypes.NaOH.co2PerTrip}  
      onChange={(e) => handleReagentChange('NaOH', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Sodium Bicarbonate (NaHCO3)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.NaOHCO3.cost} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.NaOHCO3.Purity} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.NaOHCO3.CO2emission} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.NaOHCO3.truckType} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.NaOHCO3.distance} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NaOHCO3.co2PerTKm} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NaOHCO3.co2PerTrip} 
      onChange={(e) => handleReagentChange('NaOHCO3', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Ammonia (NH3)</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.NH3.cost} 
      onChange={(e) => handleReagentChange('NH3', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.NH3.Purity} 
      onChange={(e) => handleReagentChange('NH3', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.NH3.CO2emission} 
      onChange={(e) => handleReagentChange('NH3', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.NH3.truckType} 
      onChange={(e) => handleReagentChange('NH3', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.NH3.distance}
      onChange={(e) => handleReagentChange('NH3', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NH3.co2PerTKm} 
      onChange={(e) => handleReagentChange('NH3', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NH3.co2PerTrip} 
      onChange={(e) => handleReagentChange('NH3', 'co2PerTrip', e.target.value)} 
    />

    < h4 >Urea</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.Urea.cost} 
      onChange={(e) => handleReagentChange('Urea', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.Urea.Purity} 
      onChange={(e) => handleReagentChange('Urea', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.Urea.CO2emission} 
      onChange={(e) => handleReagentChange('Urea', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.Urea.truckType} 
      onChange={(e) => handleReagentChange('Urea', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.Urea.distance} 
      onChange={(e) => handleReagentChange('Urea', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.Urea.co2PerTKm} 
      onChange={(e) => handleReagentChange('Urea', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.Urea.co2PerTrip} 
      onChange={(e) => handleReagentChange('Urea', 'co2PerTrip', e.target.value)} 
    />

    < h4 >NaBr/CaBr2</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.NaBr_CaBr2.cost} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.NaBr_CaBr2.Purity} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.NaBr_CaBr2.CO2emission} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.NaBr_CaBr2.truckType} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.NaBr_CaBr2.distance} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NaBr_CaBr2.co2PerTKm} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.NaBr_CaBr2.co2PerTrip} 
      onChange={(e) => handleReagentChange('NaBr_CaBr2', 'co2PerTrip', e.target.value)} 
    />

    < h4 >CAP</h4>
    <InputField 
      label="Cost" 
      unit="[€/kg]" 
      value={reagentsTypes.CAP.cost} 
      onChange={(e) => handleReagentChange('CAP', 'cost', e.target.value)} 
    />
    <InputField 
      label="Purity" 
      unit="[%]" 
      value={reagentsTypes.CAP.Purity} 
      onChange={(e) => handleReagentChange('CAP', 'Purity', e.target.value)} 
    />
    <InputField 
      label="CO2 Emission" 
      unit="[kgCO2/kg]" 
      value={reagentsTypes.CAP.CO2emission} 
      onChange={(e) => handleReagentChange('CAP', 'CO2emission', e.target.value)} 
    />
    <InputField 
      label="Truck Type" 
      unit="[tons]" 
      value={reagentsTypes.CAP.truckType} 
      onChange={(e) => handleReagentChange('CAP', 'truckType', e.target.value)} 
    />
    <InputField 
      label="Distance" 
      unit="[km]" 
      value={reagentsTypes.CAP.distance} 
      onChange={(e) => handleReagentChange('CAP', 'distance', e.target.value)} 
    />
    <InputField 
      label="CO2 per TKm" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CAP.co2PerTKm} 
      onChange={(e) => handleReagentChange('CAP', 'co2PerTKm', e.target.value)} 
    />
    <InputField 
      label="CO2 par livraison" 
      unit="[kgCO2/t.km]" 
      value={reagentsTypes.CAP.co2PerTrip} 
      onChange={(e) => handleReagentChange('CAP', 'co2PerTrip', e.target.value)} 
    />
  </div>
)}

      {/* Form Controls */}
      <div className="flex justify-end mt-6">
        <button 
          type="button" 
          className="bg-yellow-500 hover:bg-yellow-600 text-white py-2 px-6 rounded mr-4"
          onClick={handleReset}
        >
          Réinitialiser
        </button>
        <button 
          type="button" 
          className="bg-blue-500 hover:bg-blue-600 text-white py-2 px-6 rounded mr-4"
          onClick={handleSave}
        >
          Enregistrer
        </button>
        <button 
          type="button" 
          className="bg-gray-300 hover:bg-gray-400 text-gray-800 py-2 px-6 rounded"
          onClick={handleCancel}
        >
          Annuler
        </button>
      </div>
    </div>
    </div>
  );
};

export default OPEX_form;