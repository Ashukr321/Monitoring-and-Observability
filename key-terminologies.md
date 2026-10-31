# Monitoring & Observability — Key Terminologies

Every term is explained in **English** and in **Hinglish** (Hindi + English mix).

---

## 1. The Two Core Terms

### Monitoring

**English:** Monitoring means collecting and watching **predefined** metrics and logs to check whether a system is healthy. You decide in advance what to watch (CPU, memory, error count), set thresholds, and get an alert when something crosses them. It answers: **"Is something wrong?"** It works best for **known problems** (known unknowns).

**Hinglish:** Monitoring ka matlab hai system ko **pehle se decide kiye gaye** metrics aur logs ke through lagatar dekhte rehna, taaki pata chale system theek chal raha hai ya nahi. Hum pehle hi decide karte hain kya dekhna hai (CPU, memory, errors), ek limit (threshold) set karte hain, aur limit cross hote hi alert aata hai. Ye batata hai: **"Kuch gadbad hai kya?"** Ye **pehle se pata problems** ke liye best hai.

> Example: "CPU 90% se upar gaya to alert bhejo." — ye monitoring hai.

### Observability

**English:** Observability is the ability to understand the **internal state** of a system just by looking at the data it produces (metrics, logs, traces). A highly observable system lets you investigate **new, unexpected problems** without shipping new code. It answers: **"Why is it wrong, and where?"** It handles **unknown unknowns**.

**Hinglish:** Observability ka matlab hai system ke **andar kya chal raha hai** ye sirf uske output data (metrics, logs, traces) dekh kar samajh paana. Agar system observable hai, to **nayi aur unexpected problem** aane par bhi aap bina naya code daale debug kar sakte ho. Ye batata hai: **"Gadbad kyun hui aur kahan hui?"** Ye un problems ke liye hai jinke baare mein pehle se pata hi nahi tha.

> Example: Checkout slow hai — trace dekh ke pata chala ki payment service ki ek DB query 3 sec le rahi hai. Ye observability hai.

### Monitoring vs Observability

| Point | Monitoring | Observability |
|---|---|---|
| Question | Is something wrong? / Kuch gadbad hai? | Why & where is it wrong? / Kyun aur kahan? |
| Problems | Known issues / Pehle se pata issues | Unknown issues / Naye, unexpected issues |
| Approach | Predefined dashboards & alerts | Explore data freely, ask new questions |
| Data | Mostly metrics + some logs | Metrics + Logs + Traces (correlated / jude hue) |
| Nature | Reactive / Problem aane ke baad react | Investigative / Andar tak jaake root cause dhoondhna |
| Relation | A **subset** of observability | The bigger **property** of a system |

**Simple line:** Monitoring tells you **that** the car's engine light is on. Observability lets you open the bonnet and find **why**.
**Hinglish:** Monitoring batata hai ki gaadi ki engine light jal rahi hai. Observability bonnet khol ke batata hai ki **kyun** jal rahi hai.

---

## 2. Telemetry & The Three Pillars

| Term | English | Hinglish |
|---|---|---|
| **Telemetry** | Data a system emits about itself (metrics, logs, traces) so it can be observed remotely. | System apne baare mein jo data bhejta hai (metrics, logs, traces), taaki door se dekha ja sake. |
| **Three Pillars** | Metrics, Logs and Traces — the three main data types of observability. | Metrics, Logs aur Traces — observability ke teen main data types. |
| **Metric** | A number measured over time, e.g. CPU %, request count, latency. Cheap to store, good for alerts and trends. | Time ke saath measure hone wala number, jaise CPU %, request count. Sasta store hota hai, alert aur trend ke liye best. |
| **Log** | A timestamped text record of an event, e.g. `ERROR payment failed for order 123`. Gives detail of what happened. | Kisi event ka time ke saath likha hua record. Batata hai exactly kya hua. |
| **Trace** | The full journey of one request across multiple services, showing time spent in each. | Ek request ka poora safar — kaun kaun si service se guzri aur har jagah kitna time laga. |
| **Span** | One step/operation inside a trace (e.g. one DB call). A trace is made of many spans. | Trace ka ek hissa (jaise ek DB call). Bahut saare spans mil ke ek trace banate hain. |
| **Event** | Something notable that happened at a point in time (deploy, restart, user login). | Kisi waqt hui koi important cheez (deploy, restart, login). |
| **Profiling** | Measuring which functions use the most CPU/memory inside an application. | App ke andar kaun sa function sabse zyada CPU/memory kha raha hai, ye pata karna. |

---

## 3. Data Collection

| Term | English | Hinglish |
|---|---|---|
| **Instrumentation** | Adding code or agents to an app so it emits telemetry. | App mein code ya agent daalna taaki wo metrics/logs/traces bheje. |
| **Auto-instrumentation** | Telemetry added automatically by a library/agent without changing app code. | Bina app code badle library/agent khud hi telemetry add kar deta hai. |
| **Agent** | A small program on a server that collects and ships data (e.g. CloudWatch Agent, Node Exporter). | Server pe chalne wala chhota program jo data collect karke aage bhejta hai. |
| **Exporter** | A component that exposes metrics of a system in a format a tool (like Prometheus) can read. | Kisi system ke metrics ko aise format mein dikhata hai jo Prometheus jaisa tool padh sake. |
| **Scraping** | The monitoring server periodically fetching metrics from targets. | Monitoring server har kuch second mein targets se metrics khud jaake le aata hai. |
| **Pull model** | Server pulls metrics from apps (Prometheus style). | Server khud apps se metrics kheench ke laata hai. |
| **Push model** | Apps push metrics to the server (CloudWatch, StatsD style). | Apps khud server ko metrics bhejte hain. |
| **Time Series** | A sequence of values for one metric, each with a timestamp. | Ek metric ki values ki list, har value ke saath time. |
| **Label / Tag / Dimension** | Key-value pairs attached to a metric, e.g. `region=ap-south-1`, `instance=i-123`. | Metric ke saath lage key-value, jisse filter/group kar sakein. |
| **Cardinality** | Number of unique label combinations. High cardinality (e.g. user_id as label) explodes storage and cost. | Labels ke kitne unique combinations bante hain. Zyada cardinality = zyada storage aur kharcha. |
| **Sampling** | Keeping only a portion of data (e.g. 10% of traces) to save cost. | Kharcha bachane ke liye data ka sirf kuch hissa (jaise 10% traces) rakhna. |
| **Retention** | How long data is stored before deletion. | Data kitne din tak store rahega uske baad delete hoga. |
| **Aggregation** | Combining many data points into one (sum, avg, max) over a time window. | Bahut saare data points ko jod ke ek value banana (sum, avg, max). |
| **Log Aggregation** | Collecting logs from all servers into one central place for search. | Saare servers ke logs ek jagah ikattha karna taaki search ho sake. |
| **Structured Logging** | Logs written as key-value/JSON instead of plain text, so they are easy to search and filter. | Logs ko JSON/key-value format mein likhna taaki search aur filter aasaan ho. |
| **Log Levels** | Severity of a log: DEBUG, INFO, WARN, ERROR, FATAL. | Log kitna serious hai: DEBUG < INFO < WARN < ERROR < FATAL. |
| **Correlation ID / Trace ID** | A unique ID passed with a request through all services, linking its logs and spans. | Ek unique ID jo request ke saath har service mein jaati hai, jisse uske saare logs/spans jud jaate hain. |
| **Context Propagation** | Passing trace ID and context from one service to the next (usually via HTTP headers). | Trace ID aur context ko ek service se doosri service tak bhejna (headers ke through). |

---

## 4. Key Signals & Methods

| Term | English | Hinglish |
|---|---|---|
| **Latency** | Time taken to serve a request. | Ek request ka jawab dene mein laga time. |
| **Throughput / Traffic** | Number of requests handled per second. | Har second kitni requests handle ho rahi hain. |
| **Error Rate** | Percentage of requests that fail. | Kitne % requests fail ho rahi hain. |
| **Saturation** | How "full" a resource is (CPU, memory, disk, queue). | Resource kitna bhar chuka hai (CPU, memory, disk, queue). |
| **Utilization** | Percentage of time/capacity a resource is busy. | Resource kitne % time busy hai. |
| **Four Golden Signals** | Google SRE's 4 key signals: Latency, Traffic, Errors, Saturation. | Google SRE ke 4 sabse important signals: Latency, Traffic, Errors, Saturation. |
| **RED Method** | For services: **R**ate, **E**rrors, **D**uration. | Services ke liye: kitni requests, kitni fail, kitna time. |
| **USE Method** | For resources: **U**tilization, **S**aturation, **E**rrors. | Hardware/resources ke liye: kitna use, kitna bhara, kitne errors. |
| **Percentile (p50 / p95 / p99)** | p99 latency = 99% of requests are faster than this value. Better than average because it shows slow users. | p99 = 99% requests isse tez hain. Average se better, kyunki slow users ko dikhata hai. |
| **Throttling** | Limiting requests when a limit is hit. | Limit cross hone pe requests ko rok dena ya slow kar dena. |

---

## 5. Reliability Targets

| Term | English | Hinglish |
|---|---|---|
| **SLI (Service Level Indicator)** | The actual measured value, e.g. "99.95% requests succeeded this month". | Asli mein measure hua number, jaise "is mahine 99.95% requests successful". |
| **SLO (Service Level Objective)** | Internal target for an SLI, e.g. "99.9% success". | Team ka apna target, jaise "99.9% success chahiye". |
| **SLA (Service Level Agreement)** | A contract with customers; breaking it means penalty/refund. | Customer ke saath legal promise; tootne pe penalty ya refund dena padta hai. |
| **Error Budget** | Allowed failure = 100% − SLO. 99.9% SLO → 0.1% (~43 min/month) can fail. | Kitna fail hona allowed hai. 99.9% SLO matlab ~43 min/month downtime chalega. |
| **Availability / Uptime** | Percentage of time the service is working. | Service kitne % time chalu aur kaam kar rahi thi. |
| **Nines** | 99.9% = "three nines", 99.99% = "four nines". | Uptime ko 9 ki ginti se bolna — 99.99% = "four nines". |

---

## 6. Alerting & Incident Response

| Term | English | Hinglish |
|---|---|---|
| **Alert** | A notification sent when a condition is met (email, Slack, PagerDuty, SNS). | Koi condition match hone pe aane wala notification. |
| **Threshold** | The limit value that triggers an alert, e.g. CPU > 80%. | Wo limit jise cross karne pe alert aata hai. |
| **Alarm (AWS)** | CloudWatch's name for an alert rule; states: OK, ALARM, INSUFFICIENT_DATA. | CloudWatch mein alert rule ko alarm bolte hain; states: OK, ALARM, INSUFFICIENT_DATA. |
| **Alert Fatigue** | Too many noisy alerts, so engineers start ignoring them. | Itne zyada faltu alerts ki log unhe ignore karne lagte hain. |
| **False Positive** | Alert fired but nothing was actually wrong. | Alert aaya par asli mein koi problem nahi thi. |
| **False Negative** | A real problem happened but no alert fired. | Asli problem hui par alert nahi aaya. |
| **Incident** | An unplanned event that hurts service for users. | Achanak hui gadbad jisse users pe asar pada. |
| **Severity (SEV1, SEV2…)** | Level of impact of an incident; SEV1 is most critical. | Incident kitna serious hai; SEV1 sabse bada. |
| **On-call** | Engineer responsible for responding to alerts during a shift. | Wo engineer jo apni shift mein alerts ka jawab dene ke liye ready rehta hai. |
| **Escalation** | Passing an unresolved alert to the next person/team. | Agar problem solve na ho to agle senior/team ko bhejna. |
| **Runbook / Playbook** | Step-by-step guide on how to fix a known issue. | Kisi known problem ko fix karne ke step-by-step instructions. |
| **RCA (Root Cause Analysis)** | Finding the real underlying reason for a failure. | Failure ki asli jad (root cause) dhoondhna. |
| **Postmortem** | Blameless document written after an incident: what happened, why, and how to prevent it. | Incident ke baad likha document — kya hua, kyun hua, aage kaise rokein (bina kisi ko blame kiye). |
| **MTTD (Mean Time To Detect)** | Average time to notice a problem. | Problem ko pakadne mein average kitna time laga. |
| **MTTR (Mean Time To Recover/Resolve)** | Average time to fix a problem. | Problem fix karne mein average kitna time laga. |
| **MTBF (Mean Time Between Failures)** | Average time between two failures. | Do failures ke beech ka average time. |

---

## 7. Monitoring Types

| Term | English | Hinglish |
|---|---|---|
| **White-box Monitoring** | Monitoring from inside using internal metrics/logs of the app. | App ke andar ke data (metrics/logs) se monitoring. |
| **Black-box Monitoring** | Monitoring from outside like a user would (is the URL up?). | Bahar se user ki tarah check karna (site khul rahi hai ya nahi). |
| **Health Check** | An endpoint (e.g. `/health`) that tells if the service is alive. | Ek endpoint jo batata hai service zinda hai ya nahi. |
| **Heartbeat** | A regular "I'm alive" signal; missing it means something is down. | Baar baar aane wala "main zinda hoon" signal; na aaye to kuch down hai. |
| **Synthetic Monitoring** | Scripted fake requests run regularly to test the app (e.g. CloudWatch Synthetics canaries). | Script se nakli requests bhej ke app ko regularly test karna. |
| **RUM (Real User Monitoring)** | Measuring the real experience of actual users in browser/app. | Asli users ke browser/app mein experience measure karna. |
| **APM (Application Performance Monitoring)** | Tools that track app performance, slow transactions and errors (Datadog, New Relic). | App ki speed, slow requests aur errors track karne wale tools. |
| **Infrastructure Monitoring** | Watching servers, VMs, containers, network, disks. | Servers, VMs, containers, network aur disk ko monitor karna. |
| **Distributed Tracing** | Tracing a request across many microservices. | Ek request ko bahut saari microservices ke beech follow karna. |
| **Anomaly Detection** | Automatically finding unusual behaviour without fixed thresholds. | Bina fixed limit ke, ajeeb/unusual behaviour ko automatically pakadna. |
| **Dashboard** | A visual screen of graphs and panels showing system health. | Graphs aur panels wali screen jo system ki health dikhati hai. |

---

## 8. Popular Tools

| Tool | English | Hinglish |
|---|---|---|
| **Prometheus** | Open-source metrics database that scrapes (pulls) metrics and supports alerts via PromQL. | Open-source metrics tool jo khud metrics kheenchta hai aur PromQL se query/alert karta hai. |
| **Grafana** | Visualization tool to build dashboards from many data sources. | Dashboards banane ka tool, kai data sources se jud jaata hai. |
| **Alertmanager** | Routes, groups and silences Prometheus alerts. | Prometheus ke alerts ko sahi jagah bhejta, group aur silence karta hai. |
| **Amazon CloudWatch** | AWS service for metrics, logs, alarms and dashboards of AWS resources like EC2. | AWS ka service jo EC2 jaise resources ke metrics, logs, alarms aur dashboards deta hai. |
| **ELK / EFK Stack** | Elasticsearch + Logstash/Fluentd + Kibana — for log collection, search and visualization. | Logs collect, search aur dikhane ka stack. |
| **Loki** | Grafana's lightweight log aggregation system. | Grafana ka halka-phulka log system. |
| **Jaeger / Zipkin / Tempo** | Distributed tracing tools. | Traces store aur dikhane wale tools. |
| **OpenTelemetry (OTel)** | Vendor-neutral open standard + SDKs to generate and send metrics, logs and traces. | Ek open standard jisse kisi bhi tool ke liye metrics, logs, traces bana aur bhej sakte ho — vendor lock-in nahi. |
| **Datadog / New Relic / Dynatrace** | Paid all-in-one observability platforms. | Paise wale all-in-one observability tools. |
| **PagerDuty / Opsgenie** | On-call and alert routing tools. | On-call aur alerts ko sahi bande tak pahunchane wale tools. |
