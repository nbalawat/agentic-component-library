import React, { useState } from 'react';
import { TrendChart } from '../components/data-viz/trend-chart';
import { Heatmap } from '../components/data-viz/heatmap';
import { MetricCard } from '../components/data-viz/metric-card';
import { DistributionChart } from '../components/data-viz/distribution-chart';
import { ScatterPlot } from '../components/data-viz/scatter-plot';
import { SankeyDiagram } from '../components/data-viz/sankey-diagram';
import { RadarChart } from '../components/data-viz/radar-chart';
import { TimelineChart } from '../components/data-viz/timeline-chart';
import { GaugeChart } from '../components/data-viz/gauge-chart';
import { NetworkGraph } from '../components/data-viz/network-graph';
import { RealTimeChart } from '../components/data-viz/real-time-chart';
import { CorrelationMatrix } from '../components/data-viz/correlation-matrix';
import { FunnelChart } from '../components/data-viz/funnel-chart';
import { DataTable } from '../components/data-viz/data-table';

export function DataVizDemo() {
  // Sample data for demonstrations
  const trendData = [
    { timestamp: '2024-01-01', value: 85, confidence: 0.9 },
    { timestamp: '2024-01-02', value: 88, confidence: 0.92 },
    { timestamp: '2024-01-03', value: 92, confidence: 0.95 },
    { timestamp: '2024-01-04', value: 87, confidence: 0.88 },
    { timestamp: '2024-01-05', value: 94, confidence: 0.96 },
    { timestamp: '2024-01-06', value: 96, confidence: 0.98 },
  ];

  const heatmapData = [
    { x: 0, y: 0, value: 85 }, { x: 1, y: 0, value: 92 }, { x: 2, y: 0, value: 78 }, { x: 3, y: 0, value: 88 }, { x: 4, y: 0, value: 95 },
    { x: 0, y: 1, value: 90 }, { x: 1, y: 1, value: 87 }, { x: 2, y: 1, value: 83 }, { x: 3, y: 1, value: 91 }, { x: 4, y: 1, value: 89 },
    { x: 0, y: 2, value: 77 }, { x: 1, y: 2, value: 94 }, { x: 2, y: 2, value: 86 }, { x: 3, y: 2, value: 84 }, { x: 4, y: 2, value: 92 },
    { x: 0, y: 3, value: 88 }, { x: 1, y: 3, value: 79 }, { x: 2, y: 3, value: 91 }, { x: 3, y: 3, value: 87 }, { x: 4, y: 3, value: 85 },
    { x: 0, y: 4, value: 93 }, { x: 1, y: 4, value: 85 }, { x: 2, y: 4, value: 88 }, { x: 3, y: 4, value: 93 }, { x: 4, y: 4, value: 90 },
  ];

  const distributionData = [
    { label: 'High Accuracy', value: 45, color: '#22c55e' },
    { label: 'Medium Accuracy', value: 30, color: '#f59e0b' },
    { label: 'Low Accuracy', value: 15, color: '#ef4444' },
    { label: 'Failed', value: 10, color: '#6b7280' },
  ];

  const scatterData = [
    { x: 85, y: 92, category: 'Model A', color: '#3b82f6' },
    { x: 78, y: 88, category: 'Model A', color: '#3b82f6' },
    { x: 92, y: 95, category: 'Model B', color: '#ef4444' },
    { x: 88, y: 90, category: 'Model B', color: '#ef4444' },
    { x: 95, y: 97, category: 'Model C', color: '#22c55e' },
    { x: 87, y: 89, category: 'Model C', color: '#22c55e' },
  ];

  const sankeyData = {
    nodes: [
      { id: 'input', label: 'Raw Data' },
      { id: 'process', label: 'AI Processing' },
      { id: 'validate', label: 'Validation' },
      { id: 'output', label: 'Results' },
    ],
    links: [
      { source: 'input', target: 'process', value: 1000 },
      { source: 'process', target: 'validate', value: 800 },
      { source: 'validate', target: 'output', value: 750 },
    ],
  };

  const radarData = [
    { axis: 'Accuracy', value: 85 },
    { axis: 'Speed', value: 92 },
    { axis: 'Reliability', value: 78 },
    { axis: 'Efficiency', value: 88 },
    { axis: 'Cost', value: 75 },
  ];

  const timelineData = [
    { id: '1', timestamp: '2024-01-01T10:00:00Z', title: 'Agent Started', status: 'completed' as const },
    { id: '2', timestamp: '2024-01-01T10:05:00Z', title: 'Data Processing', status: 'completed' as const },
    { id: '3', timestamp: '2024-01-01T10:15:00Z', title: 'Analysis Phase', status: 'in-progress' as const },
    { id: '4', timestamp: '2024-01-01T10:30:00Z', title: 'Validation', status: 'planned' as const },
  ];

  const networkData = {
    nodes: [
      { id: 'agent1', label: 'Agent 1', category: 'agent' },
      { id: 'agent2', label: 'Agent 2', category: 'agent' },
      { id: 'data1', label: 'Dataset A', category: 'data' },
      { id: 'model1', label: 'ML Model', category: 'model' },
    ],
    edges: [
      { source: 'agent1', target: 'data1', weight: 0.8 },
      { source: 'agent2', target: 'data1', weight: 0.6 },
      { source: 'data1', target: 'model1', weight: 0.9 },
    ],
  };

  const correlationData = {
    variables: ['Accuracy', 'Speed', 'Memory', 'CPU'],
    matrix: [
      [1.0, 0.8, 0.6, 0.3],
      [0.8, 1.0, 0.7, 0.4],
      [0.6, 0.7, 1.0, 0.5],
      [0.3, 0.4, 0.5, 1.0],
    ],
  };

  const funnelData = [
    { id: '1', label: 'Total Requests', value: 1000, color: '#3b82f6' },
    { id: '2', label: 'Processed', value: 850, color: '#22c55e' },
    { id: '3', label: 'Validated', value: 720, color: '#f59e0b' },
    { id: '4', label: 'Approved', value: 650, color: '#ef4444' },
  ];

  const tableData = [
    { id: '1', name: 'Model Alpha', accuracy: 94.5, latency: 45, status: 'active' },
    { id: '2', name: 'Model Beta', accuracy: 91.2, latency: 62, status: 'active' },
    { id: '3', name: 'Model Gamma', accuracy: 88.7, latency: 38, status: 'inactive' },
    { id: '4', name: 'Model Delta', accuracy: 96.1, latency: 71, status: 'active' },
  ];

  const tableColumns = [
    { header: 'Model Name', key: 'name', sortable: true },
    { header: 'Accuracy (%)', key: 'accuracy', sortable: true },
    { header: 'Latency (ms)', key: 'latency', sortable: true },
    { header: 'Status', key: 'status', sortable: false },
  ];

  return (
    <div className="p-6 space-y-8 max-w-7xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Data Visualization Components</h1>
        <p className="text-gray-600">15 powerful visualization components for AI agent applications</p>
      </div>

      {/* Charts & Trends */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Charts & Trends</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Trend Chart - Agent Performance</h3>
            <TrendChart 
              data={trendData} 
              title="Model Accuracy Over Time"
              color="#3b82f6"
              showConfidence={true}
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Real-Time Chart - Live Metrics</h3>
            <RealTimeChart 
              data={[]}
              title="Live Agent Performance"
              color="#22c55e"
              maxPoints={20}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Scatter Plot - Model Comparison</h3>
            <ScatterPlot 
              data={scatterData}
              xLabel="Training Accuracy"
              yLabel="Validation Accuracy"
              title="Model Performance Comparison"
              showTrendline
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Distribution Chart - Result Categories</h3>
            <DistributionChart 
              data={distributionData}
              type="donut"
              title="Agent Decision Distribution"
            />
          </div>
        </div>
      </section>

      {/* Advanced Visualizations */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Advanced Visualizations</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Heatmap - Performance Matrix</h3>
            <Heatmap 
              data={heatmapData}
              title="Agent Performance Heatmap"
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Radar Chart - Multi-Metric Analysis</h3>
            <RadarChart 
              data={radarData}
              title="Agent Capabilities"
              color="#8b5cf6"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Network Graph - Agent Relationships</h3>
            <NetworkGraph 
              nodes={networkData.nodes}
              edges={networkData.edges}
              title="Agent Network Topology"
              width={400}
              height={300}
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Correlation Matrix - Feature Analysis</h3>
            <CorrelationMatrix 
              data={correlationData}
              title="Feature Correlation Analysis"
            />
          </div>
        </div>
      </section>

      {/* Process & Flow */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Process & Flow Visualization</h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Sankey Diagram - Data Flow</h3>
            <SankeyDiagram 
              nodes={sankeyData.nodes}
              links={sankeyData.links}
              title="Agent Processing Pipeline"
              width={400}
              height={250}
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Funnel Chart - Conversion Flow</h3>
            <FunnelChart 
              stages={funnelData}
              title="Request Processing Funnel"
            />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium mb-4">Timeline Chart - Process Events</h3>
          <TimelineChart 
            events={timelineData}
            title="Agent Execution Timeline"
            height={200}
          />
        </div>
      </section>

      {/* Metrics & KPIs */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Metrics & KPIs</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard 
            title="Accuracy"
            value={94.5}
            trend="up"
            color="blue"
          />
          <MetricCard 
            title="Response Time"
            value={245}
            trend="down"
            color="green"
          />
          <MetricCard 
            title="Error Rate"
            value={0.8}
            trend="up"
            color="red"
          />
          <MetricCard 
            title="Throughput"
            value={1247}
            trend="up"
            color="purple"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">CPU Usage</h3>
            <GaugeChart 
              value={68}
              min={0}
              max={100}
              color="#f59e0b"
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Memory Usage</h3>
            <GaugeChart 
              value={45}
              min={0}
              max={100}
              color="#22c55e"
            />
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm border">
            <h3 className="text-lg font-medium mb-4">Success Rate</h3>
            <GaugeChart 
              value={96.2}
              min={0}
              max={100}
              color="#3b82f6"
            />
          </div>
        </div>
      </section>

      {/* Data Tables */}
      <section className="space-y-6">
        <h2 className="text-2xl font-semibold text-gray-800 border-b pb-2">Data Management</h2>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium mb-4">Model Performance Data</h3>
          <DataTable 
            data={tableData}
            columns={tableColumns}
            searchable
            pageSize={10}
          />
        </div>
      </section>

      {/* Usage Examples */}
      <section className="bg-gray-50 p-6 rounded-lg">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Component Usage Examples</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Real-time Monitoring</h3>
            <p className="text-gray-600 mb-2">Use RealTimeChart and GaugeChart for live system metrics:</p>
            <pre className="bg-white p-3 rounded border text-xs overflow-x-auto">
{`<RealTimeChart 
  dataKey="performance"
  title="Live Metrics"
  maxPoints={50}
/>`}
            </pre>
          </div>
          <div>
            <h3 className="font-medium text-gray-900 mb-2">Performance Analysis</h3>
            <p className="text-gray-600 mb-2">Combine TrendChart with CorrelationMatrix for deep insights:</p>
            <pre className="bg-white p-3 rounded border text-xs overflow-x-auto">
{`<TrendChart 
  data={trends}
  showConfidenceBands
  title="Model Performance"
/>`}
            </pre>
          </div>
        </div>
      </section>
    </div>
  );
}