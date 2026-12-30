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
import { BlocksGallery } from "./pages/blocks-gallery";

export default function App() {
  const [currentView, setCurrentView] = useState<"library" | "run" | "chat" | "control" | "screens" | "blocks" | "case" | "agent-state" | "data-viz" | "input-control" | "process-workflow" | "content-display" | "communication" | "layout-navigation">("library");

  return (
    <div className="min-h-screen">
      {/* Navigation */}
      <nav className="border-b bg-white shadow-sm dark:border-slate-800 dark:bg-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 py-2">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold text-gray-900 dark:text-slate-100">
                🤖 AI Agent Component Library
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCurrentView("library")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "library"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Library
              </button>
              <button
                onClick={() => setCurrentView("run")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "run"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Run demo
              </button>
              <button
                onClick={() => setCurrentView("chat")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "chat"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Chat demo
              </button>
              <button
                onClick={() => setCurrentView("control")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "control"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Control room
              </button>
              <button
                onClick={() => setCurrentView("screens")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "screens"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Screens
              </button>
              <button
                onClick={() => setCurrentView("blocks")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "blocks"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Blocks
              </button>
              <button
                onClick={() => setCurrentView("agent-state")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "agent-state"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Agent State Demo
              </button>
              <button
                onClick={() => setCurrentView("data-viz")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "data-viz"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Data Visualization
              </button>
              <button
                onClick={() => setCurrentView("input-control")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "input-control"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Input & Control
              </button>
              <button
                onClick={() => setCurrentView("process-workflow")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "process-workflow"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Process & Workflow
              </button>
              <button
                onClick={() => setCurrentView("content-display")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "content-display"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Content & Display
              </button>
              <button
                onClick={() => setCurrentView("communication")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "communication"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Communication
              </button>
              <button
                onClick={() => setCurrentView("layout-navigation")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "layout-navigation"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
                }`}
              >
                Layout & Navigation
              </button>
              <button
                onClick={() => setCurrentView("case")}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === "case"
                    ? "bg-blue-100 text-blue-700"
                    : "text-gray-500 hover:text-gray-700 dark:text-slate-300 dark:hover:text-slate-100"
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
      {currentView === "blocks" && <BlocksGallery />}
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
