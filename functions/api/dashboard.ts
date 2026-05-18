import { getDashboardData } from '../../backend/src/services/dashboardService';

export const onRequestGet = async () => {
  return Response.json(getDashboardData());
};
