import { defineRailway, project, service, volume } from "railway/iac";

export default defineRailway(() => {
  const learnerVolume = volume("itverse-volume", {
    alerts: { usage: { "80": {}, "95": {}, "100": {} } },
    allowOnlineResize: true,
    region: "ams",
    sizeMB: 500,
  });
  const app = service("itverse", {
    build: { buildEnvironment: "V3", builder: "DOCKERFILE" },
    healthcheck: "/healthz",
    healthcheckTimeout: 90,
    replicas: { ams: 1 },
    volumeMounts: { "/app/data": learnerVolume },
  });

  return project("ITVerse", {
    variables: { managed: false },
    resources: [app, learnerVolume],
  });
});
