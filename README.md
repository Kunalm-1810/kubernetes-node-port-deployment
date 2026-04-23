# Kubernetes Notes App — Home Lab

A simple Node.js notes app deployed on Kubernetes to practice core K8s concepts.

---

## App Overview

A minimal Express.js app that lets you add and view notes via a browser UI. Notes are persisted to a JSON file on a mounted volume.

- **GET /** — Web UI
- **GET /notes** — Returns all notes as JSON
- **POST /notes** — Adds a new note `{ "note": "your text" }`
- **GET /health** — Liveness probe endpoint
- **GET /ready** — Readiness probe endpoint

---

## Project Structure

```
k8s-deploy/
├── app.js                  # Express app
├── package.json
├── Dockerfile              # Node 18 Alpine image
├── deployment.yml          # Deployment with 2 replicas, rolling update
├── node-port-service.yml   # NodePort service on port 30090
├── configmap.yml           # ENV vars (NODE_ENV, PORT)
├── secret.yml              # Docker Hub pull secret
├── pv.yml                  # PersistentVolume (5Gi, hostPath)
└── pvc.yml                 # PersistentVolumeClaim bound to pv0002
```

---

## Kubernetes Concepts Practiced

| Concept | File |
|---|---|
| Deployment + Rolling Update | `deployment.yml` |
| ConfigMap (env vars) | `configmap.yml` |
| Secret (imagePullSecret) | `secret.yml` |
| NodePort Service | `node-port-service.yml` |
| PersistentVolume + PVC | `pv.yml`, `pvc.yml` |
| Liveness & Readiness Probes | `deployment.yml` |
| Volume Mounts | `deployment.yml` |
| Resource Requests & Limits | `deployment.yml` |

---

## Deploy

```bash
# Apply in order
kubectl apply -f secret.yml
kubectl apply -f configmap.yml
kubectl apply -f pv.yml
kubectl apply -f pvc.yml
kubectl apply -f deployment.yml
kubectl apply -f node-port-service.yml
```

Access the app at `http://<node-ip>:30090`

---

## Docker Image

```bash
# Build and push
docker build -t kunalmane/privatenov2025:v4 .
docker push kunalmane/privatenov2025:v4
```

---

## Key Config Details

- **Replicas:** 2
- **Rolling Update:** maxSurge: 1, maxUnavailable: 0 (zero-downtime deploys)
- **Resources:** requests 64Mi/250m CPU, limits 128Mi/500m CPU
- **Storage:** 5Gi hostPath PV at `/tmp/data/pv0002/`, mounted at `/app/logs`
- **Probes:** Liveness on `/health`, Readiness on `/ready` (both start after 10s)
- **Port:** Container 3000 → Service 80 → NodePort 30090
