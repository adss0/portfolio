import type { ProjectId } from '../data/projects';
import { KeeprPreview } from './previews/KeeprPreview';
import { CareerPilotPreview } from './previews/CareerPilotPreview';
import { PlatePreview } from './previews/PlatePreview';

export const ProjectPreview = ({ id, large = false }: { id: ProjectId; large?: boolean }) => {
  switch (id) {
    case 'keepr':
      return <KeeprPreview large={large} />;
    case 'careerpilot':
      return <CareerPilotPreview large={large} />;
    case 'platevr':
      return <PlatePreview large={large} />;
  }
};
