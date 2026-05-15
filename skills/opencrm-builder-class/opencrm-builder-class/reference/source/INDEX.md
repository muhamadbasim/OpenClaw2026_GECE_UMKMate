# Root Reference Index

This folder contains exact split root source references generated from `/Users/triasjaya/Sites/opencrm/opencrm-app`.

## How OpenClaw Must Use This
1. Read `OPENCLAW.md` first.
2. Read this index and `reference/source/ROOT-SOURCE-MANIFEST.json` before implementing root files.
3. Open the reference file that matches the target output path.
4. Recreate the generated app file under `$OPENCRM_APP` using the reference shape.
5. Preserve imports, config keys, API endpoints, localStorage/cookie keys, env variable names, and route behavior.
6. These reference files are documentation only. Do not copy them into runtime source paths.

## Summary
| Group | Files |
|---|---:|
| root | 12 |
| .github/workflows | 2 |
| deploy/certs | 1 |
| deploy/helm | 18 |
| deploy/k8s | 1 |
| deploy/local | 7 |
| deploy/nginx | 1 |
| deploy | 1 |
| deploy/runbooks | 1 |
| deploy/scripts | 5 |
| deploy/vps | 1 |

Total referenced files: 50

## Critical References
| Output file | Reference file |
|---|---|
| `package.json` | `reference/source/files/047__package.json.md` |
| `bun.lock` | `reference/source/files/007__bun.lock.md` |
| `bunfig.toml` | `reference/source/files/008__bunfig.toml.md` |
| `tsconfig.json` | `reference/source/files/050__tsconfig.json.md` |
| `biome.json` | `reference/source/files/006__biome.json.md` |
| `.gitignore` | `reference/source/files/005__.gitignore.md` |
| `.dockerignore` | `reference/source/files/001__.dockerignore.md` |
| `Dockerfile` | `reference/source/files/045__Dockerfile.md` |
| `run-backend.sh` | `reference/source/files/048__run-backend.sh.md` |
| `run-frontend.sh` | `reference/source/files/049__run-frontend.sh.md` |

## Full File Map
| Output file | Reference file | Lines | SHA-256 |
|---|---|---:|---|
| `.dockerignore` | `reference/source/files/001__.dockerignore.md` | 13 | `64d8e6cd19e88cba0bc4b55554e14063c40f1038a63f6dba2638955f759dd8bd` |
| `.gitattributes` | `reference/source/files/002__.gitattributes.md` | 4 | `38414f633421b6240afcf7090ade908dd7ade5ed004b67c508402eab084f8cfc` |
| `.github/workflows/ci-cd.yml` | `reference/source/files/003__.github_workflows_ci-cd.yml.md` | 229 | `fdb19c706e44925de231d9251a082d72fb665c748ef29c2b831b96c7d9dcc1cf` |
| `.github/workflows/rollback.yml` | `reference/source/files/004__.github_workflows_rollback.yml.md` | 135 | `fdf795b082fb4d21eff41c1f6e9a02a9e4ec9c2d41a69b544dd8962819e13393` |
| `.gitignore` | `reference/source/files/005__.gitignore.md` | 25 | `25cc717d8ec5b3876f4d1d28339d6227f3c915aa16d5aa47f9c2bf4fa1e417b6` |
| `biome.json` | `reference/source/files/006__biome.json.md` | 36 | `d858221b7b9ca86d3154ed1867bcb0a29b1b2540a3b1ede2539f21249e3921b0` |
| `bun.lock` | `reference/source/files/007__bun.lock.md` | 2774 | `4a096da753b92862f3c2ba749d64ba9a6f0a32795716c94ef58fc76176e5b4cc` |
| `bunfig.toml` | `reference/source/files/008__bunfig.toml.md` | 3 | `573b140735567b8e44e3cf8907fb4e6edddbe8c7601c5bfd4baeb76e7e7c1e96` |
| `deploy/certs/meta-outbound-api-ca-2025-12.pem` | `reference/source/files/009__deploy_certs_meta-outbound-api-ca-2025-12.pem.md` | 38 | `42470281307ac4f9f78c87a970a9109b6b14be1e12e5421f11bc8ee7d1d9ea96` |
| `deploy/helm/scalebiz/Chart.yaml` | `reference/source/files/010__deploy_helm_scalebiz_Chart.yaml.md` | 7 | `cfe185792dc8f78b092afe3daad099bc8b3faf2ce031ea7f16f5bfde69f3570d` |
| `deploy/helm/scalebiz/templates/_helpers.tpl` | `reference/source/files/011__deploy_helm_scalebiz_templates__helpers.tpl.md` | 34 | `15dc0f07f38dd9f6624cc6e185f1caf4215eac0898eeac6fc4ba1b5b7e957a72` |
| `deploy/helm/scalebiz/templates/api-deployment.yaml` | `reference/source/files/012__deploy_helm_scalebiz_templates_api-deployment.yaml.md` | 88 | `b78bd4f20d01a9ef2e91e35ecf64fe1ec5145750157d62ca499cd1922612f894` |
| `deploy/helm/scalebiz/templates/api-service.yaml` | `reference/source/files/013__deploy_helm_scalebiz_templates_api-service.yaml.md` | 22 | `6912fe27eb354e84e2ab4659ba314832347a0da771f5bcbb150f63a3defdc3dd` |
| `deploy/helm/scalebiz/templates/configmap.yaml` | `reference/source/files/014__deploy_helm_scalebiz_templates_configmap.yaml.md` | 11 | `0d89ae9fd7ebebc2d151028ec940779d32bbafa7069275884a9d5df9cc8589b4` |
| `deploy/helm/scalebiz/templates/frontend-deployment.yaml` | `reference/source/files/015__deploy_helm_scalebiz_templates_frontend-deployment.yaml.md` | 79 | `ddcdb7aaa1410a97638f28e78058dd587d8dcd6e5260c89c5e2725c822704ce7` |
| `deploy/helm/scalebiz/templates/frontend-service.yaml` | `reference/source/files/016__deploy_helm_scalebiz_templates_frontend-service.yaml.md` | 19 | `e2b7dbfdc897735f35b494b8afdb993d33e1565006246491ae7156ffc3d584ac` |
| `deploy/helm/scalebiz/templates/hpa-api.yaml` | `reference/source/files/017__deploy_helm_scalebiz_templates_hpa-api.yaml.md` | 24 | `4c41e28e5e10f92358421093f8acfc01d33736daace976181c44bce30824264f` |
| `deploy/helm/scalebiz/templates/hpa-worker.yaml` | `reference/source/files/018__deploy_helm_scalebiz_templates_hpa-worker.yaml.md` | 24 | `cffb508b11efc0b5bbd2a83ba67cabf799a2342a680476e7afb17c62edc12191` |
| `deploy/helm/scalebiz/templates/ingress.yaml` | `reference/source/files/019__deploy_helm_scalebiz_templates_ingress.yaml.md` | 52 | `e7c8af181faef04c15fa7aa35cd3f4a022bcfa7f05bf94de24d7509f759612ba` |
| `deploy/helm/scalebiz/templates/meta-webhook-tlsoption.yaml` | `reference/source/files/020__deploy_helm_scalebiz_templates_meta-webhook-tlsoption.yaml.md` | 14 | `f446bb5527113385115aab96d4ac3ea13dcbedc8da2fae2b045207b8b54928df` |
| `deploy/helm/scalebiz/templates/pdb.yaml` | `reference/source/files/021__deploy_helm_scalebiz_templates_pdb.yaml.md` | 32 | `ea156ca435224f47bb88f4029c046015a283ee8e46b62bdf4786fda8dd2b1ea1` |
| `deploy/helm/scalebiz/templates/scheduler-deployment.yaml` | `reference/source/files/022__deploy_helm_scalebiz_templates_scheduler-deployment.yaml.md` | 62 | `787f20f8450d06062836af68c0ac42630a1f1d1f0695a15113d669aa1834623a` |
| `deploy/helm/scalebiz/templates/webhook-ingress.yaml` | `reference/source/files/023__deploy_helm_scalebiz_templates_webhook-ingress.yaml.md` | 41 | `de09acaf982aa9ab8283ed7e255791f655c8471061aa44ed8b147cb3f90ba06d` |
| `deploy/helm/scalebiz/templates/worker-deployment.yaml` | `reference/source/files/024__deploy_helm_scalebiz_templates_worker-deployment.yaml.md` | 62 | `c629978f631723b501a966a1ce6a93523e69e463cabcc3f898aa6b7ff6780820` |
| `deploy/helm/scalebiz/values-local.yaml` | `reference/source/files/025__deploy_helm_scalebiz_values-local.yaml.md` | 31 | `57b258020323a30f6efe792e38a713f60e44cda25a2e2426c87a55ddf6d18d3e` |
| `deploy/helm/scalebiz/values-production.yaml` | `reference/source/files/026__deploy_helm_scalebiz_values-production.yaml.md` | 52 | `a2327fa31cd1234e03da607ff69738b3d355e4c99f698ddcd7b07b32839d389e` |
| `deploy/helm/scalebiz/values.yaml` | `reference/source/files/027__deploy_helm_scalebiz_values.yaml.md` | 176 | `910b2f1793e78b97f0e2775b1d715f8848cdd871e0f28b41db0a7749af75bdf3` |
| `deploy/k8s/cluster-issuer-letsencrypt-prod.yaml` | `reference/source/files/028__deploy_k8s_cluster-issuer-letsencrypt-prod.yaml.md` | 15 | `ee76a5634e6e102c3a3b45d3660ad4477258404a7893ce9420d1c2bac8ee8c91` |
| `deploy/local/helm-delete-local.sh` | `reference/source/files/029__deploy_local_helm-delete-local.sh.md` | 8 | `6af74f952a15e6a37e2576afa2d3c80d2a99b4745f2e4925a94d4decea4feb9b` |
| `deploy/local/helm-deploy-local.sh` | `reference/source/files/030__deploy_local_helm-deploy-local.sh.md` | 83 | `120266a336154688c57c56b548b13d89170938d8366ad4efd39f52ed85f8f6cb` |
| `deploy/local/k3d-down.sh` | `reference/source/files/031__deploy_local_k3d-down.sh.md` | 12 | `02eab1596caf2eef2ab9089e5cb247b39210ae281be9e81fa9374125a37c28b9` |
| `deploy/local/k3d-up.sh` | `reference/source/files/032__deploy_local_k3d-up.sh.md` | 30 | `482c7d6c9ec5d9641cbd98f42107eae75fc3df8dbbeb3d7ba1eae3b3e88cfcb6` |
| `deploy/local/k3s-tunnel-down.sh` | `reference/source/files/033__deploy_local_k3s-tunnel-down.sh.md` | 32 | `d1750757a9d78229476b4897b63c1f98e689f3c5afbe66daaf4274389006f9e3` |
| `deploy/local/k3s-tunnel-up.sh` | `reference/source/files/034__deploy_local_k3s-tunnel-up.sh.md` | 83 | `8f6a002761f3291cb469c911157182da1d89b8e6dbd7effc4308bd2b09df4df4` |
| `deploy/local/local-stack.sh` | `reference/source/files/035__deploy_local_local-stack.sh.md` | 367 | `361769d08beaed0ed8a86f6a25936cae873e92498a02dc7e31d62917286559b9` |
| `deploy/nginx/frontend.conf` | `reference/source/files/036__deploy_nginx_frontend.conf.md` | 17 | `d4a491c8afffb142b57eb7fb9650959493b8079453a3106df5379e0f2921a2f7` |
| `deploy/README.md` | `reference/source/files/037__deploy_README.md.md` | 162 | `0617e9d5c44a62f045c8f337db4c1dcaf124064b83339700124f2f99533e8e7e` |
| `deploy/runbooks/vps-production.md` | `reference/source/files/038__deploy_runbooks_vps-production.md.md` | 98 | `2a1362301c65f7ac31432441bae37f3c67ba789d41a4ff076f1df2ac7be9fb63` |
| `deploy/scripts/create-k8s-secret.sh` | `reference/source/files/039__deploy_scripts_create-k8s-secret.sh.md` | 27 | `3df3feddfe122d141db81d45e4d87d2e77c5fb8724e9e5418127b06cba3ac0e6` |
| `deploy/scripts/create-meta-webhook-mtls-secret.sh` | `reference/source/files/040__deploy_scripts_create-meta-webhook-mtls-secret.sh.md` | 24 | `e9ba7c781334588feb748cd40a5a03d40474001d7cd7bee43eb616e4394b4244` |
| `deploy/scripts/deploy-production.sh` | `reference/source/files/041__deploy_scripts_deploy-production.sh.md` | 44 | `29b24848d3b5c6380bf4024ddadcf721cca192beabf739bbdf77a1578c527530` |
| `deploy/scripts/setup-cert-manager.sh` | `reference/source/files/042__deploy_scripts_setup-cert-manager.sh.md` | 45 | `2353e87ee97374b840745121a64d5a4312b45e7f08c0bb3135fdf86e12fb8b30` |
| `deploy/scripts/setup-k3s-single-node.sh` | `reference/source/files/043__deploy_scripts_setup-k3s-single-node.sh.md` | 21 | `f6582b66090c929feda0faed0f2bb43c618291b5560e0595dadf4166d90f33ff` |
| `deploy/vps/docker-compose.yml` | `reference/source/files/044__deploy_vps_docker-compose.yml.md` | 127 | `f8052c88b6c499133e584b50531ac6bbe858a09e9e9d2adc79025f989f04ed26` |
| `Dockerfile` | `reference/source/files/045__Dockerfile.md` | 28 | `06b0159c7044cb8df46e0481f10a63828d13a73c20eea04e46356f689e36a994` |
| `Informasi Produk.md` | `reference/source/files/046__Informasi Produk.md.md` | 61 | `cfdf9eb91904041fd4008921a4e7c702c70a9b245d0938c7e0d7186e72ff7167` |
| `package.json` | `reference/source/files/047__package.json.md` | 55 | `da5f1309cf778ea192a9a0c79c110758bf4ba0c0cf5217a2ec8ca19a0e422e10` |
| `run-backend.sh` | `reference/source/files/048__run-backend.sh.md` | 250 | `bc65e13f72bc899f960931d69c4941530e5a838fb2f4ccb7eec9e0f24d05b299` |
| `run-frontend.sh` | `reference/source/files/049__run-frontend.sh.md` | 126 | `5511633b74de0c34017e16be47e365a3513933738a6beff018e4b5b8283b70a9` |
| `tsconfig.json` | `reference/source/files/050__tsconfig.json.md` | 21 | `7e488c3d3a99a50897f34919a623e631b5c806dfe7581fed73aa3db1cf47f77a` |
