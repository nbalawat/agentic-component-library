import { useState } from "react";
import CaseWorkspace from "./components/CaseWorkspace";
import { AgentStateDemo } from "./pages/agent-state-demo";
import { DataVizDemo } from "./pages/data-viz-demo";
import { InputControlDemo } from "./pages/input-control-demo";
import ProcessWorkflowDemo from "./pages/process-workflow-demo";
import ContentDisplayDemo from "./pages/content-display-demo";
import CommunicationDemo from "./pages/communication-demo";
import { LayoutNavigationDemo } from "./pages/layout-navigation-demo";
import { LibraryGallery } from "./pages/library-gallery";
import { ChatDemo, ControlRoomDemo, RunDemo } from "./pages/composition-demos";
import { ScreensGallery } from "./pages/screens-gallery";

export default function App() {
  const [currentView, setCurrentView] = useState<"library" | "run" | "chat" | "control" | "screens" | "case" | "agent-state" | "data-viz" | "input-control" | "process-workflow" | "content-display" | "communication" | "layout-navigation">("library");

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 py-2 md:min-h-16 md:flex-row md:items-center md:justify-between md:py-0">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900">
                🤖 AI Agent Component Library
              </h1>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 md:flex-wrap md:overflow-visible md:pb-0">
              <button
                onClick={() => setCurrentView("library")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "library"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Library
              </button>
              <button
                onClick={() => setCurrentView("run")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "run"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Run demo
              </button>
              <button
                onClick={() => setCurrentView("chat")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "chat"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Chat demo
              </button>
              <button
                onClick={() => setCurrentView("control")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "control"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Control room
              </button>
              <button
                onClick={() => setCurrentView("screens")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "screens"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Screens
              </button>
              <button
                onClick={() => setCurrentView("agent-state")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "agent-state"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Agent State Demo
              </button>
              <button
                onClick={() => setCurrentView("data-viz")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "data-viz"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Data Visualization
              </button>
              <button
                onClick={() => setCurrentView("input-control")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "input-control"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Input & Control
              </button>
              <button
                onClick={() => setCurrentView("process-workflow")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "process-workflow"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Process & Workflow
              </button>
              <button
                onClick={() => setCurrentView("content-display")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "content-display"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Content & Display
              </button>
              <button
                onClick={() => setCurrentView("communication")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "communication"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Communication
              </button>
              <button
                onClick={() => setCurrentView("layout-navigation")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "layout-navigation"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Layout & Navigation
              </button>
              <button
                onClick={() => setCurrentView("case")}
                className={`shrink-0 px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "case"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700"
                }`}
              >
                Case Workspace
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      {currentView === "library" && <LibraryGallery />}
      {currentView === "run" && <RunDemo />}
      {currentView === "chat" && <ChatDemo />}
      {currentView === "control" && <ControlRoomDemo />}
      {currentView === "screens" && <ScreensGallery />}
      {currentView === "agent-state" && <AgentStateDemo />}
      {currentView === "data-viz" && <DataVizDemo />}
      {currentView === "input-control" && <InputControlDemo />}
      {currentView === "process-workflow" && <ProcessWorkflowDemo />}
      {currentView === "content-display" && <ContentDisplayDemo />}
      {currentView === "communication" && <CommunicationDemo />}
      {currentView === "layout-navigation" && <LayoutNavigationDemo />}
      {currentView === "case" && <CaseWorkspace />}
    </div>
  );
}
