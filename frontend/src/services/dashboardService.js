import { apiFetch } from "./api.js";

export const getDashboard = () =>
  Promise.all(["summary", "activity", "today"].map((name) => apiFetch(`/dashboard/${name}`)))
    .then(([summary, activity, today]) => ({
      summary: summary.data,
      activity: activity.data,
      today: today.data,
    }));