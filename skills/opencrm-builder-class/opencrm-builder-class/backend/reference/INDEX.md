# Backend Reference Index

This folder contains exact split backend source references generated from `/Users/triasjaya/Sites/opencrm/opencrm-app/apps/backend`.

## How OpenClaw Must Use This
1. Read `OPENCLAW.md` first.
2. Read this index and `backend/reference/BACKEND-SOURCE-MANIFEST.json` before implementing backend files.
3. Open the reference file that matches the target output path.
4. Recreate the generated app file under `$OPENCRM_APP` using the reference shape.
5. Preserve imports, config keys, API endpoints, localStorage/cookie keys, env variable names, and route behavior.
6. These reference files are documentation only. Do not copy them into runtime source paths.

## Summary
| Group | Files |
|---|---:|
| root | 6 |
| knowledge | 5 |
| prisma/migrations | 23 |
| prisma | 2 |
| scripts | 15 |
| src/core | 3 |
| src/lib | 15 |
| src/modules | 148 |
| src/plugins | 5 |
| src/routes | 1 |
| src/types | 2 |
| src/workers | 2 |
| test | 29 |

Total referenced files: 256

## Critical References
| Output file | Reference file |
|---|---|
| `apps/backend/package.json` | `backend/reference/files/008__package.json.md` |
| `apps/backend/Dockerfile` | `backend/reference/files/002__Dockerfile.md` |
| `apps/backend/prisma.config.ts` | `backend/reference/files/009__prisma.config.ts.md` |
| `apps/backend/prisma/schema.prisma` | `backend/reference/files/033__prisma_schema.prisma.md` |
| `apps/backend/prisma/seed.ts` | `backend/reference/files/034__prisma_seed.ts.md` |
| `apps/backend/prisma/migrations/20260506162000_set_byok_default_for_ai_settings/migration.sql` | `backend/reference/files/031__prisma_migrations_20260506162000_set_byok_default_for_ai_settings_migration.sql.md` |
| `apps/backend/prisma/migrations/20260506173000_add_baileys_sessions/migration.sql` | `backend/reference/files/032__prisma_migrations_20260506173000_add_baileys_sessions_migration.sql.md` |
| `apps/backend/src/index.ts` | `backend/reference/files/053__src_index.ts.md` |
| `apps/backend/src/auth.ts` | `backend/reference/files/051__src_auth.ts.md` |
| `apps/backend/src/modules/index.ts` | `backend/reference/files/150__src_modules_index.ts.md` |
| `apps/backend/src/modules/auth/index.ts` | `backend/reference/files/085__src_modules_auth_index.ts.md` |
| `apps/backend/src/modules/whatsapp/index.ts` | `backend/reference/files/213__src_modules_whatsapp_index.ts.md` |
| `apps/backend/src/modules/whatsapp/service.ts` | `backend/reference/files/215__src_modules_whatsapp_service.ts.md` |
| `apps/backend/src/modules/whatsapp/baileys-runtime.ts` | `backend/reference/files/209__src_modules_whatsapp_baileys-runtime.ts.md` |
| `apps/backend/src/modules/whatsapp/baileys-service-client.ts` | `backend/reference/files/210__src_modules_whatsapp_baileys-service-client.ts.md` |
| `apps/backend/src/modules/whatsapp/baileys-storage.ts` | `backend/reference/files/211__src_modules_whatsapp_baileys-storage.ts.md` |
| `apps/backend/src/modules/whatsapp/webhook-config.ts` | `backend/reference/files/216__src_modules_whatsapp_webhook-config.ts.md` |
| `apps/backend/src/modules/webhook/index.ts` | `backend/reference/files/201__src_modules_webhook_index.ts.md` |
| `apps/backend/src/workers/index.ts` | `backend/reference/files/226__src_workers_index.ts.md` |
| `apps/backend/test/baileys-storage.test.ts` | `backend/reference/files/232__test_baileys-storage.test.ts.md` |
| `apps/backend/test/whatsapp-service.baileys.test.ts` | `backend/reference/files/253__test_whatsapp-service.baileys.test.ts.md` |
| `apps/backend/test/whatsapp-webhook-config.test.ts` | `backend/reference/files/254__test_whatsapp-webhook-config.test.ts.md` |
| `apps/backend/test/workers-whatsapp-provider.test.ts` | `backend/reference/files/255__test_workers-whatsapp-provider.test.ts.md` |

## Full File Map
| Output file | Reference file | Lines | SHA-256 |
|---|---|---:|---|
| `apps/backend/codemap.md` | `backend/reference/files/001__codemap.md.md` | 14 | `6c8d3747333498d3b260ab62ff64679b84d247b866317e76538351c17debeb67` |
| `apps/backend/Dockerfile` | `backend/reference/files/002__Dockerfile.md` | 34 | `e8df3107ab0478324cc35026d79539bc4505ae530454bd1be4247160b1495571` |
| `apps/backend/knowledge/products-knowledge-base.md` | `backend/reference/files/003__knowledge_products-knowledge-base.md.md` | 1468 | `c71efd241e027b0d51cbe71d32119df11134e03838cd2a1ab1d3950ccba3011e` |
| `apps/backend/knowledge/treatment-catalog-source.md` | `backend/reference/files/004__knowledge_treatment-catalog-source.md.md` | 411 | `27fa5320ac5f27dcf6b6091631aaa7ac707d314165728f6b1f7da4d4ec679893` |
| `apps/backend/knowledge/treatment-products-commerce-no-variant.json` | `backend/reference/files/005__knowledge_treatment-products-commerce-no-variant.json.md` | 1599 | `b60913e7798af404f163d04778a331ff29aad9d6acf3fed714909bd7b0c9360a` |
| `apps/backend/knowledge/treatment-products.csv` | `backend/reference/files/006__knowledge_treatment-products.csv.md` | 71 | `1a63f55627d124d1ddcc970fde8461b5428b54e02f9c6756f04dc2339bdb5172` |
| `apps/backend/knowledge/treatment-products.json` | `backend/reference/files/007__knowledge_treatment-products.json.md` | 2150 | `81d879a53d41c31e4e53e816096be4e898b395ce4ebb30929f3013f2101d7fde` |
| `apps/backend/package.json` | `backend/reference/files/008__package.json.md` | 59 | `b3117587747af57580faad8696a3a54f36192b7b7792d336b7b1e2eb225467d4` |
| `apps/backend/prisma.config.ts` | `backend/reference/files/009__prisma.config.ts.md` | 14 | `3c232234e2be25c7ae39f5e6ba270114931f8f1fd91df0524056d6c0de6141e2` |
| `apps/backend/prisma/migrations/20260409122500_drop_chatbots_usage_mode/migration.sql` | `backend/reference/files/010__prisma_migrations_20260409122500_drop_chatbots_usage_mode_migration.sql.md` | 3 | `c5016eb5f1e0972c363db557480c1f47349fc3443223aef5ff8bfd229f3022bd` |
| `apps/backend/prisma/migrations/20260409131352_org_credits/migration.sql` | `backend/reference/files/011__prisma_migrations_20260409131352_org_credits_migration.sql.md` | 35 | `31eb55342384661da3a7ed1bd27a3dffbc53f36ed0d9940bf7cc6ab6467e6eec` |
| `apps/backend/prisma/migrations/20260409135000_add_chatbots_additional_settings/migration.sql` | `backend/reference/files/012__prisma_migrations_20260409135000_add_chatbots_additional_settings_migration.sql.md` | 4 | `ccb80610c73b1a5c4a6925e6f7e481dde7645d78587c0229022e7da192f8a7f4` |
| `apps/backend/prisma/migrations/20260409224000_business_webhooks_fields/migration.sql` | `backend/reference/files/013__prisma_migrations_20260409224000_business_webhooks_fields_migration.sql.md` | 57 | `4084c1288f888056aa10831123b8d804b3973c747a00fbe2c39a4928fc10df45` |
| `apps/backend/prisma/migrations/20260410113000_orders_feature/migration.sql` | `backend/reference/files/014__prisma_migrations_20260410113000_orders_feature_migration.sql.md` | 90 | `9c85478f5153293651c7220809052a1fa82d89e209e5c059085153739bc0c1ed` |
| `apps/backend/prisma/migrations/20260410143000_add_default_ticket_board_id_to_agent_settings/migration.sql` | `backend/reference/files/015__prisma_migrations_20260410143000_add_default_ticket_board_id_to_agent_settings_migration.sql.md` | 3 | `c411aca80615dfe471fc995cf41ed38cf62fe6aeb4d21b9aec90b7dcf88d8936` |
| `apps/backend/prisma/migrations/20260412123000_single_active_flow_per_app/migration.sql` | `backend/reference/files/016__prisma_migrations_20260412123000_single_active_flow_per_app_migration.sql.md` | 4 | `977f99e065a36ee269fe421d487eb92ce7839fe18bd0867c53b98f415446da1f` |
| `apps/backend/prisma/migrations/20260412161000_drop_single_active_flow_per_app_unique/migration.sql` | `backend/reference/files/017__prisma_migrations_20260412161000_drop_single_active_flow_per_app_unique_migration.sql.md` | 2 | `bf0e46a1f19d2a14223594223e37dc3f87ade71608de643a7409224672c5ef90` |
| `apps/backend/prisma/migrations/20260412173500_restore_single_active_flow_per_app_unique/migration.sql` | `backend/reference/files/018__prisma_migrations_20260412173500_restore_single_active_flow_per_app_unique_migration.sql.md` | 4 | `977f99e065a36ee269fe421d487eb92ce7839fe18bd0867c53b98f415446da1f` |
| `apps/backend/prisma/migrations/20260412190000_set_glm_5_1_as_default_model/migration.sql` | `backend/reference/files/019__prisma_migrations_20260412190000_set_glm_5_1_as_default_model_migration.sql.md` | 14 | `82498308e00f653a49b29c59392c5c8879bf799958ffac21b97f0a963b47f88f` |
| `apps/backend/prisma/migrations/20260414121500_ai_response_logs_and_knowledge_index_lifecycle/migration.sql` | `backend/reference/files/020__prisma_migrations_20260414121500_ai_response_logs_and_knowledge_index_lifecycle_migration.sql.md` | 53 | `498660b30361ecae2dd8c5f0fbb6644fcb97bd54c968ba04d7a5baa2bd86a5fb` |
| `apps/backend/prisma/migrations/20260414190500_set_gpt_4o_mini_as_default_model/migration.sql` | `backend/reference/files/021__prisma_migrations_20260414190500_set_gpt_4o_mini_as_default_model_migration.sql.md` | 14 | `bd822e411a683e3ed23e35f8f994ace7b59799a987d485f80d3b8a4434e597b9` |
| `apps/backend/prisma/migrations/20260420174000_commerce_journey_pakasir/migration.sql` | `backend/reference/files/022__prisma_migrations_20260420174000_commerce_journey_pakasir_migration.sql.md` | 123 | `febac411f998d4e3a0afbb16c8fb6357cb2ff87766d8b42cb15331a4156afaf5` |
| `apps/backend/prisma/migrations/20260420193000_advanced_knowledge_base_rag/migration.sql` | `backend/reference/files/023__prisma_migrations_20260420193000_advanced_knowledge_base_rag_migration.sql.md` | 246 | `e482cc01cfd4a0c3b9c61ac72dc4d6b193f5ad0860ba47250973272762f93598` |
| `apps/backend/prisma/migrations/20260420220500_handover_requests/migration.sql` | `backend/reference/files/024__prisma_migrations_20260420220500_handover_requests_migration.sql.md` | 40 | `3a98924540c86fc117ee46c143421744d2745440b371ac3c0d956556abcf0551` |
| `apps/backend/prisma/migrations/20260421091500_commerce_product_images/migration.sql` | `backend/reference/files/025__prisma_migrations_20260421091500_commerce_product_images_migration.sql.md` | 6 | `551bbc3507fbda95c6053d60f15cd922484fa5334da17148cd365a6375c33c98` |
| `apps/backend/prisma/migrations/20260421113000_disconnect_all_whatsapp_and_enforce_unique_channel_assignment/migration.sql` | `backend/reference/files/026__prisma_migrations_20260421113000_disconnect_all_whatsapp_and_enforce_unique_channel_assignment_migration.sql.md` | 21 | `f00e09a80a7120d6e492da5609ad690d647c4855d0fd64cb3ecb6c2bb9b306ea` |
| `apps/backend/prisma/migrations/20260421124500_ai_playground_dynamic/migration.sql` | `backend/reference/files/027__prisma_migrations_20260421124500_ai_playground_dynamic_migration.sql.md` | 136 | `077cda7ee827ed854de421ca018497f7576fc592dab92069fba936e837834e1b` |
| `apps/backend/prisma/migrations/20260421143000_ai_playground_routing_rules/migration.sql` | `backend/reference/files/028__prisma_migrations_20260421143000_ai_playground_routing_rules_migration.sql.md` | 3 | `150936b8c291cfd08fce7e2573d626d1050e4b4d1b9000a8a3700dd767625073` |
| `apps/backend/prisma/migrations/20260421180000_workflow_decision_engine/migration.sql` | `backend/reference/files/029__prisma_migrations_20260421180000_workflow_decision_engine_migration.sql.md` | 74 | `d4ef8ff7f22b29dafe0d8919ae515e83e0b56954e1d047656966b4e24ad3c944` |
| `apps/backend/prisma/migrations/20260424163000_customer_level_settings/migration.sql` | `backend/reference/files/030__prisma_migrations_20260424163000_customer_level_settings_migration.sql.md` | 15 | `f83e0e5920f1f1520e289abe02c92fb6662b77fe13647f7164e4bb4948cd22c9` |
| `apps/backend/prisma/migrations/20260506162000_set_byok_default_for_ai_settings/migration.sql` | `backend/reference/files/031__prisma_migrations_20260506162000_set_byok_default_for_ai_settings_migration.sql.md` | 3 | `8f4b46eae58dd061df13965e524b91403e611ae9deb0e13de187619a12d5b949` |
| `apps/backend/prisma/migrations/20260506173000_add_baileys_sessions/migration.sql` | `backend/reference/files/032__prisma_migrations_20260506173000_add_baileys_sessions_migration.sql.md` | 25 | `41927106dc53afa1f2cc15271659c9e8cdf685c7731f7adf07dee6f7913114dc` |
| `apps/backend/prisma/schema.prisma` | `backend/reference/files/033__prisma_schema.prisma.md` | 2304 | `e1d81ac0fd12323bfb6afee3066a85a4166348072f23ca53238900fd859464ee` |
| `apps/backend/prisma/seed.ts` | `backend/reference/files/034__prisma_seed.ts.md` | 147 | `684d85302225fdb2f4442ceb0761f81150e4eeeeb373a4da3f18529ee21da65d` |
| `apps/backend/safe_query_script.ts` | `backend/reference/files/035__safe_query_script.ts.md` | 44 | `b365e90e1efa5e0a74ee5ee11b8ad9fa697671b850cee9a8cec53be343aea71c` |
| `apps/backend/scripts/apply-escalation-fixes.ts` | `backend/reference/files/036__scripts_apply-escalation-fixes.ts.md` | 82 | `3f32f1ada41325003410f7627fa7519d9c62a318ad9075942c55edd4d96b4f85` |
| `apps/backend/scripts/audit-escalation-workflow.ts` | `backend/reference/files/037__scripts_audit-escalation-workflow.ts.md` | 635 | `997e89526e43323928a1e81301dcce378daceabe3a8220b19164b211b04a2478` |
| `apps/backend/scripts/convert-treatment-catalog-to-products.ts` | `backend/reference/files/038__scripts_convert-treatment-catalog-to-products.ts.md` | 492 | `7f36559af7e33fa029a658a00576444e410300df2d138502f6711c9b2806d687` |
| `apps/backend/scripts/e2e-escalation-smoke.ts` | `backend/reference/files/039__scripts_e2e-escalation-smoke.ts.md` | 313 | `4567f597c95e09b6bad13e114fa63f94d2928c6420c5374e93d2f22185a84282` |
| `apps/backend/scripts/generate-products-knowledge-md.ts` | `backend/reference/files/040__scripts_generate-products-knowledge-md.ts.md` | 307 | `5b8029043fca49050d51c3ba994b35ecd392c005c12ef887407c9a995c20ae5b` |
| `apps/backend/scripts/import-flows.ts` | `backend/reference/files/041__scripts_import-flows.ts.md` | 348 | `28cbbf9153908da478afee81e9b3a739e4950bec7503b048ef531f207059e7e2` |
| `apps/backend/scripts/migrate-to-orgs.ts` | `backend/reference/files/042__scripts_migrate-to-orgs.ts.md` | 146 | `5ab6085be421d53d1ce133a8ca63d3206a162578cdf6ffb17b5299560a6b6f9c` |
| `apps/backend/scripts/normalize-human-end-json-shape.ts` | `backend/reference/files/043__scripts_normalize-human-end-json-shape.ts.md` | 307 | `3873924ecf24dd6d8881741936a82f76f99890d4b57491e5cf0700f251a1279e` |
| `apps/backend/scripts/recover-chatbot-followups.ts` | `backend/reference/files/044__scripts_recover-chatbot-followups.ts.md` | 220 | `aef9b7deaaa039c03256a5fb8e13c61a21171b77aa68689aa47759b256fa45ce` |
| `apps/backend/scripts/remap-flow-label-ids.ts` | `backend/reference/files/045__scripts_remap-flow-label-ids.ts.md` | 106 | `2cea47c2d3f6387e8d564d9ebd2adf4ae604b3c8bf0ec2689149c6fd316c59d2` |
| `apps/backend/scripts/seed-electronics-catalog.ts` | `backend/reference/files/046__scripts_seed-electronics-catalog.ts.md` | 594 | `3e022efd438e8f033ac68bd7913283945bc99a892b509c0a03ad794a49da4ce6` |
| `apps/backend/scripts/seed-treatment-catalog.ts` | `backend/reference/files/047__scripts_seed-treatment-catalog.ts.md` | 403 | `347fef006cd6417c0044642887f8a3913779f5948b5d760a9521eddf3fb23665` |
| `apps/backend/scripts/test-n8n-embed.ts` | `backend/reference/files/048__scripts_test-n8n-embed.ts.md` | 122 | `3acd498acd5745cfcf283b22e75bb203063584a905889b03ecde46b8dd9da04c` |
| `apps/backend/scripts/tmp-check-ipl-assets.mjs` | `backend/reference/files/049__scripts_tmp-check-ipl-assets.mjs.md` | 51 | `d9e31cd49fe551571a9bd103b073aed937a52ccfc93a091a28a21b851f4818e2` |
| `apps/backend/scripts/verify-ai-telemetry.ts` | `backend/reference/files/050__scripts_verify-ai-telemetry.ts.md` | 390 | `bfbe6f5f0a89fd49912720c4bd8e9947835242c738bf7bdfacedbf9c45f19fcb` |
| `apps/backend/src/auth.ts` | `backend/reference/files/051__src_auth.ts.md` | 123 | `a19b25225769f86771c3a71db4ded368f6b7c92810583ddae5e7d0492084a6a5` |
| `apps/backend/src/codemap.md` | `backend/reference/files/052__src_codemap.md.md` | 14 | `1c38d7df0e91bb132f5fac2d44da1d2bef58ffd67d7fa762b01eb5d8a9ccf46f` |
| `apps/backend/src/index.ts` | `backend/reference/files/053__src_index.ts.md` | 344 | `159f4101b08d0845d66c6a3b9e11d7c6d44e6254150a829611803c24b662a085` |
| `apps/backend/src/lib/agent-channel-access.ts` | `backend/reference/files/054__src_lib_agent-channel-access.ts.md` | 60 | `c98db607a14f34eebbe924026492c12466bf2f4f73ecf920d47d525e2ab9ec4e` |
| `apps/backend/src/lib/better-auth-credentials.ts` | `backend/reference/files/055__src_lib_better-auth-credentials.ts.md` | 56 | `f209f3dd5cb8afb6bd2c3bd7cdec42d47044fcd0ade8263e58a5ec4002d7e9c2` |
| `apps/backend/src/lib/codemap.md` | `backend/reference/files/056__src_lib_codemap.md.md` | 14 | `6a2d353447d4fc4ce1749759f8cfb82599306a43284d1731af63c56fcc1ea742` |
| `apps/backend/src/lib/meta-api.ts` | `backend/reference/files/057__src_lib_meta-api.ts.md` | 145 | `a11d730c772f0ef2784771354eb9bd243207d0c39af6a8de4e046e4b839e92d4` |
| `apps/backend/src/lib/organization-app.ts` | `backend/reference/files/058__src_lib_organization-app.ts.md` | 177 | `667684992b3d8a24e9fc9415389d540f17d2b5f2b794aecb270b42394dc6bf9d` |
| `apps/backend/src/lib/organization-membership.ts` | `backend/reference/files/059__src_lib_organization-membership.ts.md` | 79 | `4e5f0a7ba3f8797eb39152253c2e69e669e22f73333b1a302d7cbc7994e08c9a` |
| `apps/backend/src/lib/prisma.ts` | `backend/reference/files/060__src_lib_prisma.ts.md` | 28 | `57f83b5c60208b506af0279f1c0ab11113dc73cadd4405f9e3c71fca32a759cb` |
| `apps/backend/src/lib/queue.ts` | `backend/reference/files/061__src_lib_queue.ts.md` | 50 | `02575707582b827bf74d526a047e6d05ba838680326318c50a26a009cacce159` |
| `apps/backend/src/lib/realtime-emitter.ts` | `backend/reference/files/062__src_lib_realtime-emitter.ts.md` | 40 | `2d3385bfa104dcfddc4e55b25f31593af9260296e3a5de0e3362e57d6bd8068f` |
| `apps/backend/src/lib/realtime.ts` | `backend/reference/files/063__src_lib_realtime.ts.md` | 39 | `ed3cff5ce491a647ebcc6c79c97a6079c791a6c5342bcf8fbc30e4c7fbc2f8c5` |
| `apps/backend/src/lib/redis.ts` | `backend/reference/files/064__src_lib_redis.ts.md` | 10 | `34bb99339a640c09b6d0af9458ad4fabfd67ddc2fd498bc75c07a6ba2766c8bb` |
| `apps/backend/src/lib/s3.ts` | `backend/reference/files/065__src_lib_s3.ts.md` | 127 | `904090fc01549708925f5a842b10a57b613276f39762a47f0604afd9221cc171` |
| `apps/backend/src/lib/seed.ts` | `backend/reference/files/066__src_lib_seed.ts.md` | 27 | `cc705aba64f5a50894fe2761b48dfe6fb51d1c5969f775d6178213a15acc2ba2` |
| `apps/backend/src/lib/tiktok-api.ts` | `backend/reference/files/067__src_lib_tiktok-api.ts.md` | 121 | `f2b49a5e6023bce65bef15ce0634b134137669c4f2dd4e05bea15ffee6a3b37d` |
| `apps/backend/src/lib/utils.ts` | `backend/reference/files/068__src_lib_utils.ts.md` | 41 | `24a0c1d3c7ff995cc2f7ba6c20cfad47572ae83d155052e857eb21fc6a86e0b9` |
| `apps/backend/src/modules/agent-settings/codemap.md` | `backend/reference/files/069__src_modules_agent-settings_codemap.md.md` | 20 | `a0e1700f991982de124f8273839acb5fe646fb50a7539d4ac5f0dde8ecbc9d79` |
| `apps/backend/src/modules/agent-settings/index.ts` | `backend/reference/files/070__src_modules_agent-settings_index.ts.md` | 43 | `4bfaa0d8c9757d5f6e13deffa9905600ffe5c01cd08c41ee8e92ea4ce5f2c50f` |
| `apps/backend/src/modules/agent-settings/model.ts` | `backend/reference/files/071__src_modules_agent-settings_model.ts.md` | 42 | `02d9f451ba6cceab9435e66f08d7e43a5d2971824cbe0bda761ac07777216365` |
| `apps/backend/src/modules/agent-settings/service.ts` | `backend/reference/files/072__src_modules_agent-settings_service.ts.md` | 217 | `0728d851a404abfb6f24b05b8a18729404bae545a1b837883ebc8602028a60a8` |
| `apps/backend/src/modules/agent/codemap.md` | `backend/reference/files/073__src_modules_agent_codemap.md.md` | 20 | `cd8ce38fb249ad0b2b27c10c8e09b444baeac4785ae97cb03d6bc9f95de8a3ce` |
| `apps/backend/src/modules/agent/index.ts` | `backend/reference/files/074__src_modules_agent_index.ts.md` | 230 | `d48262c4c2ba879d11fefa5ba0ebd6bd5223dee8a2d817e9d206050817549115` |
| `apps/backend/src/modules/agent/model.ts` | `backend/reference/files/075__src_modules_agent_model.ts.md` | 48 | `984be443cba788a3221dadeb0a2460a738fc230364ab073f654d8d3ca454e85a` |
| `apps/backend/src/modules/agent/service.ts` | `backend/reference/files/076__src_modules_agent_service.ts.md` | 505 | `32596e56e8e72a68868ee0bb9baba0eb50e6a3cb8918e9153dbc4af4952ae42f` |
| `apps/backend/src/modules/ai/codemap.md` | `backend/reference/files/077__src_modules_ai_codemap.md.md` | 14 | `af3e3622e2b3542d33a5725f80075a103692da0b0bffc3e7d6a7e5e9faf76801` |
| `apps/backend/src/modules/ai/index.ts` | `backend/reference/files/078__src_modules_ai_index.ts.md` | 481 | `d04eaa2248966d9b9c1290015aa2f1fb1ababe8b01447057b0c599df40a1df29` |
| `apps/backend/src/modules/ai/model.ts` | `backend/reference/files/079__src_modules_ai_model.ts.md` | 219 | `27f6fd9ec0da2cd44a497ee1c4cf912015f2c689b7e3bee5cc450e86821dc074` |
| `apps/backend/src/modules/ai/service.ts` | `backend/reference/files/080__src_modules_ai_service.ts.md` | 5882 | `9ccfa42a4e40bf2d9cbc7841945b5c1125f099ed1cc723d07cc6fa7d66f9d005` |
| `apps/backend/src/modules/api-tools/codemap.md` | `backend/reference/files/081__src_modules_api-tools_codemap.md.md` | 20 | `31fd237260cd5f4df8da1c1cf08e75dc55241456ceddc8cfcc7c7ca541a16ce3` |
| `apps/backend/src/modules/api-tools/index.ts` | `backend/reference/files/082__src_modules_api-tools_index.ts.md` | 304 | `dad36dc7b3406046da1d1198d45c139f4b27ea8dd9c8b93f8017d5e1f0a01e0c` |
| `apps/backend/src/modules/api-tools/service.ts` | `backend/reference/files/083__src_modules_api-tools_service.ts.md` | 329 | `419d64fb87fe1b9555e54487a91d6a8faace4b607b45f70306051e61c1d0b402` |
| `apps/backend/src/modules/auth/codemap.md` | `backend/reference/files/084__src_modules_auth_codemap.md.md` | 14 | `f376f2b70e43878ff114259b00faf2531db29007f1628dda15c83ee0eff47a75` |
| `apps/backend/src/modules/auth/index.ts` | `backend/reference/files/085__src_modules_auth_index.ts.md` | 619 | `0c4df21a6d2c82f08d62622a614079c31b91689f8a9618ee1bfa6b79b4d8835d` |
| `apps/backend/src/modules/broadcast/codemap.md` | `backend/reference/files/086__src_modules_broadcast_codemap.md.md` | 20 | `9fb90aa474ed7a5caf183f403d5f0e4c8c1d76b035a23cfec2db4d00a97a833f` |
| `apps/backend/src/modules/broadcast/index.ts` | `backend/reference/files/087__src_modules_broadcast_index.ts.md` | 183 | `b50bc03081be1615882b817f2a0e3518f5b6860652414f9e992a002eafe9902f` |
| `apps/backend/src/modules/broadcast/model.ts` | `backend/reference/files/088__src_modules_broadcast_model.ts.md` | 33 | `33932d7941e6ae9ba98b7008791ae53e2adf02b35d2b27b46eb96ddc1f0a6e8e` |
| `apps/backend/src/modules/broadcast/service.ts` | `backend/reference/files/089__src_modules_broadcast_service.ts.md` | 898 | `06c10fb94f1bfda8048468124becd4c92a5e4675fd0b440bf647d03f016aa50f` |
| `apps/backend/src/modules/business-webhooks/codemap.md` | `backend/reference/files/090__src_modules_business-webhooks_codemap.md.md` | 20 | `306e8276901b53e91314cf2a3e9526937f0e6c38145f1c3fbd4a3ba63cdb3774` |
| `apps/backend/src/modules/business-webhooks/constants.ts` | `backend/reference/files/091__src_modules_business-webhooks_constants.ts.md` | 21 | `0f3ea633d78d668939833de4303c79ed4fd8a5ea9c86fde774cd8df77b41316a` |
| `apps/backend/src/modules/business-webhooks/dispatch-service.ts` | `backend/reference/files/092__src_modules_business-webhooks_dispatch-service.ts.md` | 362 | `d892273b57d3ecaea22a92e2a6b7d111ad85e90b6cffaeb03cc10a945fd235bd` |
| `apps/backend/src/modules/business-webhooks/index.ts` | `backend/reference/files/093__src_modules_business-webhooks_index.ts.md` | 169 | `74323f5ebdb935e41eb686f996f94b1f02a3a00b09ba02cc3fd3ce45001af9ed` |
| `apps/backend/src/modules/business-webhooks/message-event-formatter.ts` | `backend/reference/files/094__src_modules_business-webhooks_message-event-formatter.ts.md` | 522 | `320bfe91919d6298c5101d9af4dc452b6cd656362d8d2897f5677c81a369cb7b` |
| `apps/backend/src/modules/business-webhooks/service.ts` | `backend/reference/files/095__src_modules_business-webhooks_service.ts.md` | 541 | `e4e95d827e2784a87dfce341c56b36a10c90783f4baaaf0478c212e567e586b5` |
| `apps/backend/src/modules/canned-response/codemap.md` | `backend/reference/files/096__src_modules_canned-response_codemap.md.md` | 20 | `4877f5064d9180e013d7b5fe36d5fd3a00d383cbca1a68a04eac93efdefee880` |
| `apps/backend/src/modules/canned-response/index.ts` | `backend/reference/files/097__src_modules_canned-response_index.ts.md` | 49 | `b68303afeb2b7f4f73da732b86c8694184cf0cb03492941e3080c826658b26e7` |
| `apps/backend/src/modules/canned-response/model.ts` | `backend/reference/files/098__src_modules_canned-response_model.ts.md` | 19 | `f2242531d0af60b6e7e8d8923a632e1491e4ae4f35c4b305e5d65bb843accca4` |
| `apps/backend/src/modules/canned-response/service.ts` | `backend/reference/files/099__src_modules_canned-response_service.ts.md` | 26 | `89daa3d2ab08a816d7d609dc8ee887d947a1087d44d5bbef5d0ca1602d32fe94` |
| `apps/backend/src/modules/chatbot/codemap.md` | `backend/reference/files/100__src_modules_chatbot_codemap.md.md` | 20 | `2ffdd6ea0ba39d9b66c8523b5663078fa1067bff0796bf6bc457e73a28183069` |
| `apps/backend/src/modules/chatbot/followup-service.ts` | `backend/reference/files/101__src_modules_chatbot_followup-service.ts.md` | 2063 | `dcece988b58e85b82dcfaded6b8e6bc1fe2058a605115377f85f2602d2b419e0` |
| `apps/backend/src/modules/chatbot/index.ts` | `backend/reference/files/102__src_modules_chatbot_index.ts.md` | 504 | `50c6b8e983e3288fa17a29d2774d0775646d6e1da88baa2c63c50ca1c41f2d80` |
| `apps/backend/src/modules/chatbot/model.ts` | `backend/reference/files/103__src_modules_chatbot_model.ts.md` | 93 | `b27683faba49913f12c35be7ca361177dbca5acffe7b65329c03382bb5d04452` |
| `apps/backend/src/modules/chatbot/response-log-service.ts` | `backend/reference/files/104__src_modules_chatbot_response-log-service.ts.md` | 689 | `fafd8d02bb2a20e1a8a5bf7887e8b030d6cf89527f1e2d5a5b3c7c358a64ce37` |
| `apps/backend/src/modules/chatbot/service.ts` | `backend/reference/files/105__src_modules_chatbot_service.ts.md` | 487 | `6b13eae5a76ed53d7cbb572a638e865b0d8874902caf17d9ba52aa8d1dc2d731` |
| `apps/backend/src/modules/chatbot/simulation-service.ts` | `backend/reference/files/106__src_modules_chatbot_simulation-service.ts.md` | 6618 | `7145ce371a8afa8e76e1d9f958bfbc022c868d697ff13acf15e9e2c69cacc417` |
| `apps/backend/src/modules/codemap.md` | `backend/reference/files/107__src_modules_codemap.md.md` | 14 | `d4131c23e237cd9e8912c826bdd9dcc1e87dfe59c3d3f51e3c6481ed56b65b4b` |
| `apps/backend/src/modules/commerce/codemap.md` | `backend/reference/files/108__src_modules_commerce_codemap.md.md` | 20 | `f6562b479da733517b0a464ba239f30653b525646a10fee0782cb5984498fc78` |
| `apps/backend/src/modules/commerce/index.ts` | `backend/reference/files/109__src_modules_commerce_index.ts.md` | 519 | `5f6b844e090eb0da8f6d9bec5b7da1bd957407dcf117bddc947821f64b1dda64` |
| `apps/backend/src/modules/commerce/pakasir-client.ts` | `backend/reference/files/110__src_modules_commerce_pakasir-client.ts.md` | 479 | `a73fd57dc5b15a31eeb8e8ec84feec3faff1912c32d8f2e3da1468e6b999689d` |
| `apps/backend/src/modules/commerce/service.ts` | `backend/reference/files/111__src_modules_commerce_service.ts.md` | 5100 | `62cf2fc4db6096333c9340801dc73ac444580cfa67c84ec7df61a1b2ca88f60e` |
| `apps/backend/src/modules/contact/codemap.md` | `backend/reference/files/112__src_modules_contact_codemap.md.md` | 20 | `05b59a349e38fcad0cf89cc7e25bdcd6c2615a7f0962a26c416c4a7ed9064549` |
| `apps/backend/src/modules/contact/index.ts` | `backend/reference/files/113__src_modules_contact_index.ts.md` | 369 | `c9a7c6fefa48e504d96532bb03113da118d904d29846f22b738117bba5fdc7bc` |
| `apps/backend/src/modules/contact/model.ts` | `backend/reference/files/114__src_modules_contact_model.ts.md` | 51 | `c2edb152c3701068bc50ad27ff803df1d8ec8c2da1c804af8b9f324ac99f938a` |
| `apps/backend/src/modules/contact/service.ts` | `backend/reference/files/115__src_modules_contact_service.ts.md` | 735 | `b782e3889c81ed009102f431018493be8c71c4724bceb7c217fed0bfad55fd15` |
| `apps/backend/src/modules/conversation/ai-analytics.ts` | `backend/reference/files/116__src_modules_conversation_ai-analytics.ts.md` | 226 | `5736e5882426f5e031d6541a73c4d74425ebe206de472c0b6606099822407e35` |
| `apps/backend/src/modules/conversation/bulk-service.ts` | `backend/reference/files/117__src_modules_conversation_bulk-service.ts.md` | 491 | `8c4af989a25be6d21991c297d245ba4c84348d513a4708ee53ae85b7e2f57eac` |
| `apps/backend/src/modules/conversation/codemap.md` | `backend/reference/files/118__src_modules_conversation_codemap.md.md` | 14 | `a85f54eba74e459ca444a7c351375b5597453ce1e3ab49b88ec8fdf7d7adb306` |
| `apps/backend/src/modules/conversation/index.ts` | `backend/reference/files/119__src_modules_conversation_index.ts.md` | 895 | `e3f81ff1c6244c0fcdfd85f6949532388b9178318e459472432047439d494765` |
| `apps/backend/src/modules/conversation/model.ts` | `backend/reference/files/120__src_modules_conversation_model.ts.md` | 87 | `33eb28b8ae4776cd18c4122d0646fa7e3d8a2ca9fdecfb997705b33b42986587` |
| `apps/backend/src/modules/conversation/note-service.ts` | `backend/reference/files/121__src_modules_conversation_note-service.ts.md` | 119 | `128a11a6a252791bbb55a6dd6d3c4fa406f7d69bef4e3e4c265e68c91dfc9938` |
| `apps/backend/src/modules/conversation/service.ts` | `backend/reference/files/122__src_modules_conversation_service.ts.md` | 1332 | `3a127d56ae3f762780e752922e6dc624f9f92f599eede5dc8c8b80d8d519b8d4` |
| `apps/backend/src/modules/crm/codemap.md` | `backend/reference/files/123__src_modules_crm_codemap.md.md` | 20 | `edc454796eb070c32adee55e7fc4acbfb0591a29e067c232d192c5523139358c` |
| `apps/backend/src/modules/crm/index.ts` | `backend/reference/files/124__src_modules_crm_index.ts.md` | 74 | `887dfb752d605862e007e80c285df2452b6a282ce04fec890847feea3749a4b2` |
| `apps/backend/src/modules/crm/model.ts` | `backend/reference/files/125__src_modules_crm_model.ts.md` | 56 | `dea97a700d25dc0c95dbcb30c99bf429e04975b3d6ca2acc268070179d8d0995` |
| `apps/backend/src/modules/crm/service.ts` | `backend/reference/files/126__src_modules_crm_service.ts.md` | 196 | `1b9fa80357fd553cf6a9dae374197089db09c601e1ca64c5811dbbd320314165` |
| `apps/backend/src/modules/customer/codemap.md` | `backend/reference/files/127__src_modules_customer_codemap.md.md` | 14 | `9bde49151a9b123d7fc00dbae41c9744dbcaecb2af8975850e27c80ac1f6967b` |
| `apps/backend/src/modules/customer/index.ts` | `backend/reference/files/128__src_modules_customer_index.ts.md` | 231 | `5de98d4d273c8d030031e0c896e46d44727b0074e78b01e3b187abe60d41daee` |
| `apps/backend/src/modules/customer/service.ts` | `backend/reference/files/129__src_modules_customer_service.ts.md` | 1256 | `77cfd480279cd28cec8fd1b1bb68671fc4c24bfad35eb40907351914199145a1` |
| `apps/backend/src/modules/developer-keys/codemap.md` | `backend/reference/files/130__src_modules_developer-keys_codemap.md.md` | 20 | `8b6425396eac4ac46a4e510e6ca34e87f785232e241fe57c440572c0abc6b5e8` |
| `apps/backend/src/modules/developer-keys/index.ts` | `backend/reference/files/131__src_modules_developer-keys_index.ts.md` | 141 | `9a6ae24fb70ac35a883c0e8dfeed65fd31ff002ead305afd8ba43b6c51276c49` |
| `apps/backend/src/modules/developer-keys/service.ts` | `backend/reference/files/132__src_modules_developer-keys_service.ts.md` | 677 | `fe3ac9b6327b79c4fce5db6b99475d571665500fd2dce4013b86493414702199` |
| `apps/backend/src/modules/flow/codemap.md` | `backend/reference/files/133__src_modules_flow_codemap.md.md` | 14 | `80148e54722c8f799b69598623ef162410fb5ce14fcfbf116723e17aa50ba6ab` |
| `apps/backend/src/modules/flow/decision-engine-service.ts` | `backend/reference/files/134__src_modules_flow_decision-engine-service.ts.md` | 2285 | `82089139f6550b169eba144b97bfd5fda8cb6f2f57bf6075a80d64767e73d324` |
| `apps/backend/src/modules/flow/index.ts` | `backend/reference/files/135__src_modules_flow_index.ts.md` | 326 | `74ea065374cc1cb301f466765e7b289e27ed4125eb678ba1764a60c95ecf5f70` |
| `apps/backend/src/modules/flow/model.ts` | `backend/reference/files/136__src_modules_flow_model.ts.md` | 44 | `ea6e353a45982a3be7d52f070c6b4b14eec83c909a618a126cedfd494f30f313` |
| `apps/backend/src/modules/flow/runtime-service.ts` | `backend/reference/files/137__src_modules_flow_runtime-service.ts.md` | 7207 | `c3a2dbf26d38bb4451a8e2d2bfd9a5f64c389307726c259d3d303e5d672b81b5` |
| `apps/backend/src/modules/flow/service.ts` | `backend/reference/files/138__src_modules_flow_service.ts.md` | 960 | `0a39a2537bc2bc08d4bafceeeaf20691c1204bcedd8463c99568f0bd0068e977` |
| `apps/backend/src/modules/form/codemap.md` | `backend/reference/files/139__src_modules_form_codemap.md.md` | 20 | `7971c2112611c5a61022cfdc60e5fd1a17d5f1e5052e1d490d0962d6e28ecf24` |
| `apps/backend/src/modules/form/index.ts` | `backend/reference/files/140__src_modules_form_index.ts.md` | 58 | `a5603ff207b6d201d89f1c20b1af78dfa6a9fd8945681e8c8c776f92ebe23e86` |
| `apps/backend/src/modules/form/model.ts` | `backend/reference/files/141__src_modules_form_model.ts.md` | 50 | `816e8f6d4c687cff3735910d23d491b87aeeef4fe5d29653ca03b4d9f18d6a4b` |
| `apps/backend/src/modules/form/service.ts` | `backend/reference/files/142__src_modules_form_service.ts.md` | 101 | `1d1477b5b5d2f01a4ad273f5d5fc91a663099727089031d60b40015323a87a61` |
| `apps/backend/src/modules/handover/codemap.md` | `backend/reference/files/143__src_modules_handover_codemap.md.md` | 20 | `99a4af29a4bd943a78cf6acea59dbc026e2565467b45dde979a19408cadbda68` |
| `apps/backend/src/modules/handover/index.ts` | `backend/reference/files/144__src_modules_handover_index.ts.md` | 268 | `f43a55a70706a814e05fa00e0095a1f28ec6fb5546702ecf3e0ffde3cd14aa26` |
| `apps/backend/src/modules/handover/service.ts` | `backend/reference/files/145__src_modules_handover_service.ts.md` | 1388 | `63bb8227e3bdeab87f98fd7db75c4255c6f625eef17a4f91ca4073b76c46d54c` |
| `apps/backend/src/modules/inbox/codemap.md` | `backend/reference/files/146__src_modules_inbox_codemap.md.md` | 20 | `75f62fceb0fa7953794f7ef5f970ef6a6597516965f0c0972d0f61872543fa74` |
| `apps/backend/src/modules/inbox/index.ts` | `backend/reference/files/147__src_modules_inbox_index.ts.md` | 87 | `e51bcc5a8f150548a03957ae88d4691e7abb33639aca955e0a5c49c3fbfb6059` |
| `apps/backend/src/modules/inbox/model.ts` | `backend/reference/files/148__src_modules_inbox_model.ts.md` | 37 | `6a7227b340247ca3edec9fea9abd72f0fb8e3190f809a9a649dcf67623b2c407` |
| `apps/backend/src/modules/inbox/service.ts` | `backend/reference/files/149__src_modules_inbox_service.ts.md` | 97 | `8ca50238cb7121171f5c4f28548086b6cb19f64027f8cc7718a7392eda2fc9e2` |
| `apps/backend/src/modules/index.ts` | `backend/reference/files/150__src_modules_index.ts.md` | 37 | `a9a5840df8722a3b5fe55047c8d46e3afd6456f0fe651c0baeff711ded1769b8` |
| `apps/backend/src/modules/instagram/codemap.md` | `backend/reference/files/151__src_modules_instagram_codemap.md.md` | 20 | `8d237b87ad87d6c6577c8176e2ba9ffe84b075021dafb09994e2a352868098ea` |
| `apps/backend/src/modules/instagram/index.ts` | `backend/reference/files/152__src_modules_instagram_index.ts.md` | 249 | `70c25bdfa2fbd42425ee0c99ffc931b2300c2a2d7764f121203666227449279f` |
| `apps/backend/src/modules/instagram/model.ts` | `backend/reference/files/153__src_modules_instagram_model.ts.md` | 22 | `da06d55b26adadd67371b7c5b048d69bb454919d4dd973bcee88dbb374c9c7ea` |
| `apps/backend/src/modules/instagram/service.ts` | `backend/reference/files/154__src_modules_instagram_service.ts.md` | 319 | `e6a12a66db5216c8d57b5227d6c95e64f237ab3fd53794ac8382de239463d7ec` |
| `apps/backend/src/modules/knowledge/codemap.md` | `backend/reference/files/155__src_modules_knowledge_codemap.md.md` | 14 | `dfdf95136da5f060f6e38cc7d7bd9b7f5fd706a3ea00e5cf3387716a656c1262` |
| `apps/backend/src/modules/knowledge/extraction-service.ts` | `backend/reference/files/156__src_modules_knowledge_extraction-service.ts.md` | 1066 | `3f8b10eef9c80c19ef678c56bdb31bf236686d76d6bdbbe80c4c3c077334d9ae` |
| `apps/backend/src/modules/knowledge/index.ts` | `backend/reference/files/157__src_modules_knowledge_index.ts.md` | 627 | `713c1d990b58c4b3bafa1ec2af245c2671f48a3e5db1d48367ab2bb6babf55f7` |
| `apps/backend/src/modules/knowledge/indexing-service.ts` | `backend/reference/files/158__src_modules_knowledge_indexing-service.ts.md` | 1145 | `94f8b256a0a184eb5b1eecadf84cebc6febc40c9b4ce980ed88827315ab9437d` |
| `apps/backend/src/modules/knowledge/model.ts` | `backend/reference/files/159__src_modules_knowledge_model.ts.md` | 59 | `e5c012cbe888cceb17e3a67078b21d504e439a2a220466497118bc19b5a26af7` |
| `apps/backend/src/modules/knowledge/service.ts` | `backend/reference/files/160__src_modules_knowledge_service.ts.md` | 1856 | `ac7d08e732bed83c00b8aae41cb5a65179f55b46628852b02324e6766b821b05` |
| `apps/backend/src/modules/label/codemap.md` | `backend/reference/files/161__src_modules_label_codemap.md.md` | 20 | `aaf9311d645012bcd057ab516ff8968b0f021512ed366bf45bfedacb1c66d0b1` |
| `apps/backend/src/modules/label/index.ts` | `backend/reference/files/162__src_modules_label_index.ts.md` | 132 | `31e22b1648276c9034c0e345259bbd688e5a4305ac6925fbcb33a7cf1dcb526d` |
| `apps/backend/src/modules/label/model.ts` | `backend/reference/files/163__src_modules_label_model.ts.md` | 38 | `24e227d19f1594186788d8013091cd03ddf1214001299cf29500456a1a94dd7b` |
| `apps/backend/src/modules/label/service.ts` | `backend/reference/files/164__src_modules_label_service.ts.md` | 152 | `3c5fd914c15b12d1d0d2eed01e0bc665c3cc34356087382b830babbf2b3a91b6` |
| `apps/backend/src/modules/media/codemap.md` | `backend/reference/files/165__src_modules_media_codemap.md.md` | 20 | `844ef222bfac936c6b9066ab63bde914ec046167e11597de6c3d3518e2f609b2` |
| `apps/backend/src/modules/media/index.ts` | `backend/reference/files/166__src_modules_media_index.ts.md` | 76 | `283e190b094ade07a9af72bd41c44eb587bb3f86f99a43a4b5cf92b1f7f6a169` |
| `apps/backend/src/modules/media/model.ts` | `backend/reference/files/167__src_modules_media_model.ts.md` | 23 | `454b409cee735db56179285e817bdb61cbb7188aca308a470ed3dcaab401846d` |
| `apps/backend/src/modules/media/service.ts` | `backend/reference/files/168__src_modules_media_service.ts.md` | 131 | `59fc8905e61d279f1ab57552c9f05ff86ec5e03445eb90bd70580230a9540565` |
| `apps/backend/src/modules/message/codemap.md` | `backend/reference/files/169__src_modules_message_codemap.md.md` | 14 | `658c5c103f92c5e8006b5ff019d9c21747656da61ec11055f7e031a716dc402e` |
| `apps/backend/src/modules/message/index.ts` | `backend/reference/files/170__src_modules_message_index.ts.md` | 84 | `ba6c8fa11baaf8b00ebadc92eb0ae6c3de7dc0fb3c887897d0d8c7cb1b3a97bf` |
| `apps/backend/src/modules/message/model.ts` | `backend/reference/files/171__src_modules_message_model.ts.md` | 51 | `a4c12a91e129d586f8d549c8aa1b629cdc596cd2011186eeff6e4715935568d5` |
| `apps/backend/src/modules/message/service.ts` | `backend/reference/files/172__src_modules_message_service.ts.md` | 173 | `be3fb35c338139fe2fcb8a27cd45d0475cee4b3abb4cb68d3510e06f97f0bd8f` |
| `apps/backend/src/modules/metrics/codemap.md` | `backend/reference/files/173__src_modules_metrics_codemap.md.md` | 20 | `49e3e3df36792a6c433f928451ad102a7f1611af3fdb786d97ecb24a73478733` |
| `apps/backend/src/modules/metrics/index.ts` | `backend/reference/files/174__src_modules_metrics_index.ts.md` | 76 | `87c335db0822ab4573769c9ac15d5cf148300dd5a242c117f9b81e7ae42a49fb` |
| `apps/backend/src/modules/metrics/model.ts` | `backend/reference/files/175__src_modules_metrics_model.ts.md` | 26 | `68e5ff75a9bc7f78f82c617e6dba1b6bf943b81ed6494df0fe33ac11a2565075` |
| `apps/backend/src/modules/metrics/service.ts` | `backend/reference/files/176__src_modules_metrics_service.ts.md` | 1281 | `890619baea4b2d1d2255f7f77bddeebf1040000afee3e86bc5d09482f0ae94de` |
| `apps/backend/src/modules/orchestration/codemap.md` | `backend/reference/files/177__src_modules_orchestration_codemap.md.md` | 20 | `30f3d46c7f101e0aad86fd787ff24435ca7a1dc56487694b1f672db8e7f056d0` |
| `apps/backend/src/modules/orchestration/index.ts` | `backend/reference/files/178__src_modules_orchestration_index.ts.md` | 88 | `dbc4c8db10769b8f9158564d06f1e8bc3dd96a6640b9cacc239ea21fe08e30b4` |
| `apps/backend/src/modules/orchestration/model.ts` | `backend/reference/files/179__src_modules_orchestration_model.ts.md` | 47 | `f92d0eb1d9df73cf40129f397410199a53870a16568f945bd55be9ca9af0eb6a` |
| `apps/backend/src/modules/orchestration/service.ts` | `backend/reference/files/180__src_modules_orchestration_service.ts.md` | 84 | `f64e331fa89c80ba61c04b726ab684755a79db23138e9e91efe3ba2294ae3524` |
| `apps/backend/src/modules/orders/codemap.md` | `backend/reference/files/181__src_modules_orders_codemap.md.md` | 20 | `c0527f0f18db293166bff995ded279ef0a98c33805b7506cebcea20c7bf23c2d` |
| `apps/backend/src/modules/orders/index.ts` | `backend/reference/files/182__src_modules_orders_index.ts.md` | 867 | `edca8bab2eddb916a920fa4331cdd9797e061f2599169ff86e5fb8687faec491` |
| `apps/backend/src/modules/organization.ts` | `backend/reference/files/183__src_modules_organization.ts.md` | 88 | `9fd3fdab2fe83a24c0b27f90fb2708822ce9c8787e1a95c191b91c0fb42766af` |
| `apps/backend/src/modules/scalebiz-compat/codemap.md` | `backend/reference/files/184__src_modules_scalebiz-compat_codemap.md.md` | 20 | `dea11bd3f7f3d4d83df5dfa8472ed8b0dfff6e21d35297e6192ccda2cf470227` |
| `apps/backend/src/modules/scalebiz-compat/index.ts` | `backend/reference/files/185__src_modules_scalebiz-compat_index.ts.md` | 760 | `47f15847772cdb293cec45814bcbc0abb2a0186ef7cdf20317debcdc558d8054` |
| `apps/backend/src/modules/team/codemap.md` | `backend/reference/files/186__src_modules_team_codemap.md.md` | 20 | `9bed1e3dc84e0eea8ad06273e42c1990ef7480ee27fbaa9a6ea7431b4718f14d` |
| `apps/backend/src/modules/team/index.ts` | `backend/reference/files/187__src_modules_team_index.ts.md` | 121 | `42a4f27ad2a4e2faee1fa9e8ec777fd8ffd9bbbab7c5511f780130c92b6dfa7a` |
| `apps/backend/src/modules/team/model.ts` | `backend/reference/files/188__src_modules_team_model.ts.md` | 34 | `8812cba4ded84a715d3d9cfabae6e9817fb20364776af1ab40882e68c153057f` |
| `apps/backend/src/modules/team/service.ts` | `backend/reference/files/189__src_modules_team_service.ts.md` | 121 | `d5018cd6e9c18f925c4c81bf7b3c0f0526a5e784c970a0cae30f1c924d490f6f` |
| `apps/backend/src/modules/template-variables/codemap.md` | `backend/reference/files/190__src_modules_template-variables_codemap.md.md` | 20 | `c6b48117369f97cc35ab58b3e3d83ca8bee2c1987418320a6a8aa4eda2045323` |
| `apps/backend/src/modules/template-variables/index.ts` | `backend/reference/files/191__src_modules_template-variables_index.ts.md` | 43 | `d539c9b40eb26e4c5e98401b8252d5de95aa8539249382216147bd85c0d2af0b` |
| `apps/backend/src/modules/template-variables/model.ts` | `backend/reference/files/192__src_modules_template-variables_model.ts.md` | 26 | `08721f4ce506a6d0e717496148cbab85728c8b3b4d18402462f2014ba1fbbb96` |
| `apps/backend/src/modules/template-variables/service.ts` | `backend/reference/files/193__src_modules_template-variables_service.ts.md` | 32 | `13c02c63e99315547e4e7902af43ecbfc4b965dc6fcb92d067e0ed7902588fb4` |
| `apps/backend/src/modules/user/codemap.md` | `backend/reference/files/194__src_modules_user_codemap.md.md` | 20 | `7653516fd714576c946ced8a3bda611957c14d8e9fb3c76f2f23799ba79ca033` |
| `apps/backend/src/modules/user/index.ts` | `backend/reference/files/195__src_modules_user_index.ts.md` | 131 | `a4a4ff4a2fa2541cfcc06e4fec4141e572bd04e622a30299e80d38b226c23add` |
| `apps/backend/src/modules/user/model.ts` | `backend/reference/files/196__src_modules_user_model.ts.md` | 51 | `acd693b172a81e76a5b4c06de2763bbce2ede653d0269d6bf1900719168033b6` |
| `apps/backend/src/modules/user/service.ts` | `backend/reference/files/197__src_modules_user_service.ts.md` | 82 | `d18040687234bbcfe6b073f1f7c7881012e9695d6425b9f5a0233132860a48d2` |
| `apps/backend/src/modules/waba/codemap.md` | `backend/reference/files/198__src_modules_waba_codemap.md.md` | 20 | `373fa7853bb7edb25369a79078c7d4b2d919a81326f4db0ea53036c229ec2624` |
| `apps/backend/src/modules/waba/index.ts` | `backend/reference/files/199__src_modules_waba_index.ts.md` | 75 | `77a28d9d265068ba55b2aa30a550d4939d7043c1f0f1687d79ea51cad464359c` |
| `apps/backend/src/modules/webhook/codemap.md` | `backend/reference/files/200__src_modules_webhook_codemap.md.md` | 14 | `00791106353f20589a122b6b49f6181ddd868456382ed06776720f074022c19c` |
| `apps/backend/src/modules/webhook/index.ts` | `backend/reference/files/201__src_modules_webhook_index.ts.md` | 187 | `1025848deaeee576dc2964648a63e7bdc513215955a8dce01c7a1202833bb7e7` |
| `apps/backend/src/modules/webhook/model.ts` | `backend/reference/files/202__src_modules_webhook_model.ts.md` | 22 | `3d3c23a546986971680915b690780e46ce33fa277314d7d95c7d6a9aeabcd819` |
| `apps/backend/src/modules/webhook/service.ts` | `backend/reference/files/203__src_modules_webhook_service.ts.md` | 5220 | `a26aac64379420bfcd1942cf134b390daaca3a43c88dea313cceb30730fde753` |
| `apps/backend/src/modules/webhooks/codemap.md` | `backend/reference/files/204__src_modules_webhooks_codemap.md.md` | 14 | `820784fbabea9757846ccc926145abf068dd3cc2122ee0fceb61f00d367766f0` |
| `apps/backend/src/modules/webhooks/index.ts` | `backend/reference/files/205__src_modules_webhooks_index.ts.md` | 7 | `da6865e41429c3893730427672316e8d6034d8933dae492332d76e224a9a4214` |
| `apps/backend/src/modules/webhooks/pakasir.ts` | `backend/reference/files/206__src_modules_webhooks_pakasir.ts.md` | 43 | `4a00f290c0de16183db682d289fdefcb6a06b35defe9666db80aef8c648ff50f` |
| `apps/backend/src/modules/whatsapp-templates/codemap.md` | `backend/reference/files/207__src_modules_whatsapp-templates_codemap.md.md` | 20 | `bc4561cf2956cfcdefdaadc414bbd1951e4a35e6b89b6d92391c65cdb5cd4772` |
| `apps/backend/src/modules/whatsapp-templates/index.ts` | `backend/reference/files/208__src_modules_whatsapp-templates_index.ts.md` | 214 | `dc81c0fe35307bcf125ec0d413a1bd5f09b3788bb60c39baf34d3e881688e310` |
| `apps/backend/src/modules/whatsapp/baileys-runtime.ts` | `backend/reference/files/209__src_modules_whatsapp_baileys-runtime.ts.md` | 1168 | `ed7c2c0b61b442ba077bd096b73978448e91638076cde424ed700faacb3c9d5e` |
| `apps/backend/src/modules/whatsapp/baileys-service-client.ts` | `backend/reference/files/210__src_modules_whatsapp_baileys-service-client.ts.md` | 169 | `95c276fd3c1860c2fab7002ad6a3646599041b28d9e33904168ac89de108d7ce` |
| `apps/backend/src/modules/whatsapp/baileys-storage.ts` | `backend/reference/files/211__src_modules_whatsapp_baileys-storage.ts.md` | 95 | `137544066df037254cbf136c96b1aea46d2c1ce45fc4ef1b3a7220577359589e` |
| `apps/backend/src/modules/whatsapp/codemap.md` | `backend/reference/files/212__src_modules_whatsapp_codemap.md.md` | 14 | `89da27a4bcc7ca7b2f4394c7423b9e9f4df9142278f69140148fd14d86025098` |
| `apps/backend/src/modules/whatsapp/index.ts` | `backend/reference/files/213__src_modules_whatsapp_index.ts.md` | 436 | `45210d764bcb7827f5fda9d3741e62aa8ca086f556f70a9e507792325f4220a3` |
| `apps/backend/src/modules/whatsapp/model.ts` | `backend/reference/files/214__src_modules_whatsapp_model.ts.md` | 97 | `36b7fbaf1dc9aea941ad03c5e71e3f9a7aba90dad066bc2a2013bb85c01c9949` |
| `apps/backend/src/modules/whatsapp/service.ts` | `backend/reference/files/215__src_modules_whatsapp_service.ts.md` | 1375 | `6ef3e73938d194259d8db492025abe3e093205911485dd7ffc0d425ad7482263` |
| `apps/backend/src/modules/whatsapp/webhook-config.ts` | `backend/reference/files/216__src_modules_whatsapp_webhook-config.ts.md` | 153 | `eed54c19bc85f5a755b7288fe4ac56e88900a44d3e97fcdba8b7dd7e2f1471fe` |
| `apps/backend/src/plugins/app-context.ts` | `backend/reference/files/217__src_plugins_app-context.ts.md` | 384 | `35d0daeeab537b10b31a668e3a9baf235892b0c93aad8bd80a1ac790e6201119` |
| `apps/backend/src/plugins/codemap.md` | `backend/reference/files/218__src_plugins_codemap.md.md` | 20 | `43424aefdcaf99fd0ac5d58f6ff31e58a7249bac57fee3d2a55bfacdb0af5b11` |
| `apps/backend/src/plugins/index.ts` | `backend/reference/files/219__src_plugins_index.ts.md` | 5 | `c14f73319f5347a96dc92ff99643ffd90a86f0eb62a25e09b0d5490fd45f5a11` |
| `apps/backend/src/plugins/openapi.ts` | `backend/reference/files/220__src_plugins_openapi.ts.md` | 48 | `efd33d31738fe55d72c588820f21a023a78bde1a2a23410d1df238ad51fa25ad` |
| `apps/backend/src/plugins/socket.ts` | `backend/reference/files/221__src_plugins_socket.ts.md` | 134 | `09725593c40f90cab27c0b54294509757f2c75fb624ac98dd0b86ea28aced88b` |
| `apps/backend/src/routes/codemap.md` | `backend/reference/files/222__src_routes_codemap.md.md` | 14 | `c3b3062612e16dffabe335db92aa53457869aecd1b7c1d4943a3d1312ba5d6bc` |
| `apps/backend/src/types/codemap.md` | `backend/reference/files/223__src_types_codemap.md.md` | 20 | `c9b9d9c0a0739b1365902ea4a1101be75ba1590e0eb310a94bfac6e574cea0dd` |
| `apps/backend/src/types/pg.d.ts` | `backend/reference/files/224__src_types_pg.d.ts.md` | 11 | `a78aa61417b81b4750617dbb517904510b33d911e0834e99ce786736c0b98472` |
| `apps/backend/src/workers/codemap.md` | `backend/reference/files/225__src_workers_codemap.md.md` | 20 | `ad0f025197728ec6ba08f798c9195ecbdc5c7fa1d1c89df903375405b41cf118` |
| `apps/backend/src/workers/index.ts` | `backend/reference/files/226__src_workers_index.ts.md` | 2866 | `661997171b827c00e76404dc58f7e29084fdb21a37121e34a33352420d42dcfe` |
| `apps/backend/test/ai-analytics.test.ts` | `backend/reference/files/227__test_ai-analytics.test.ts.md` | 126 | `affbdd37dff3da4255a33c09b4572aea5d334f48f69a04ea20c2c6d11af705e1` |
| `apps/backend/test/ai-provider-config.test.ts` | `backend/reference/files/228__test_ai-provider-config.test.ts.md` | 117 | `ae07256c9326f5e64625d942f329877007c4d5e0e1ff819f7946c829b6d08524` |
| `apps/backend/test/ai-response-log-analysis.test.ts` | `backend/reference/files/229__test_ai-response-log-analysis.test.ts.md` | 101 | `88136fd9904387e445460123d7c9cb24f8e7677802c60ca0a795a340f0ccd8f9` |
| `apps/backend/test/api-tools-service.test.ts` | `backend/reference/files/230__test_api-tools-service.test.ts.md` | 48 | `da43783d2c55a27f2250ce1af3ce32f22553796f19a00ef013f0195244a4af27` |
| `apps/backend/test/api-tools-strict-mode.test.ts` | `backend/reference/files/231__test_api-tools-strict-mode.test.ts.md` | 90 | `1f10977c56412f94d154192feda4601419e8a0b560ba8284e676657ac7e666bf` |
| `apps/backend/test/baileys-storage.test.ts` | `backend/reference/files/232__test_baileys-storage.test.ts.md` | 47 | `f2e8d152a4af2fdac25bd0a9b7b845023f7b941bc37876a08ad9652fa37af09d` |
| `apps/backend/test/broadcast-audience.test.ts` | `backend/reference/files/233__test_broadcast-audience.test.ts.md` | 149 | `4939a5ed904898a34b6a8db23f8c0dc6d0d2d580b17335543de890c8f304af8d` |
| `apps/backend/test/business-webhooks-dispatch.test.ts` | `backend/reference/files/234__test_business-webhooks-dispatch.test.ts.md` | 292 | `fa4fe1da29ee60e61d9bd8eb3b9de74050eb7b65734e1db0a3b8ad2f36e2811e` |
| `apps/backend/test/business-webhooks-message-formatter.test.ts` | `backend/reference/files/235__test_business-webhooks-message-formatter.test.ts.md` | 261 | `c0b41a9b530290eb69c31f81ba8ed13aeeeebd0a49a2f4ff3b7ae91726717f2e` |
| `apps/backend/test/business-webhooks-service.test.ts` | `backend/reference/files/236__test_business-webhooks-service.test.ts.md` | 165 | `e3b0d49188adfe4fd4efbca2c86bfa23d154731653035d55298a31c35ba5fbbb` |
| `apps/backend/test/chatbot-followup.test.ts` | `backend/reference/files/237__test_chatbot-followup.test.ts.md` | 811 | `b3035f5fa5e61156e89335be7c75cd5a14a9518abe2fb521dd670ae37d9d2104` |
| `apps/backend/test/chatbot-service.test.ts` | `backend/reference/files/238__test_chatbot-service.test.ts.md` | 102 | `9dec2450e8d6ef83d3022b89622800964689fac1aac67e47a99fd43c0f10b68c` |
| `apps/backend/test/chatbot-simulation-tools.test.ts` | `backend/reference/files/239__test_chatbot-simulation-tools.test.ts.md` | 1114 | `784330b9869c5ecc8be9cc1d53674171b35d20b2c3d89d9a33db554fc0e7215e` |
| `apps/backend/test/commerce-pakasir-client.test.ts` | `backend/reference/files/240__test_commerce-pakasir-client.test.ts.md` | 151 | `03534d0a25830b09176683f807a66ac2575c32f17070e83e42011518f67b0677` |
| `apps/backend/test/commerce-pakasir-settings-url.test.ts` | `backend/reference/files/241__test_commerce-pakasir-settings-url.test.ts.md` | 39 | `d201c0fa62ec519bb436ac813a136d0c6a92a17fe2f3ccdd1e1cbe9a6eb94b38` |
| `apps/backend/test/conversation-contact-detail.test.ts` | `backend/reference/files/242__test_conversation-contact-detail.test.ts.md` | 134 | `f050f512e47c17c4851fe7520e3b9f624270f052dc8ad32342c3c03d69ee0398` |
| `apps/backend/test/conversation-provider-filter.test.ts` | `backend/reference/files/243__test_conversation-provider-filter.test.ts.md` | 85 | `7524497b664a24363c3db6a8074a3110fe026a976a5f10db5ad62ccc738d19f8` |
| `apps/backend/test/decision-engine.test.ts` | `backend/reference/files/244__test_decision-engine.test.ts.md` | 289 | `cba9ad55c6ab83f892be985a858dd2b16b2d40ec41a54c3d03760899f6580bb2` |
| `apps/backend/test/flow-runtime-router-rag.smoke.test.ts` | `backend/reference/files/245__test_flow-runtime-router-rag.smoke.test.ts.md` | 2957 | `50d2407181438fe9c4e4cbe79dfbf6f952e8020066662da624689100311613fb` |
| `apps/backend/test/flow-runtime.test.ts` | `backend/reference/files/246__test_flow-runtime.test.ts.md` | 505 | `31ec8b4f1a16eefff4c41502a4e55089b41e5afdfaba5729f90f9fde2b8ff4d6` |
| `apps/backend/test/flow-service.test.ts` | `backend/reference/files/247__test_flow-service.test.ts.md` | 524 | `ba7320d459fff657d954795288fb7f5c80fa9b0dc020b4584023ef9f0c989ec7` |
| `apps/backend/test/handover-service.queue.test.ts` | `backend/reference/files/248__test_handover-service.queue.test.ts.md` | 118 | `5192f75b3160ed0829a896cdf0205b6632e3816879cddc907f7303209538505a` |
| `apps/backend/test/knowledge-service.test.ts` | `backend/reference/files/249__test_knowledge-service.test.ts.md` | 57 | `eaac757a324f3a483dcf57138d468d9b9b0b62514ccce61c54a5e6b592243f7a` |
| `apps/backend/test/meta-api.test.ts` | `backend/reference/files/250__test_meta-api.test.ts.md` | 89 | `08fdd6a71ef5af3419a424447c83986614cf2bdc4de5b276cfc322d6aa0f2e2d` |
| `apps/backend/test/metrics-dashboard.test.ts` | `backend/reference/files/251__test_metrics-dashboard.test.ts.md` | 212 | `673f3acfa3d38eaa39aaf79c0cd044e0fffcc42215533d997bb75e976abc870f` |
| `apps/backend/test/webhook-service-status.test.ts` | `backend/reference/files/252__test_webhook-service-status.test.ts.md` | 127 | `5671ca7ba25d7f0d0787dca991ec833ee2bfa34fd87408a8d08053e4d8f6c909` |
| `apps/backend/test/whatsapp-service.baileys.test.ts` | `backend/reference/files/253__test_whatsapp-service.baileys.test.ts.md` | 208 | `754ce332ba59615503c852b34456a6d86770291bc2822ae4313faeef4f619743` |
| `apps/backend/test/whatsapp-webhook-config.test.ts` | `backend/reference/files/254__test_whatsapp-webhook-config.test.ts.md` | 65 | `068f729c373c021e141f39eb4bf0c35f61bf4c3edf5e629f59132c3e9449f5c9` |
| `apps/backend/test/workers-whatsapp-provider.test.ts` | `backend/reference/files/255__test_workers-whatsapp-provider.test.ts.md` | 185 | `788dac9bb78a0818a2ecbc2998a68adced34d7ef3e2c561c18924acc4c786ac2` |
| `apps/backend/tsconfig.json` | `backend/reference/files/256__tsconfig.json.md` | 28 | `c21b6d8f003e0d2c3c1badacdb0f290bcc0a140f3efd0c68dc5a0e7415a29ce3` |
