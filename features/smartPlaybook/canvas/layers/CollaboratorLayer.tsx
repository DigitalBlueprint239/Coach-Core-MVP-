
import React from 'react';
import { Group, Circle, Text, Line } from 'react-konva';
import { usePlaybookData } from '../../../../contexts/PlaybookDataContext';
import { CoordinateConverter } from '../../../../utils/CoordinateConverter';
import { Collaborator } from '../../../../types';

export const CollaboratorLayer: React.FC = () => {
  const { state } = usePlaybookData();
  // Fix: Cast collaborator values to Collaborator interface to enable property access
  const others = (Object.values(state.collaborators) as Collaborator[]).filter(c => c.clientId !== state.myClientId);

  return (
    <Group listening={false}>
      {others.map((col) => {
        const screenPos = CoordinateConverter.fieldToScreen(col.fieldX, col.fieldY);
        
        // Render Ghost Cursor
        return (
          <Group key={col.clientId} x={screenPos.x} y={screenPos.y} opacity={0.7}>
            <Line
              points={[0, 0, 10, 20, 0, 15, -10, 20]}
              closed
              fill={col.color}
              stroke="#FFF"
              strokeWidth={1}
              rotation={-25}
            />
            <Text
              text={col.name}
              y={25}
              x={-20}
              width={40}
              align="center"
              fontSize={10}
              fontStyle="bold"
              fill={col.color}
              shadowColor="black"
              shadowBlur={2}
            />
          </Group>
        );
      })}
    </Group>
  );
};
