import React, { useState, useCallback, useEffect } from 'react';
import COLORS from './C_Components/couleur';
import {ReactFlow, Controls, Background, useNodesState, useEdgesState, addEdge, getIncomers, getOutgoers, getConnectedEdges} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import DropdownMenu from './C_Components/MenuDeroulant';
import { takeScreenshot } from './H_SaveAndLoad/screenshotUtils';
import Toggle10choice from './F_Gestion_Langues/togglechoice';

import {
  STACK_Parameter_Tab, IDFAN_Parameter_Tab, QUENCH_Parameter_Tab, WHB_Parameter_Tab, 
  DENOX_Parameter_Tab, BHF_Parameter_Tab, COOLINGTOWER_Parameter_Tab, ELECTROFILTER_Parameter_Tab,
  CYCLONE_Parameter_Tab, REACTOR_Parameter_Tab, RK_Parameter_Tab, SCRUBBER_Parameter_Tab,
  CO2_Parameter_Tab, GF_Parameter_Tab, FB_Parameter_Tab,RKMainPage, FBMainPage, WHBMainPage,
  CO2MainPage, QUENCHMainPage, CYCLONEMainPage, BHFMainPage, ELECTROFILTERMainPage,
  REACTORMainPage, DENOXMainPage, STACKMainPage, SCRUBBERMainPage, IDFANMainPage, COOLINGTOWERMainPage
} from './C_Components/RetroAndBilanComponents';

import Sidebar from './C_Components/SidebarV1';
import OPEX_form from './OPEX';
import LinearGraph from './G_Graphiques/Combustion_diagramme/LinearGraph';
import DataFlowDisplay from './C_Components/DataFlowDisplay';
import DashboardWindow from './G_Graphiques/Dashboard/Dashboard';

// Définition du composant Custom Node avec plusieurs entrées/sorties
import CustomMultiHandleNode from './Custommultihandlenode';

const initialNodes = [];
const initialEdges = [];

// Configuration des entrées/sorties par type de nœud
const nodeIOConfig = {
  // Nœuds avec entrée unique et sortie unique (cas simple)
  DEFAULT: { inputs: 1, outputs: 1 },
  
  // Nœuds d'entrée (sources) avec sorties multiples
  RK: { inputs: 0, outputs: 1 },
  GF: { inputs: 0, outputs: 1 },
  FB: { inputs: 0, outputs: 1 },
  
  // Nœud de sortie (sink) avec entrées multiples
  STACK: { inputs: 1, outputs: 0 },
  
  // Nœuds intermédiaires avec entrées/sorties multiples selon leur rôle
  WHB: { inputs: 1, outputs: 1 },
  CO2: { inputs: 1, outputs: 1 },
  QUENCH: { inputs: 1, outputs: 1 },
  CYCLONE: { inputs: 1, outputs: 1 },
  SCRUBBER: { inputs: 2, outputs: 2 },
  BHF: { inputs: 2, outputs: 2 },
  ELECTROFILTER: { inputs: 2, outputs: 2 },
  DENOX: { inputs: 2, outputs: 2 },
  REACTOR: { inputs: 3, outputs: 1 }, // Exemple avec 3 entrées
  IDFAN: { inputs: 1, outputs: 1 },
  COOLINGTOWER: { inputs: 2, outputs: 2 }
};

function Flow({ 
  currentUser,
  adminEmail,
  authorizedEmails,
  onUpdateEmails,
  onShowEmailManagement,
  onLogout 
}) {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [headNode, setHeadNode] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [mode, setMode] = useState(() => localStorage.getItem('mode') || 'Bilan');
  const [showDataFlowDisplay, setShowDataFlowDisplay] = useState(false);
  const [showGraph, setShowGraph] = useState(false);
  const [showOPEX, setShowOPEX] = useState(false);
  const [showDashboard, setShowDashboard] = useState(false);

  // Language management state
  const [currentLanguage, setCurrentLanguage] = useState(() => 
    localStorage.getItem('selectedLanguage') || 'fr'
  );
  
  const activeNodes = nodes.filter(node => node.data?.isActive);

  // Fonction pour mettre à jour la langue
  const handleLanguageChange = useCallback((newLanguage) => {
    setCurrentLanguage(newLanguage);
    localStorage.setItem('selectedLanguage', newLanguage);
  }, []);

  const toggleOPEX = useCallback(() => {
    setShowOPEX(prevShowOPEX => !prevShowOPEX);
  }, []);

  // Save mode to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('mode', mode);
  }, [mode]);

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);

  const toggleMode = useCallback(() => {
    setMode((prevMode) => (prevMode === 'Retro bilan' ? 'Bilan' : 'Retro bilan'));
  }, []);

  const onConnect = useCallback((params) => {
    // Vérifier si la connexion est valide (aucune logique spécifique ici, on pourrait ajouter)
    setEdges((els) => addEdge({
      ...params,
      label: `${params.sourceHandle}-${params.targetHandle}`, // Label montrant quelle sortie vers quelle entrée
      type: 'step'
    }, els))
  }, []);

  const onNodesDelete = useCallback(
    (deleted) => {
      setEdges((currentEdges) =>
        deleted.reduce((acc, node) => {
          const incomers = getIncomers(node, nodes, currentEdges);
          const outgoers = getOutgoers(node, nodes, currentEdges);
          const connectedEdges = getConnectedEdges([node], currentEdges);

          // On ne recrée pas automatiquement des connexions entre les nœuds entrants et sortants
          // car avec des entrées/sorties multiples, ce n'est pas toujours logique
          const remainingEdges = acc.filter((edge) => !connectedEdges.includes(edge));
          
          return remainingEdges;
        }, currentEdges)
      );
    },
    [nodes]
  );

  const onAddNode = useCallback(
    (label) => {
      // Récupérer la configuration des entrées/sorties pour ce type de nœud
      const config = nodeIOConfig[label] || nodeIOConfig.DEFAULT;
      
      // Créer un nouveau nœud avec la configuration appropriée
      const newNode = {
        id: `${nodes.length + 1}`,
        data: { 
          label, 
          inputs: config.inputs, 
          outputs: config.outputs 
        },
        position: { x: headNode ? headNode.position.x + 200 : 0, y: 100 },
        // Utiliser le composant personnalisé qui supporte plusieurs handles
        type: 'multiHandleNode',
      };
      
      setNodes((prevNodes) => [...prevNodes, newNode]);

      // Connecter automatiquement le nouveau nœud uniquement si c'est logique
      // (par exemple, pour garder une chaîne simple dans certains cas)
      if (headNode && config.inputs > 0) {
        setEdges((prevEdges) => [
          ...prevEdges,
          {
            id: `${headNode.id}-${newNode.id}`,
            source: headNode.id,
            sourceHandle: 'output-0', // Première sortie du nœud précédent
            target: newNode.id,
            targetHandle: 'input-0', // Première entrée du nouveau nœud
            label: 'main-flow',
            type: 'step',
          },
        ]);
      }

      setHeadNode(newNode);
    },
    [nodes, headNode, setNodes, setEdges]
  );

  const onSendData = useCallback(
    (data) => {
      if (selectedNode) {
        // Trouver tous les nœuds connectés aux sorties du nœud sélectionné
        const targetNodes = nodes.filter((node) =>
          edges.some((edge) => 
            edge.source === selectedNode.id && 
            edge.target === node.id
          )
        );
        
        // Trouver tous les nœuds connectés aux entrées du nœud sélectionné
        const sourceNodes = nodes.filter((node) =>
          edges.some((edge) => 
            edge.target === selectedNode.id && 
            edge.source === node.id
          )
        );
  
        // Mise à jour des nœuds cibles avec les résultats
        if (targetNodes.length > 0) {
          setNodes((prevNodes) =>
            prevNodes.map((node) =>
              targetNodes.includes(node)
                ? { ...node, data: { ...node.data, result: data.result } }
                : node
            )
          );
        }
  
        // Mise à jour du nœud sélectionné avec diverses valeurs
        const elecValue = data.result?.activeNodes_Elec?.[0]?.data?.consommationElec;
        const eauValue = data.result?.activeNodes_Eau?.[0]?.data?.consommationEau;
        const reactifsValue = data.result?.activeNodes_Reactifs?.[0]?.data?.consommationReactifs;
        const energieValue = data.result?.activeNodes_Energie?.[0]?.data?.consommationEnergie;
        const CO2Value = data.result?.activeNodes_CO2?.[0]?.data?.emissionsCO2;
        const coutValue = data.result?.activeNodes_cout?.[0]?.data?.cout;

        if (elecValue !== undefined || eauValue !== undefined) {
          setNodes((prevNodes) =>
            prevNodes.map((node) =>
              node.id === selectedNode.id
                ? {
                    ...node,
                    data: {
                      ...node.data,
                      ...(elecValue !== undefined && { consommationElec: elecValue }),
                      ...(eauValue !== undefined && { consommationEau: eauValue }),
                      ...(reactifsValue !== undefined && { consommationReactifs: reactifsValue }),
                      ...(energieValue !== undefined && { consommationEnergie: energieValue }),
                      ...(CO2Value !== undefined && { emissionsCO2: CO2Value }),
                      ...(coutValue !== undefined && { cout: coutValue }),
                      isActive: true,
                    },
                  }
                : node
            )
          );
        }
      }
    },
    [selectedNode, nodes, edges, mode, setNodes]
  );

  const renderParameterTab = () => {
    if (!selectedNode) return null;

    const componentMap = {
      ...(mode === 'Bilan' ? { RK: RKMainPage } : { RK: RK_Parameter_Tab }),
      ...(mode === 'Bilan' ? { FB: FBMainPage } : { FB: FB_Parameter_Tab }),
      ...(mode === 'Bilan' ? { GF: GF_Parameter_Tab} : { GF: GF_Parameter_Tab }),
      ...(mode === 'Bilan' ? { WHB: WHBMainPage } : { WHB: WHB_Parameter_Tab }),
      ...(mode === 'Bilan' ? { CO2: CO2MainPage } : { CO2: CO2_Parameter_Tab }),
      ...(mode === 'Bilan' ? { QUENCH: QUENCHMainPage } : { QUENCH: QUENCH_Parameter_Tab }),
      ...(mode === 'Bilan' ? { CYCLONE: CYCLONEMainPage } : { CYCLONE: CYCLONE_Parameter_Tab }),
      ...(mode === 'Bilan' ? { SCRUBBER: SCRUBBERMainPage } : { SCRUBBER: SCRUBBER_Parameter_Tab }),
      ...(mode === 'Bilan' ? { BHF: BHFMainPage } : { BHF: BHF_Parameter_Tab }),
      ...(mode === 'Bilan' ? { ELECTROFILTER: ELECTROFILTERMainPage } : { ELECTROFILTER: ELECTROFILTER_Parameter_Tab }),
      ...(mode === 'Bilan' ? { DENOX: DENOXMainPage } : { DENOX: DENOX_Parameter_Tab }),
      ...(mode === 'Bilan' ? { REACTOR: REACTORMainPage } : { REACTOR: REACTOR_Parameter_Tab }),
      ...(mode === 'Bilan' ? { STACK: STACKMainPage } : { STACK: STACK_Parameter_Tab }),
      ...(mode === 'Bilan' ? { IDFAN: IDFANMainPage } : { IDFAN: IDFAN_Parameter_Tab }),
      ...(mode === 'Bilan' ? { COOLINGTOWER: COOLINGTOWERMainPage } : { COOLINGTOWER: COOLINGTOWER_Parameter_Tab }),
    };

    const Component = componentMap[selectedNode.data.label];
    if (!Component) return null;

    // Passer les informations d'entrées/sorties multiples au composant
    return (
      <Component
        title={selectedNode.data.label}
        nodeData={selectedNode.data}
        onSendData={onSendData}
        onGoBack={() => setSelectedNode(null)}
        onClose={() => setSelectedNode(null)}
        currentLanguage={currentLanguage}
        // Ajouter des informations sur les connexions
        connections={{
          inputs: nodes.filter(n => edges.some(e => e.target === selectedNode.id && e.source === n.id)),
          outputs: nodes.filter(n => edges.some(e => e.source === selectedNode.id && e.target === n.id))
        }}
      />
    );
  };

  // Function to save the project
  const handleSaveProject = () => {
    const projectData = {
      nodes,
      edges,
      selectedNode,
      mode,
      currentLanguage
    };

    const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
   
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'project-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Function to load the project
  const handleLoadProject = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
   
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = (event) => {
          try {
            const projectData = JSON.parse(event.target.result);
            setNodes(projectData.nodes || []);
            setEdges(projectData.edges || []);
            setSelectedNode(projectData.selectedNode);
            setMode(projectData.mode || 'Bilan');
            
            // Load language from project if available
            if (projectData.currentLanguage) {
              setCurrentLanguage(projectData.currentLanguage);
              localStorage.setItem('selectedLanguage', projectData.currentLanguage);
            }
          } catch (error) {
            console.error('Error loading project:', error);
            alert('Error loading project file. Please ensure it is a valid project configuration.');
          }
        };
        reader.readAsText(file);
      }
    };
   
    input.click();
  };

  const handleScreenshot = useCallback(async () => {
    try {
      await takeScreenshot();
    } catch (error) {
      console.error('Screenshot failed:', error);
    }
  }, []);

  // Enregistrer le composant personnalisé comme type de nœud
  const nodeTypes = {
    multiHandleNode: CustomMultiHandleNode
  };

  return (
    <div className="Zone-fond-blanc">
      <Sidebar onAddNode={onAddNode} currentLanguage={currentLanguage} />
      
      <DropdownMenu 
        currentUser={currentUser}
        adminEmail={adminEmail}
        mode={mode}
        showDataFlowDisplay={showDataFlowDisplay}
        showGraph={showGraph}
        showOPEX={showOPEX}
        onToggleMode={toggleMode}
        onToggleDataFlow={() => setShowDataFlowDisplay(!showDataFlowDisplay)}
        onToggleGraph={() => setShowGraph(!showGraph)}
        onShowDashboard={() => setShowDashboard(true)}
        onShowEmailManagement={onShowEmailManagement}
        onToggleOPEX={toggleOPEX}
        onSaveProject={handleSaveProject}
        onLoadProject={handleLoadProject}
        onLogout={onLogout}
        onScreenshot={handleScreenshot}
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
      />

      <div className="relative-flex-container">
        <div className="btn-position">
          <Toggle10choice 
            currentLanguage={currentLanguage}
            onLanguageChange={handleLanguageChange}
          />
        </div>

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodeClick={onNodeClick}
          onNodesChange={onNodesChange}
          onNodesDelete={onNodesDelete}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          nodeTypes={nodeTypes}
          fitView
          attributionPosition="top-right"
          style={{ backgroundColor: '#F7F9FB' }}
        >
          <Background />
          <Controls />
        </ReactFlow>
      </div>

      {showDataFlowDisplay && (
        <DataFlowDisplay 
          nodes={nodes} 
          currentLanguage={currentLanguage} 
        />
      )}
      
      {showGraph && (
        <LinearGraph 
          currentLanguage={currentLanguage} 
        />
      )}
      
      {renderParameterTab()}
      
      {showDashboard && (
        <DashboardWindow 
          onClose={() => setShowDashboard(false)}
          nodes={nodes}
          currentLanguage={currentLanguage}
        />
      )}   

      {showOPEX && (
        <OPEX_form 
          onClose={() => setShowOPEX(false)} 
          currentLanguage={currentLanguage}
        />
      )}
    </div>
  );
}

export default Flow;