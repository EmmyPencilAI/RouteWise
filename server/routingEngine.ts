import { RouteOption, TravelPreference } from '../src/types';
import { calculateRoutes } from '../src/utils/routingEngine';
import { store } from './store';

interface SearchParams {
  origin: string;
  destination: string;
  preference?: TravelPreference;
  cityId?: string;
  maxWalkingMeters?: number;
  accessibleOnly?: boolean;
}

export function searchRoutes(params: SearchParams): { 
  routes: RouteOption[]; 
  activeDisruptions: string[]; 
  hasAlternative: boolean;
  alternativeRoute?: RouteOption;
} {
  return calculateRoutes(params, store.incidents);
}
