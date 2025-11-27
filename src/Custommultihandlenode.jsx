import React, { memo } from 'react';
import { Handle, Position, useStore } from '@xyflow/react';
import COLORS from './C_Components/couleur';

// Positions des handles pour entrées/sorties multiples
const getHandlePositions = (count, side) => {
  if (count === 0) return [];
  if (count === 1) return [0.5]; // Centré si un seul handle
  
  // Répartir les handles uniformément
  return Array.from({ length: count }, (_, i) => {
    // Calculer les positions entre 0.2 et 0.8 pour éviter les coins
    return 0.2 + (0.6 * i / (count - 1));
  });
};

const CustomMultiHandleNode = ({ id, data, selected }) => {
  // Déterminer le nombre d'entrées et sorties
  const inputs = data.inputs || 1;
  const outputs = data.outputs || 1;
  
  // Calculer les positions des handles
  const inputPositions = getHandlePositions(inputs, 'left');
  const outputPositions = getHandlePositions(outputs, 'right');

  // Extraire les métadonnées pour affichage
  const { 
    consommationElec, 
    consommationEau,
    consommationReactifs, 
    emissionsCO2,
    consommationEnergie,
    cout,
    isActive
  } = data;

  // Style du nœud
  const nodeStyle = {
    background: selected ? COLORS.selectedNodeBg : (isActive ? COLORS.activeNodeBg : COLORS.defaultNodeBg),
    border: selected ? '2px solid #1a192b' : '1px solid #ddd',
    borderRadius: '6px',
    padding: '10px',
    minWidth: '150px',
    minHeight: '80px',
    fontSize: '14px',
    position: 'relative',
  };

  // Style pour les indications de consommation
  const metadataStyle = {
    fontSize: '10px',
    color: '#666',
    marginTop: '5px',
    display: 'flex',
    flexDirection: 'column',
    gap: '2px',
  };

  // Fonction pour formater les valeurs avec unités
  const formatValue = (value, unit) => {
    if (value === undefined || value === null) return '';
    return `${Math.round(value * 100) / 100} ${unit}`;
  };

  return (
    <div style={nodeStyle}>
      {/* Entrées */}
      {inputPositions.map((pos, index) => (
        <Handle
          key={`input-${index}`}
          type="target"
          position={Position.Left}
          id={`input-${index}`}
          style={{ top: `${pos * 100}%`, background: '#555' }}
        />
      ))}

      {/* Sorties */}
      {outputPositions.map((pos, index) => (
        <Handle
          key={`output-${index}`}
          type="source"
          position={Position.Right}
          id={`output-${index}`}
          style={{ top: `${pos * 100}%`, background: '#555' }}
        />
      ))}

      {/* Contenu du nœud */}
      <div>
        <div style={{ fontWeight: 'bold', marginBottom: '5px' }}>{data.label}</div>
        
        {/* Affichage des métadonnées si le nœud est actif */}
        {isActive && (
          <div style={metadataStyle}>
            {consommationElec !== undefined && (
              <div>Élec: {formatValue(consommationElec, 'kWh')}</div>
            )}
            {consommationEau !== undefined && (
              <div>Eau: {formatValue(consommationEau, 'm³')}</div>
            )}
            {consommationReactifs !== undefined && (
              <div>Réactifs: {formatValue(consommationReactifs, 'kg')}</div>
            )}
            {emissionsCO2 !== undefined && (
              <div>CO2: {formatValue(emissionsCO2, 'kg')}</div>
            )}
            {consommationEnergie !== undefined && (
              <div>Énergie: {formatValue(consommationEnergie, 'kJ')}</div>
            )}
            {cout !== undefined && (
              <div>Coût: {formatValue(cout, '€')}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(CustomMultiHandleNode);