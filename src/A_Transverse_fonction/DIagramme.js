import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

export function openGraphWindow() {
  const graphWindow = window.open('', '_blank', 'width=600,height=400');
  if (!graphWindow) return;

  const a = 2; // Coefficient a (modifiable selon le besoin)
  const b = 1; // Coefficient b (modifiable selon le besoin)
  const data = Array.from({ length: 21 }, (_, i) => ({
    x: i - 10,
    y: a * (i - 10) + b,
  }));

  graphWindow.document.write('<div id="graph-root"></div>');
  graphWindow.document.title = "Graphique de y = ax + b";

  ReactDOM.render(
    <LineChart width={500} height={300} data={data}>
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis dataKey="x" />
      <YAxis />
      <Tooltip />
      <Legend />
      <Line type="monotone" dataKey="y" stroke="#8884d8" />
    </LineChart>,
    graphWindow.document.getElementById('graph-root')
  );
}
