import { Player, Play } from '../../types';

// Updated ToolType to match new BottomToolbar ToolId
export type ToolType = 'select' | 'route' | 'block' | 'motion' | 'text' | 'eraser';

export interface EditorState {
  activeTool: ToolType;
  selectedPlayerIds: string[];
  zoomLevel: number;
  showGrid: boolean;
  activeTab: 'layout' | 'design' | 'props';
}

export interface SmartPlaybookContextValue {
  play: Play | null;
  editorState: EditorState;
  setTool: (tool: ToolType) => void;
  selectPlayer: (id: string, multi?: boolean) => void;
  updatePlayerPosition: (id: string, x: number, y: number) => void;
  setActiveTab: (tab: EditorState['activeTab']) => void;
}