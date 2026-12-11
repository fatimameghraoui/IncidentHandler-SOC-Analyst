# IncidentHandler – SOC Incident Management Platform

IncidentHandler is a Security Operations Center (SOC) platform designed to help security analysts monitor security events, detect suspicious activities, investigate alerts, and manage cybersecurity incidents from a centralized interface.

The platform focuses on simplifying the security incident response process by organizing security events, identifying potential threats, prioritizing alerts, and tracking incidents throughout their lifecycle.

## Project Objectives

- Centralize security event monitoring.
- Detect suspicious activities using predefined security rules.
- Classify and prioritize alerts based on their severity.
- Provide tools for investigating security alerts.
- Manage incidents and track their investigation status.
- Apply cybersecurity concepts and frameworks such as MITRE ATT&CK.

## Main Features

### Security Event Management
- Collect security events from different sources.
- Receive structured security logs through REST APIs.
- Normalize and organize incoming events.
- Store events for further investigation.

### Threat Detection
- Detect suspicious activities using predefined rules.
- Identify potential brute-force attempts.
- Detect suspicious network scanning activities.
- Generate alerts based on detected events.

### Alert Management and Triage
- Display detected security alerts.
- Classify alerts according to severity.
- Prioritize alerts for investigation.
- Track alert status and investigation progress.

### Incident Management
- Create and manage security incidents.
- Assign incidents to security analysts.
- Track incident investigation and response.
- Manage incident lifecycle and status.

### MITRE ATT&CK Integration
- Associate detected activities with relevant MITRE ATT&CK techniques.
- Provide additional context for security investigations.
- Improve threat analysis and understanding.

### User Management and Access Control
- User authentication and authorization.
- Role-Based Access Control (RBAC).
- Manage user roles and permissions.

## Technology Stack

| Component | Technology |
|---|---|
| Backend | NestJS |
| Frontend | Next.js |
| Database | PostgreSQL |
| Authentication | JWT |
| API | REST API |
| Security Framework | MITRE ATT&CK |

## System Architecture

IncidentHandler follows a modular architecture that separates event collection, detection, alert management, and incident response.

```text
Security Event Sources
         |
         v
   Event Ingestion
         |
         v
 Event Normalization
         |
         v
   Detection Engine
         |
         v
   Alert Generation
         |
         v
    Alert Triage
         |
         v
 Incident Management
         |
         v
   SOC Dashboard
```

## Example Detection Scenarios

| Scenario | Description | MITRE ATT&CK |
|---|---|---|
| SSH Brute Force | Multiple failed authentication attempts | T1110 |
| Port Scanning | Suspicious network reconnaissance | T1046 |
| Suspicious Login | Unusual authentication activity | Context-dependent |
| Privileged Account Creation | Unexpected privileged account creation | T1136 |

## Project Structure

```text
IncidentHandler/
│
├── backend/
│   ├── src/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── events/
│   │   ├── detection/
│   │   ├── alerts/
│   │   └── incidents/
│   └── test/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── services/
│   └── public/
│
├── docs/
│
└── README.md
```


## Future Improvements

- Integration with Wazuh and Suricata.
- Real-time security event monitoring.
- Advanced event correlation.
- Sigma-based detection rules.
- Threat intelligence integration.
- Automated incident response.
- Security analytics and reporting.

## Project Scope

IncidentHandler is a practical cybersecurity project focused on SOC operations, security monitoring, threat detection, alert investigation, and incident response management.

It combines backend development and cybersecurity concepts to provide an environment for understanding and implementing essential SOC workflows.


