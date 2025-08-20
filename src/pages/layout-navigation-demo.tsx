import React, { useState } from 'react';
import { AppShell } from '../components/layout-navigation/AppShell';
import { NavigationMenu } from '../components/layout-navigation/NavigationMenu';
import { SplitPanel } from '../components/layout-navigation/SplitPanel';
import { TabContainer } from '../components/layout-navigation/TabContainer';
import { DockPanel } from '../components/layout-navigation/DockPanel';
import { GridLayout, createDashboardLayout, createAgentWorkspaceLayout } from '../components/layout-navigation/GridLayout';
import { FlexContainer, FlexItem, HeaderLayout, SidebarLayout, CardLayout } from '../components/layout-navigation/FlexContainer';
import { ResponsiveLayout, useResponsive, ResponsiveGrid, ResponsiveStack } from '../components/layout-navigation/ResponsiveLayout';
import { WindowManager, createWindow } from '../components/layout-navigation/WindowManager';
import { DrawerLayout, DrawerHeader, DrawerBody, DrawerFooter } from '../components/layout-navigation/DrawerLayout';
import { MasonryLayout, MasonryCard, CSSMasonryLayout } from '../components/layout-navigation/MasonryLayout';

export const LayoutNavigationDemo: React.FC = () => {
  const [activeDemo, setActiveDemo] = useState<string>('app-shell');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const responsive = useResponsive();

  // Sample navigation items
  const navigationItems = [
    { id: '1', label: 'Dashboard', icon: '🏠', active: true },
    { id: '2', label: 'Agents', icon: '🤖', badge: 3 },
    { id: '3', label: 'Analytics', icon: '📊' },
    {
      id: '4',
      label: 'Settings',
      icon: '⚙️',
      children: [
        { id: '4-1', label: 'General', icon: '🔧' },
        { id: '4-2', label: 'Security', icon: '🔒' },
        { id: '4-3', label: 'Billing', icon: '💳' }
      ]
    },
    { id: '5', label: 'Help', icon: '❓' }
  ];

  // Sample tab data
  const tabs = [
    { id: 'tab1', label: 'Agent Chat', content: <div className="p-4">Chat interface content here</div> },
    { id: 'tab2', label: 'Logs', badge: 12, content: <div className="p-4">System logs content here</div> },
    { id: 'tab3', label: 'Settings', closable: true, content: <div className="p-4">Settings configuration here</div> }
  ];

  // Sample dock items
  const dockItems = [
    { id: 'files', title: 'Files', icon: '📁', content: <div className="p-4">File explorer content</div> },
    { id: 'search', title: 'Search', icon: '🔍', content: <div className="p-4">Search results</div> },
    { id: 'terminal', title: 'Terminal', icon: '💻', content: <div className="p-4">Terminal output</div>, closable: true }
  ];

  // Sample masonry items
  const masonryItems = [
    { id: '1', content: <MasonryCard title="Agent Performance" description="Real-time metrics" height={200} />, height: 200 },
    { id: '2', content: <MasonryCard title="Task Queue" description="Pending operations" height={150} />, height: 150 },
    { id: '3', content: <MasonryCard title="Error Logs" description="System issues" height={250} />, height: 250 },
    { id: '4', content: <MasonryCard title="User Feedback" description="Recent reviews" height={180} />, height: 180 },
    { id: '5', content: <MasonryCard title="System Health" description="Infrastructure status" height={220} />, height: 220 },
    { id: '6', content: <MasonryCard title="AI Models" description="Available models" height={160} />, height: 160 }
  ];

  // Sample window data
  const [windows, setWindows] = useState([
    createWindow({
      title: 'Agent Console',
      content: <div className="p-4">Agent management console</div>,
      x: 100,
      y: 100,
      width: 400,
      height: 300
    }),
    createWindow({
      title: 'Task Monitor',
      content: <div className="p-4">Real-time task monitoring</div>,
      x: 200,
      y: 150,
      width: 500,
      height: 350
    })
  ]);

  const renderDemo = () => {
    switch (activeDemo) {
      case 'app-shell':
        return (
          <div className="h-96">
            <AppShell
              header={
                <HeaderLayout
                  logo={<div className="text-xl font-bold">🤖 AI App</div>}
                  navigation={<nav className="flex space-x-4">
                    <a href="#" className="text-blue-600">Dashboard</a>
                    <a href="#" className="text-gray-600">Agents</a>
                  </nav>}
                  actions={<button className="bg-blue-500 text-white px-4 py-2 rounded">Deploy</button>}
                />
              }
              sidebar={
                <NavigationMenu 
                  items={navigationItems} 
                  className="p-4"
                />
              }
              footer={<div className="p-4 text-center text-sm text-gray-500">AI Agent Platform v1.0</div>}
            >
              <div className="bg-white rounded-lg border p-6">
                <h2 className="text-2xl font-bold mb-4">Welcome to your AI workspace</h2>
                <p className="text-gray-600">This is the main content area with a complete app shell layout.</p>
              </div>
            </AppShell>
          </div>
        );

      case 'navigation':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Vertical Navigation</h3>
              <NavigationMenu items={navigationItems} />
            </div>
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Horizontal Navigation</h3>
              <NavigationMenu items={navigationItems.slice(0, 4)} orientation="horizontal" />
            </div>
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Collapsed Navigation</h3>
              <NavigationMenu items={navigationItems} collapsed />
            </div>
          </div>
        );

      case 'split-panel':
        return (
          <div className="h-96">
            <SplitPanel
              leftPanel={
                <div className="p-4">
                  <h3 className="font-semibold mb-4">Agent Configuration</h3>
                  <div className="space-y-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Model</label>
                      <select className="mt-1 block w-full border-gray-300 rounded-md">
                        <option>GPT-4</option>
                        <option>Claude-3</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Temperature</label>
                      <input type="range" min="0" max="1" step="0.1" className="w-full" />
                    </div>
                  </div>
                </div>
              }
              rightPanel={
                <div className="p-4">
                  <h3 className="font-semibold mb-4">Live Preview</h3>
                  <div className="bg-gray-50 rounded-lg p-4 min-h-48">
                    <p className="text-gray-600">Agent output would appear here...</p>
                  </div>
                </div>
              }
            />
          </div>
        );

      case 'tabs':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border">
              <h3 className="text-lg font-semibold p-4 border-b">Default Tabs</h3>
              <div className="p-4">
                <TabContainer tabs={tabs} />
              </div>
            </div>
            <div className="bg-white rounded-lg border">
              <h3 className="text-lg font-semibold p-4 border-b">Pills Variant</h3>
              <div className="p-4">
                <TabContainer tabs={tabs} variant="pills" />
              </div>
            </div>
            <div className="bg-white rounded-lg border">
              <h3 className="text-lg font-semibold p-4 border-b">Underline Variant</h3>
              <div className="p-4">
                <TabContainer tabs={tabs} variant="underline" />
              </div>
            </div>
          </div>
        );

      case 'dock-panel':
        return (
          <div className="h-96 border rounded-lg">
            <DockPanel 
              items={dockItems} 
              position="left"
              className="h-full"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Main Workspace</h3>
                <p className="text-gray-600 mb-4">Select items from the dock panel on the left to view their content.</p>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-500">This main area remains accessible while the dock panels provide additional tools and information.</p>
                </div>
              </div>
            </DockPanel>
          </div>
        );

      case 'grid-layout':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Dashboard Layout</h3>
              <GridLayout items={createDashboardLayout()} />
            </div>
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Agent Workspace Layout</h3>
              <GridLayout items={createAgentWorkspaceLayout()} />
            </div>
          </div>
        );

      case 'flex-container':
        return (
          <div className="space-y-6">
            <CardLayout
              header={<h3 className="text-lg font-semibold">Header Layout Example</h3>}
              body={
                <HeaderLayout
                  logo={<div className="w-8 h-8 bg-blue-500 rounded"></div>}
                  navigation={
                    <nav className="flex space-x-4">
                      <a href="#" className="text-blue-600">Home</a>
                      <a href="#" className="text-gray-600">About</a>
                    </nav>
                  }
                  actions={<button className="bg-green-500 text-white px-3 py-1 rounded text-sm">Action</button>}
                />
              }
            />
            
            <div className="bg-white rounded-lg border h-64">
              <h3 className="text-lg font-semibold p-4 border-b">Sidebar Layout</h3>
              <SidebarLayout
                sidebar={
                  <div className="p-4">
                    <h4 className="font-medium mb-2">Navigation</h4>
                    <ul className="space-y-1 text-sm">
                      <li><a href="#" className="text-blue-600">Dashboard</a></li>
                      <li><a href="#" className="text-gray-600">Settings</a></li>
                    </ul>
                  </div>
                }
                main={
                  <div className="p-4">
                    <h4 className="font-medium mb-2">Main Content</h4>
                    <p className="text-gray-600 text-sm">This is the main content area.</p>
                  </div>
                }
              />
            </div>

            <CardLayout
              header={<h3 className="text-lg font-semibold">Flex Layout Examples</h3>}
              body={
                <div className="space-y-4">
                  <FlexContainer justify="between" align="center" className="bg-gray-50 p-4 rounded">
                    <FlexItem>Left Content</FlexItem>
                    <FlexItem>Center Content</FlexItem>
                    <FlexItem>Right Content</FlexItem>
                  </FlexContainer>
                  
                  <FlexContainer direction="column" gap="1rem" className="bg-gray-50 p-4 rounded">
                    <FlexItem className="bg-white p-2 rounded">Item 1</FlexItem>
                    <FlexItem className="bg-white p-2 rounded">Item 2</FlexItem>
                    <FlexItem className="bg-white p-2 rounded">Item 3</FlexItem>
                  </FlexContainer>
                </div>
              }
            />
          </div>
        );

      case 'responsive':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Current Breakpoint: {responsive.breakpoint.toUpperCase()}</h3>
              <p className="text-sm text-gray-600 mb-4">
                Width: {responsive.width}px | Mobile: {responsive.isMobile ? 'Yes' : 'No'} | 
                Tablet: {responsive.isTablet ? 'Yes' : 'No'} | Desktop: {responsive.isDesktop ? 'Yes' : 'No'}
              </p>
              
              <ResponsiveGrid 
                cols={{ sm: 1, md: 2, lg: 3, xl: 4 }}
                gap={4}
              >
                {[1, 2, 3, 4, 5, 6].map(i => (
                  <div key={i} className="bg-blue-100 p-4 rounded">Item {i}</div>
                ))}
              </ResponsiveGrid>
            </div>

            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">Responsive Stack</h3>
              <ResponsiveStack
                direction={{ sm: 'column', md: 'row' }}
                spacing={4}
              >
                <div className="bg-green-100 p-4 rounded flex-1">Stack Item 1</div>
                <div className="bg-yellow-100 p-4 rounded flex-1">Stack Item 2</div>
                <div className="bg-purple-100 p-4 rounded flex-1">Stack Item 3</div>
              </ResponsiveStack>
            </div>
          </div>
        );

      case 'window-manager':
        return (
          <div className="h-96 bg-gray-100 rounded-lg border relative overflow-hidden">
            <WindowManager
              windows={windows}
              onWindowClose={(id) => setWindows(prev => prev.filter(w => w.id !== id))}
              className="h-full"
            />
            <div className="absolute top-4 right-4">
              <button
                onClick={() => setWindows(prev => [...prev, createWindow({
                  title: `Window ${prev.length + 1}`,
                  content: <div className="p-4">New window content</div>,
                  x: 50 + prev.length * 20,
                  y: 50 + prev.length * 20
                })])}
                className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
              >
                New Window
              </button>
            </div>
          </div>
        );

      case 'drawer':
        return (
          <div className="h-96 border rounded-lg overflow-hidden">
            <DrawerLayout
              isOpen={drawerOpen}
              onToggle={() => setDrawerOpen(!drawerOpen)}
              drawer={
                <>
                  <DrawerHeader 
                    title="Agent Settings" 
                    onClose={() => setDrawerOpen(false)} 
                  />
                  <DrawerBody>
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Agent Name</label>
                        <input type="text" className="mt-1 block w-full border-gray-300 rounded-md" />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Model</label>
                        <select className="mt-1 block w-full border-gray-300 rounded-md">
                          <option>GPT-4</option>
                          <option>Claude-3</option>
                        </select>
                      </div>
                    </div>
                  </DrawerBody>
                  <DrawerFooter>
                    <button className="bg-gray-500 text-white px-4 py-2 rounded text-sm">Cancel</button>
                    <button className="bg-blue-500 text-white px-4 py-2 rounded text-sm">Save</button>
                  </DrawerFooter>
                </>
              }
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold mb-4">Main Content</h3>
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="bg-blue-500 text-white px-4 py-2 rounded"
                >
                  Open Settings Drawer
                </button>
                <p className="text-gray-600 mt-4">
                  This is the main content area. Click the button above to open the settings drawer.
                </p>
              </div>
            </DrawerLayout>
          </div>
        );

      case 'masonry':
        return (
          <div className="space-y-6">
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">JavaScript Masonry Layout</h3>
              <MasonryLayout items={masonryItems} columns={3} gap={16} />
            </div>
            
            <div className="bg-white rounded-lg border p-6">
              <h3 className="text-lg font-semibold mb-4">CSS Masonry Layout</h3>
              <CSSMasonryLayout columns={3}>
                {masonryItems.map(item => (
                  <div key={item.id} className="bg-white border rounded-lg">
                    {item.content}
                  </div>
                ))}
              </CSSMasonryLayout>
            </div>
          </div>
        );

      default:
        return <div>Select a demo from the navigation</div>;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Layout & Navigation Components</h1>
          <p className="text-gray-600">Comprehensive layout and navigation components for AI agent applications</p>
        </div>

        {/* Navigation */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'app-shell', label: 'App Shell' },
              { id: 'navigation', label: 'Navigation Menu' },
              { id: 'split-panel', label: 'Split Panel' },
              { id: 'tabs', label: 'Tab Container' },
              { id: 'dock-panel', label: 'Dock Panel' },
              { id: 'grid-layout', label: 'Grid Layout' },
              { id: 'flex-container', label: 'Flex Container' },
              { id: 'responsive', label: 'Responsive Layout' },
              { id: 'window-manager', label: 'Window Manager' },
              { id: 'drawer', label: 'Drawer Layout' },
              { id: 'masonry', label: 'Masonry Layout' }
            ].map(demo => (
              <button
                key={demo.id}
                onClick={() => setActiveDemo(demo.id)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  activeDemo === demo.id
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-white text-gray-600 hover:bg-gray-50 border'
                }`}
              >
                {demo.label}
              </button>
            ))}
          </div>
        </div>

        {/* Demo Content */}
        <div className="bg-gray-100 rounded-lg p-6 min-h-96">
          {renderDemo()}
        </div>

        {/* Component Info */}
        <div className="mt-8 bg-white rounded-lg border p-6">
          <h2 className="text-xl font-semibold mb-4">Layout & Navigation Components Overview</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Structural Components</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• App Shell - Complete application layout</li>
                <li>• Split Panel - Resizable panel layouts</li>
                <li>• Grid Layout - Dashboard-style grids</li>
                <li>• Flex Container - Flexible box layouts</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Navigation Components</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Navigation Menu - Hierarchical menus</li>
                <li>• Tab Container - Tabbed interfaces</li>
                <li>• Dock Panel - IDE-style docking</li>
                <li>• Drawer Layout - Slide-out panels</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-2">Advanced Layouts</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Responsive Layout - Adaptive designs</li>
                <li>• Window Manager - Multi-window interface</li>
                <li>• Masonry Layout - Pinterest-style grids</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};