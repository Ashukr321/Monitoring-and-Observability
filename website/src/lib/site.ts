export const site = {
  name: process.env.NEXT_PUBLIC_APP_NAME || "Monitoring & Observability",
  shortName: "Monitoring",
  description:
    "Monitoring and observability explained in English and Hinglish: metrics, logs, traces, SLIs/SLOs, alerting, incident response and the tools behind them.",
  accent: "#e6522c",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  keywords: [
    "monitoring",
    "observability",
    "metrics",
    "logs",
    "traces",
    "SLO",
    "SLI",
    "alerting",
    "Prometheus",
    "Grafana",
    "DevOps",
    "SRE",
  ],
};
