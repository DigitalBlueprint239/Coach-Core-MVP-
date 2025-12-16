import { Player, Play } from '../../types';

export type ToolType = 'select' | 'pen' | 'motion' | 'eraser' | 'undo' | 'redo' | 'zoom';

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