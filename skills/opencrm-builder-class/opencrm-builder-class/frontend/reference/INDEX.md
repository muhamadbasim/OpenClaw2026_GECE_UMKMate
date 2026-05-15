# Frontend Reference Index

This folder contains exact split frontend source references generated from `/Users/triasjaya/Sites/opencrm/opencrm-app/apps/frontend`.

## How OpenClaw Must Use This
1. Read `OPENCLAW.md` first.
2. Read this index and `frontend/reference/FRONTEND-SOURCE-MANIFEST.json` before implementing frontend files.
3. Open the reference file that matches the target output path.
4. Recreate the generated app file under `$OPENCRM_APP` using the reference shape.
5. Preserve imports, config keys, API endpoints, localStorage/cookie keys, env variable names, and route behavior.
6. These reference files are documentation only. Do not copy them into runtime source paths.

## Summary
| Group | Files |
|---|---:|
| root | 7 |
| public | 1 |
| src/components | 41 |
| src/components/apps | 3 |
| src/components/developers | 3 |
| src/components/flows | 3 |
| src/components/opencrm | 2 |
| src/components/settings | 10 |
| src/components/ui | 55 |
| src/components/whatsapp | 2 |
| src/hooks | 3 |
| src/lib | 18 |
| src/core | 4 |
| src/routes | 11 |
| src/routes/_app | 44 |
| src/types | 1 |

Total referenced files: 208

## Critical References
| Output file | Reference file |
|---|---|
| `apps/frontend/package.json` | `frontend/reference/files/005__package.json.md` |
| `apps/frontend/vite.config.ts` | `frontend/reference/files/208__vite.config.ts.md` |
| `apps/frontend/components.json` | `frontend/reference/files/002__components.json.md` |
| `apps/frontend/Dockerfile` | `frontend/reference/files/003__Dockerfile.md` |
| `apps/frontend/src/styles.css` | `frontend/reference/files/204__src_styles.css.md` |
| `apps/frontend/src/router.tsx` | `frontend/reference/files/147__src_router.tsx.md` |
| `apps/frontend/src/routeTree.gen.ts` | `frontend/reference/files/203__src_routeTree.gen.ts.md` |
| `apps/frontend/src/routes/__root.tsx` | `frontend/reference/files/148__src_routes_root.tsx.md` |
| `apps/frontend/src/routes/login.tsx` | `frontend/reference/files/197__src_routes_login.tsx.md` |
| `apps/frontend/src/routes/register.tsx` | `frontend/reference/files/201__src_routes_register.tsx.md` |
| `apps/frontend/src/routes/onboarding.tsx` | `frontend/reference/files/198__src_routes_onboarding.tsx.md` |
| `apps/frontend/src/routes/_app.tsx` | `frontend/reference/files/149__src_routes_app.tsx.md` |
| `apps/frontend/src/components/Sidebar.tsx` | `frontend/reference/files/061__src_components_Sidebar.tsx.md` |
| `apps/frontend/src/components/TopBar.tsx` | `frontend/reference/files/066__src_components_TopBar.tsx.md` |
| `apps/frontend/src/components/BottomNav.tsx` | `frontend/reference/files/015__src_components_BottomNav.tsx.md` |
| `apps/frontend/src/components/whatsapp/WhatsAppConnectModal.tsx` | `frontend/reference/files/124__src_components_whatsapp_WhatsAppConnectModal.tsx.md` |
| `apps/frontend/src/components/whatsapp/WhatsAppProviderBadge.tsx` | `frontend/reference/files/125__src_components_whatsapp_WhatsAppProviderBadge.tsx.md` |
| `apps/frontend/src/components/opencrm/opencrm.css` | `frontend/reference/files/041__src_components_opencrm_opencrm.css.md` |
| `apps/frontend/src/components/opencrm/shared.tsx` | `frontend/reference/files/042__src_components_opencrm_shared.tsx.md` |
| `apps/frontend/src/lib/opencrm-navigation.ts` | `frontend/reference/files/139__src_lib_opencrm-navigation.ts.md` |
| `apps/frontend/src/lib/organization.ts` | `frontend/reference/files/140__src_lib_organization.ts.md` |
| `apps/frontend/src/lib/api.ts` | `frontend/reference/files/131__src_lib_api.ts.md` |
| `apps/frontend/src/lib/server.ts` | `frontend/reference/files/142__src_lib_server.ts.md` |
| `apps/frontend/src/lib/socket.ts` | `frontend/reference/files/143__src_lib_socket.ts.md` |
| `apps/frontend/src/routes/_app/settings.tsx` | `frontend/reference/files/191__src_routes_app_settings.tsx.md` |

## Full File Map
| Output file | Reference file | Lines | SHA-256 |
|---|---|---:|---|
| `apps/frontend/codemap.md` | `frontend/reference/files/001__codemap.md.md` | 27 | `d6c757f7b365708facade64d0ebd7793500e1f56a06a3510902bff326f1c30e8` |
| `apps/frontend/components.json` | `frontend/reference/files/002__components.json.md` | 26 | `f1bf675bbd586422a6b7ac9d1c2a44e4c10542f308de8f8e10b17ce5d36e3204` |
| `apps/frontend/Dockerfile` | `frontend/reference/files/003__Dockerfile.md` | 40 | `a16e83df962e2f514a6f2f4f6135a27cfd23603aa0a13ba05b2444ce5d37d150` |
| `apps/frontend/Dockerfile.prebuilt` | `frontend/reference/files/004__Dockerfile.prebuilt.md` | 27 | `74c500e2726f5aaa5f8cb742867e57fd7a880b642a834fa318342b5af1162d6d` |
| `apps/frontend/package.json` | `frontend/reference/files/005__package.json.md` | 79 | `6ed94fec72cb22591e356f7bb238ee99a663437be59458b5af7c8f84caf5b67d` |
| `apps/frontend/public/scalebiz-landing.html` | `frontend/reference/files/006__public_scalebiz-landing.html.md` | 646 | `6206d972180ddb9b417ff1494a6060338941872a2c04f2029e47f440b58d4527` |
| `apps/frontend/src/components/ActivityTimeline.tsx` | `frontend/reference/files/007__src_components_ActivityTimeline.tsx.md` | 138 | `336489fb69b8b1ed4ca06af9c34983ccf208be68139bde99b6da92ab299f0566` |
| `apps/frontend/src/components/AdvancedFilter.tsx` | `frontend/reference/files/008__src_components_AdvancedFilter.tsx.md` | 188 | `c6193fa779aa81371760e91b2a9c864421f7dbcf8d6b5e7bd5ebad1b1b46a045` |
| `apps/frontend/src/components/AgentAssignmentPanel.tsx` | `frontend/reference/files/009__src_components_AgentAssignmentPanel.tsx.md` | 251 | `dbdaea3ae6f7032be11804889c088eaf74789f6a3c762464b85d21eac1e91e97` |
| `apps/frontend/src/components/AgentSettings.tsx` | `frontend/reference/files/010__src_components_AgentSettings.tsx.md` | 363 | `bfeedf8cdea4ff252bdde38fb40381c080f8becb8816ebf3b04b2f65050caa71` |
| `apps/frontend/src/components/apps/meta-ads-tracker/ads-performance.tsx` | `frontend/reference/files/011__src_components_apps_meta-ads-tracker_ads-performance.tsx.md` | 398 | `921586f9d08e51500fd0f9a4579db4c24095627eb5b37217b994f1072fca32a0` |
| `apps/frontend/src/components/apps/meta-ads-tracker/integration.tsx` | `frontend/reference/files/012__src_components_apps_meta-ads-tracker_integration.tsx.md` | 478 | `a4a2b380a768d32869a8d17ee4aa6bedcd039b7d998b6961884979c801cd861d` |
| `apps/frontend/src/components/apps/meta-ads-tracker/webhook-log.tsx` | `frontend/reference/files/013__src_components_apps_meta-ads-tracker_webhook-log.tsx.md` | 199 | `f7065cb9ce3f510d6656638913aa1f638878674f75fc1035cc7d9691a3a8ea5f` |
| `apps/frontend/src/components/BlockCustomerModal.tsx` | `frontend/reference/files/014__src_components_BlockCustomerModal.tsx.md` | 160 | `2c8e8cc5e7f533d4c5d27a88e917093d48f57c4753cd5ffb7311a7775033ba37` |
| `apps/frontend/src/components/BottomNav.tsx` | `frontend/reference/files/015__src_components_BottomNav.tsx.md` | 53 | `682345999bcec4c3dde5c0cfbd53a952d7bac310ff218d88270bf79ea41760ac` |
| `apps/frontend/src/components/ChatRoomActionsMenu.tsx` | `frontend/reference/files/016__src_components_ChatRoomActionsMenu.tsx.md` | 453 | `80301e3f13d0990bfce6591065d9688f66c2ac8589c1094847c7a2fe146cbc34` |
| `apps/frontend/src/components/ChatWindow.tsx` | `frontend/reference/files/017__src_components_ChatWindow.tsx.md` | 276 | `6d3763cd1949f880c9dd7aa2599f99c35db9eef1b99eb75c7c1e1a94a234c31e` |
| `apps/frontend/src/components/codemap.md` | `frontend/reference/files/018__src_components_codemap.md.md` | 21 | `f02501b3dcd6169e4a061fcbef457084e62f36586cc4984346863efafb3c3f6d` |
| `apps/frontend/src/components/CommandPalette.tsx` | `frontend/reference/files/019__src_components_CommandPalette.tsx.md` | 149 | `77a24851fb45d443ba83de9755f268b757d42f13eb0d360c59699bd61353d3a4` |
| `apps/frontend/src/components/ConversationHistoryList.tsx` | `frontend/reference/files/020__src_components_ConversationHistoryList.tsx.md` | 171 | `4a7ace435094c4fa9e261b2577da0393a725b26f2b63fca4f017e46788836984` |
| `apps/frontend/src/components/ConversationLabels.tsx` | `frontend/reference/files/021__src_components_ConversationLabels.tsx.md` | 398 | `1c388ccf388abefd8a9cbca060ed69611bd1d6de4d821290c5fd77aa32e82fa3` |
| `apps/frontend/src/components/ConversationList.tsx` | `frontend/reference/files/022__src_components_ConversationList.tsx.md` | 305 | `eef5afdf6ce0b19e5e7e2066bb6feebedb48b5372fd8211a484b540fd383f7cd` |
| `apps/frontend/src/components/ConversationNotes.tsx` | `frontend/reference/files/023__src_components_ConversationNotes.tsx.md` | 209 | `71359be110c60694fcaeb12cf16f079827175291beb74992969e2f6d9d29cf7a` |
| `apps/frontend/src/components/CreateBroadcastModal.tsx` | `frontend/reference/files/024__src_components_CreateBroadcastModal.tsx.md` | 284 | `48ab246a8d9198de64a073432df38d9936561f59db53aaabdf7a58c43c22edf1` |
| `apps/frontend/src/components/CreateTemplateModal.tsx` | `frontend/reference/files/025__src_components_CreateTemplateModal.tsx.md` | 368 | `7c922c514d979ea54fda0a21c748ea03b2741a2207bb96d5822863e97a6f04ca` |
| `apps/frontend/src/components/CreateVariableModal.tsx` | `frontend/reference/files/026__src_components_CreateVariableModal.tsx.md` | 158 | `fcbcf98d5f73d057a4c4d2acd3ac4b1f49352d16f36db2fc4bcf62902715896a` |
| `apps/frontend/src/components/developers/submenu-row.tsx` | `frontend/reference/files/027__src_components_developers_submenu-row.tsx.md` | 153 | `f9363e84e08d830cffcc1d90b49741d5065c162dd876821cf8d923534bc9fab8` |
| `apps/frontend/src/components/developers/subsection-tabs.tsx` | `frontend/reference/files/028__src_components_developers_subsection-tabs.tsx.md` | 90 | `beb8ad71947008b84b7a0335f258bc2f549582cf6253cac97b1fb734152bc646` |
| `apps/frontend/src/components/developers/webhooks-expandable-panel.tsx` | `frontend/reference/files/029__src_components_developers_webhooks-expandable-panel.tsx.md` | 477 | `5097983ae0b765a81d06bca11bbc09cdaea6cec1d1b388df9738eccb83b45b7c` |
| `apps/frontend/src/components/DivisionManagement.tsx` | `frontend/reference/files/030__src_components_DivisionManagement.tsx.md` | 303 | `f551311afa515f544c3b576db28e79cf110c306231020fab8b4d59f84440dbcc` |
| `apps/frontend/src/components/EditCustomerModal.tsx` | `frontend/reference/files/031__src_components_EditCustomerModal.tsx.md` | 417 | `2e732a9847872f1ee0d7ea48e3e19311b5d643ada9a5ff8756ab0aee4bd9f93f` |
| `apps/frontend/src/components/ExportChatModal.tsx` | `frontend/reference/files/032__src_components_ExportChatModal.tsx.md` | 117 | `7fbffeb95def3de2bb04b29d904431b037f5e82b34f2278fac85cc7a1cbf169b` |
| `apps/frontend/src/components/flows/AIConfigForm.tsx` | `frontend/reference/files/033__src_components_flows_AIConfigForm.tsx.md` | 746 | `63316fba2e96a75773530da76ab6401e5c92c898bab9ace82e25de5acc2f9026` |
| `apps/frontend/src/components/flows/AINodes.tsx` | `frontend/reference/files/034__src_components_flows_AINodes.tsx.md` | 471 | `8f57834a71655861d1929bfd8ddeff982df72aab242f452cd3d4a13b4d5168ac` |
| `apps/frontend/src/components/flows/AINodeTypes.tsx` | `frontend/reference/files/035__src_components_flows_AINodeTypes.tsx.md` | 330 | `b5796c723ac0c559ea19f8ce5124e06127fd73fb9f0f10a1578f4f835664fc90` |
| `apps/frontend/src/components/ManageLabelsModal.tsx` | `frontend/reference/files/036__src_components_ManageLabelsModal.tsx.md` | 189 | `f4bd580bccb14d25f45d5ad41de1b4fa60666c5378f9652ef7f2d39ff22fab20` |
| `apps/frontend/src/components/MediaGalleryModal.tsx` | `frontend/reference/files/037__src_components_MediaGalleryModal.tsx.md` | 260 | `8b45f57e23fa3945d012186ae18d97c576ef01d448561df1f0663599894b560b` |
| `apps/frontend/src/components/MergeCustomerModal.tsx` | `frontend/reference/files/038__src_components_MergeCustomerModal.tsx.md` | 281 | `529120e04cc6bc1559c831c94eacd97be08e875fa3e72203ea1e54757744b42e` |
| `apps/frontend/src/components/MessageItem.tsx` | `frontend/reference/files/039__src_components_MessageItem.tsx.md` | 271 | `1928d0453e5127fa6e6e88e4aef2e804fef710c81e4e2970980648f9dd26186f` |
| `apps/frontend/src/components/MuteNotificationsModal.tsx` | `frontend/reference/files/040__src_components_MuteNotificationsModal.tsx.md` | 151 | `89df4b42aa433ebef23ab9cfd18c3de79e4a8fc90d25a3e3c0a317d49147d78f` |
| `apps/frontend/src/components/opencrm/opencrm.css` | `frontend/reference/files/041__src_components_opencrm_opencrm.css.md` | 268 | `d43233e32ba453f342aaedf6ea22db7bfa78f86f3100fa247d00e39df961768a` |
| `apps/frontend/src/components/opencrm/shared.tsx` | `frontend/reference/files/042__src_components_opencrm_shared.tsx.md` | 186 | `4db2febdd587065683d253635e9edbfc1c253cf286ab107059c7bad28a7ea07c` |
| `apps/frontend/src/components/OrderBy.tsx` | `frontend/reference/files/043__src_components_OrderBy.tsx.md` | 86 | `56ba42245de55d5a9a0671847c1fe4f77adddc763a57372432d7f62f45d7e491` |
| `apps/frontend/src/components/OrganizationSwitcher.tsx` | `frontend/reference/files/044__src_components_OrganizationSwitcher.tsx.md` | 156 | `004c85077b042a1581d56e29579893e2a73c1e2f1f4abbdf3c15a8ce773efc03` |
| `apps/frontend/src/components/PageHeader.tsx` | `frontend/reference/files/045__src_components_PageHeader.tsx.md` | 67 | `fd64d8e670e04a322fc77b47ae630a756ddc745f90e61a1f1b295f5809897d3c` |
| `apps/frontend/src/components/PinChatModal.tsx` | `frontend/reference/files/046__src_components_PinChatModal.tsx.md` | 107 | `ba886cae7eef3dfb72a25bd91570bdb75008e19823ad996561276f27ae1a5a51` |
| `apps/frontend/src/components/PipelineComponents.tsx` | `frontend/reference/files/047__src_components_PipelineComponents.tsx.md` | 434 | `0c2d457c9eceee7db9b4cc53b3d8d0fbdfa6f99e574216154f4b10419d064a62` |
| `apps/frontend/src/components/PipelineModals.tsx` | `frontend/reference/files/048__src_components_PipelineModals.tsx.md` | 623 | `37e4467578780034d870c553f59789a2af0b2444b72d2db898891404011359d0` |
| `apps/frontend/src/components/ReportIssueModal.tsx` | `frontend/reference/files/049__src_components_ReportIssueModal.tsx.md` | 125 | `324f0a8a272ce5523edcafadca53efb2385e42d60cc3219be36d80ec2cceb44b` |
| `apps/frontend/src/components/ResolveConfirmModal.tsx` | `frontend/reference/files/050__src_components_ResolveConfirmModal.tsx.md` | 71 | `4f713629a5aa45feec2c5dcbc035094a49649bbb66ad486b75d0289da22db7d5` |
| `apps/frontend/src/components/settings/AIAgentPersonaManager.tsx` | `frontend/reference/files/051__src_components_settings_AIAgentPersonaManager.tsx.md` | 510 | `21be58ec0ddede3a0c22046f46bbf8b0e1c141aff97549f377f512adb7ba3b6c` |
| `apps/frontend/src/components/settings/AIConfigurationManager.tsx` | `frontend/reference/files/052__src_components_settings_AIConfigurationManager.tsx.md` | 1705 | `ee59113fe9b722892a7b53301593202164450703d29385fa362c69fe17acec82` |
| `apps/frontend/src/components/settings/AutoAssignManager.tsx` | `frontend/reference/files/053__src_components_settings_AutoAssignManager.tsx.md` | 201 | `3aba7d0faf4c9ec167d9539534c658f0dc7feadb33845fbd0ed7c88cbf5c8fcd` |
| `apps/frontend/src/components/settings/ContactSettingsManager.tsx` | `frontend/reference/files/054__src_components_settings_ContactSettingsManager.tsx.md` | 790 | `3be7c8d8c21975547fc3ebe68831f838b376af9a16650d8fa2a81dee71866c11` |
| `apps/frontend/src/components/settings/CustomerLevelAgentMappingManager.tsx` | `frontend/reference/files/055__src_components_settings_CustomerLevelAgentMappingManager.tsx.md` | 351 | `2679fda8aeefc999aa80b8e9b8a8672106b36af2d8c19f357794a92456d2b626` |
| `apps/frontend/src/components/settings/KnowledgeManager.tsx` | `frontend/reference/files/056__src_components_settings_KnowledgeManager.tsx.md` | 318 | `0639ba91868f23711f85d5774666f26ab714d109fcf7af85e893aab491083d54` |
| `apps/frontend/src/components/settings/LabelsManager.tsx` | `frontend/reference/files/057__src_components_settings_LabelsManager.tsx.md` | 483 | `0edf8b1844e123d5a618839fb44c502dc75611cab02d3951b3152c14cd47b8e0` |
| `apps/frontend/src/components/settings/PakasirSettingsManager.tsx` | `frontend/reference/files/058__src_components_settings_PakasirSettingsManager.tsx.md` | 245 | `3ace11beb5924ef836099ed607fd9a60ab99ec4362c7a81794164b2546ebd6e0` |
| `apps/frontend/src/components/settings/SLAManager.tsx` | `frontend/reference/files/059__src_components_settings_SLAManager.tsx.md` | 228 | `ef86217f7f891c893a5583f8960157922f0fd056e3789dac79e133daed8f870c` |
| `apps/frontend/src/components/settings/WhatsAppSettingsManager.tsx` | `frontend/reference/files/060__src_components_settings_WhatsAppSettingsManager.tsx.md` | 297 | `d7f33991ffd91530996d944e6eb42f6cd9368600be66783d8f51f55c3286a952` |
| `apps/frontend/src/components/Sidebar.tsx` | `frontend/reference/files/061__src_components_Sidebar.tsx.md` | 212 | `84a9f26efc410cab961bba34f1a98fe4d27c609cf735871ecc74e0b17edf5716` |
| `apps/frontend/src/components/TemplateSelector.tsx` | `frontend/reference/files/062__src_components_TemplateSelector.tsx.md` | 359 | `ce17d476c669e262a3aec85be0bcb961434f72e48be4d2e231b420675317a5c7` |
| `apps/frontend/src/components/theme-provider.tsx` | `frontend/reference/files/063__src_components_theme-provider.tsx.md` | 10 | `fc1feb8748d7f6f99a37ea09e0cae73103f8468cc0aa231502600c99c7c1c6b2` |
| `apps/frontend/src/components/ThemeToggle.tsx` | `frontend/reference/files/064__src_components_ThemeToggle.tsx.md` | 89 | `d57a75057c5b38cf5f0290010271f25362c8c3160b9f2905b3c80fe0ccbc0f8f` |
| `apps/frontend/src/components/TiptapEditor.tsx` | `frontend/reference/files/065__src_components_TiptapEditor.tsx.md` | 316 | `73b82fb2b1b310dc9d112f728c9b5c3992168de5008462f884a99278a2d6e233` |
| `apps/frontend/src/components/TopBar.tsx` | `frontend/reference/files/066__src_components_TopBar.tsx.md` | 128 | `c9bed0066e457e006be4c824e63da2db4bae9ba489a94e65afcfce3991074f2d` |
| `apps/frontend/src/components/ui/accordion.tsx` | `frontend/reference/files/067__src_components_ui_accordion.tsx.md` | 79 | `d048b155f9fc8cd1a575bf950e1a8d99d55c67db00cb8e2e5c0955e0bdcfac23` |
| `apps/frontend/src/components/ui/alert-dialog.tsx` | `frontend/reference/files/068__src_components_ui_alert-dialog.tsx.md` | 186 | `07d2dc4563126967c3d6c653196d6c70f9fe61288c3cad569f16ffc531fe0b1f` |
| `apps/frontend/src/components/ui/alert.tsx` | `frontend/reference/files/069__src_components_ui_alert.tsx.md` | 77 | `98d59ccceb6bd08d338b67aa85590d3a439bbdda8379986acd9f3effb512f5eb` |
| `apps/frontend/src/components/ui/aspect-ratio.tsx` | `frontend/reference/files/070__src_components_ui_aspect-ratio.tsx.md` | 23 | `d9aeb945f90f34e088226ad682014c3bb79b00c5cb28f0a7b8edf3fbf304831e` |
| `apps/frontend/src/components/ui/avatar.tsx` | `frontend/reference/files/071__src_components_ui_avatar.tsx.md` | 110 | `669e1945796f3bbd2a06c911893e028841bed06debd54f66b0be4fa43fd0559a` |
| `apps/frontend/src/components/ui/badge.tsx` | `frontend/reference/files/072__src_components_ui_badge.tsx.md` | 53 | `8a4cb2487201b959f9224c1b7eb0d123129e6410ebc41ae08312292b6da62327` |
| `apps/frontend/src/components/ui/breadcrumb.tsx` | `frontend/reference/files/073__src_components_ui_breadcrumb.tsx.md` | 123 | `da34935db396588236258f5e61790a4544eba2319ab8c4cae3e839733061dd7e` |
| `apps/frontend/src/components/ui/button-group.tsx` | `frontend/reference/files/074__src_components_ui_button-group.tsx.md` | 88 | `5bbb19484b04879ef89a3f2e8de2aefe2d1b58ea248a31d6248f27668d4e54b5` |
| `apps/frontend/src/components/ui/button.tsx` | `frontend/reference/files/075__src_components_ui_button.tsx.md` | 63 | `3f106f4ff33a00141fb025fa0f4a0763d2a8d6d9c92b413c2e5064ec5516105b` |
| `apps/frontend/src/components/ui/calendar.tsx` | `frontend/reference/files/076__src_components_ui_calendar.tsx.md` | 229 | `44bb8bfc982492223d7cb8025f7b60ccb3371dcd6cdd9e12f6646126a6320bb7` |
| `apps/frontend/src/components/ui/card.tsx` | `frontend/reference/files/077__src_components_ui_card.tsx.md` | 104 | `217bd35de8ae83778c2ba61b74d60eee66a6cba9cedf7ca635344a97ec875fa0` |
| `apps/frontend/src/components/ui/carousel.tsx` | `frontend/reference/files/078__src_components_ui_carousel.tsx.md` | 241 | `ce7b64c07e55a4932af9a0f637fe27a7194ca4c25f1b1ef0f8f50f7ca884b025` |
| `apps/frontend/src/components/ui/chart.tsx` | `frontend/reference/files/079__src_components_ui_chart.tsx.md` | 357 | `0c5a9a4e70cde32e11f7e71e0a6f48a49e92e304c3d224051f829faf0cc264fd` |
| `apps/frontend/src/components/ui/checkbox.tsx` | `frontend/reference/files/080__src_components_ui_checkbox.tsx.md` | 29 | `691f69bbf0bf28db786b2e6b867e21f7f4cfcd1c05e692deb62dd84cb747c0dd` |
| `apps/frontend/src/components/ui/collapsible.tsx` | `frontend/reference/files/081__src_components_ui_collapsible.tsx.md` | 20 | `351b03c58dd066d7f8ee66d68bb7eb2b1b2d57dca038b49ce170becb57e25682` |
| `apps/frontend/src/components/ui/combobox.tsx` | `frontend/reference/files/082__src_components_ui_combobox.tsx.md` | 301 | `4d5338d8574d7ee80c41190d3dc144ad50127fe90ec1793ab21e71f220c76786` |
| `apps/frontend/src/components/ui/command.tsx` | `frontend/reference/files/083__src_components_ui_command.tsx.md` | 192 | `0bd09e73fabd02ad38cef60e61d4ba5fb142d84d21972b871fbc17dbca442f52` |
| `apps/frontend/src/components/ui/context-menu.tsx` | `frontend/reference/files/084__src_components_ui_context-menu.tsx.md` | 273 | `70d5469ec77907761bb00487950c00d32e25b22ed59347fd31f34cfda0d9baec` |
| `apps/frontend/src/components/ui/dialog.tsx` | `frontend/reference/files/085__src_components_ui_dialog.tsx.md` | 157 | `17a8001149e51e9d51acfaf66c7b09aaa09b4d541538039bdd9ef47954bdd828` |
| `apps/frontend/src/components/ui/direction.tsx` | `frontend/reference/files/086__src_components_ui_direction.tsx.md` | 5 | `f421cf340182a6becb6832773762c2c2c244259d831fa65e5a33dd19fc49dfa9` |
| `apps/frontend/src/components/ui/drawer.tsx` | `frontend/reference/files/087__src_components_ui_drawer.tsx.md` | 132 | `79f894888620ec9b1b9181f12854522266f148c7893f92d18dee841acbff596e` |
| `apps/frontend/src/components/ui/dropdown-menu.tsx` | `frontend/reference/files/088__src_components_ui_dropdown-menu.tsx.md` | 303 | `eadf6ec9179e4f31772f84e92a7188665f8bd54a67959cd9e91eb119efac0b72` |
| `apps/frontend/src/components/ui/empty.tsx` | `frontend/reference/files/089__src_components_ui_empty.tsx.md` | 102 | `061c87102e1a6123301d695c166454f2db8bf7ec5ca3e4cb7f9985c9ab4e71ca` |
| `apps/frontend/src/components/ui/field.tsx` | `frontend/reference/files/090__src_components_ui_field.tsx.md` | 239 | `4c160df836dd953338a6e801520ac95a01132195b348f75aff665f31a363a4f2` |
| `apps/frontend/src/components/ui/hover-card.tsx` | `frontend/reference/files/091__src_components_ui_hover-card.tsx.md` | 52 | `99e3bd611659fcea45baa29ac7aca27cc4a1b97f8f567f03070ae762ce86ca37` |
| `apps/frontend/src/components/ui/input-group.tsx` | `frontend/reference/files/092__src_components_ui_input-group.tsx.md` | 157 | `ef99692e48f14a1005c7812fd1ce304caf4a9b6c91ca23a228d062d249fb6c47` |
| `apps/frontend/src/components/ui/input-otp.tsx` | `frontend/reference/files/093__src_components_ui_input-otp.tsx.md` | 85 | `417a817bb045136dc9f309f184a3b5d1fd20b3a1aa2b0f08ae1097516d89ccec` |
| `apps/frontend/src/components/ui/input.tsx` | `frontend/reference/files/094__src_components_ui_input.tsx.md` | 21 | `4111ea4b4aaa01aca2bcba3eabe88034f2a1b131f49d8332eda5f0d98324fc23` |
| `apps/frontend/src/components/ui/item.tsx` | `frontend/reference/files/095__src_components_ui_item.tsx.md` | 202 | `acfd544493a4b3c07d65bf6cabed4e104557f85f2f15e930e5329d8553576eef` |
| `apps/frontend/src/components/ui/kbd.tsx` | `frontend/reference/files/096__src_components_ui_kbd.tsx.md` | 27 | `34e6f739e4e690b06419ad33373722ab2251db39f2a345df41fc2f5cc6f82d9b` |
| `apps/frontend/src/components/ui/label.tsx` | `frontend/reference/files/097__src_components_ui_label.tsx.md` | 21 | `857b81711bb73332de09b5f80297c7ec585c221fade92274dde0692014e46829` |
| `apps/frontend/src/components/ui/menubar.tsx` | `frontend/reference/files/098__src_components_ui_menubar.tsx.md` | 283 | `27279e64608a9d35dbdede4b8ad30b3863cbaf1f0fa03d7d1ce8f105c01c7b4d` |
| `apps/frontend/src/components/ui/native-select.tsx` | `frontend/reference/files/099__src_components_ui_native-select.tsx.md` | 57 | `969bf5e6057377bfd42eb67876fd8b6e05224c9da25399fc636002578f9389be` |
| `apps/frontend/src/components/ui/navigation-menu.tsx` | `frontend/reference/files/100__src_components_ui_navigation-menu.tsx.md` | 172 | `c86d7b0be195ca903845b50ea1aaf80df785a275ad783d289b8ded07f9013ef0` |
| `apps/frontend/src/components/ui/pagination.tsx` | `frontend/reference/files/101__src_components_ui_pagination.tsx.md` | 134 | `da6e44e48ff0e93f145d05ca57ca074277e6dfcceb23cab633bac9e13aba09bd` |
| `apps/frontend/src/components/ui/popover.tsx` | `frontend/reference/files/102__src_components_ui_popover.tsx.md` | 89 | `a2d07538c1522dd394cf18824cf844bc6a956cc3e11df7dac7ca61178699eee2` |
| `apps/frontend/src/components/ui/progress.tsx` | `frontend/reference/files/103__src_components_ui_progress.tsx.md` | 84 | `074e90c8c02e4e5107087d59b2800646b83d15f61420fc92d93eba0cfb4f080d` |
| `apps/frontend/src/components/ui/radio-group.tsx` | `frontend/reference/files/104__src_components_ui_radio-group.tsx.md` | 38 | `350a80094a3216f81caf5df21bd2a1390cedffde8893395277612e13b1b88cfb` |
| `apps/frontend/src/components/ui/resizable.tsx` | `frontend/reference/files/105__src_components_ui_resizable.tsx.md` | 51 | `47a35f29d3a6addc2fc93fc331b84601e02572f4df511a2988db96814642913b` |
| `apps/frontend/src/components/ui/scroll-area.tsx` | `frontend/reference/files/106__src_components_ui_scroll-area.tsx.md` | 54 | `e9787cb3cdf9c4bc40bb983f4a2e76c385e9c86ef64ab28da115ef6e338c9baf` |
| `apps/frontend/src/components/ui/select.tsx` | `frontend/reference/files/107__src_components_ui_select.tsx.md` | 203 | `e37eb66873a2d4877d841daf4494917323f83fe742659825ad3357b1cb8917ca` |
| `apps/frontend/src/components/ui/separator.tsx` | `frontend/reference/files/108__src_components_ui_separator.tsx.md` | 24 | `e2997556ee1b9ccac9183d5459da29540a95dcabec3d8b0d65dc4c18d6e10800` |
| `apps/frontend/src/components/ui/sheet.tsx` | `frontend/reference/files/109__src_components_ui_sheet.tsx.md` | 133 | `b5b17099b814514197aee7cf2881d0581ef0a7c045414a23df50ade45b4213b2` |
| `apps/frontend/src/components/ui/sidebar.tsx` | `frontend/reference/files/110__src_components_ui_sidebar.tsx.md` | 722 | `0e9f5660558264adc33dd75b0bd4115b2ef7f11243d04e555a610f862769189d` |
| `apps/frontend/src/components/ui/skeleton.tsx` | `frontend/reference/files/111__src_components_ui_skeleton.tsx.md` | 14 | `18c5333a58a1574c2dcd6ad1bc897dcaebd2fa15b6ee3f2dd9f76d099266546a` |
| `apps/frontend/src/components/ui/slider.tsx` | `frontend/reference/files/112__src_components_ui_slider.tsx.md` | 60 | `7b23ad0b95263296cfafd666e626a1cc7e7c56c93126e064af0964e4de4c2536` |
| `apps/frontend/src/components/ui/sonner.tsx` | `frontend/reference/files/113__src_components_ui_sonner.tsx.md` | 44 | `3619f1be3814cde34b6721fbbb9948c8edf99d57259ad4d10f9ff513e20a0a8f` |
| `apps/frontend/src/components/ui/spinner.tsx` | `frontend/reference/files/114__src_components_ui_spinner.tsx.md` | 16 | `702dd0e513be189440d88caa0964d3b0d2ff855b2f8bf15aed465ea0618df1e9` |
| `apps/frontend/src/components/ui/switch.tsx` | `frontend/reference/files/115__src_components_ui_switch.tsx.md` | 33 | `a352366562c7cf27da198681b8f95c2b30e67d1c0be747cd7ce3666708434936` |
| `apps/frontend/src/components/ui/table.tsx` | `frontend/reference/files/116__src_components_ui_table.tsx.md` | 115 | `6d2ceea8a751297b73e953598d8068afe985b2665aa3cfbc3dc99fe916c3fbd3` |
| `apps/frontend/src/components/ui/tabs.tsx` | `frontend/reference/files/117__src_components_ui_tabs.tsx.md` | 83 | `5ea49712554c8871f8b7411f9ecc1cd65a7fe7e9bb288fb87a6c88da5d30f007` |
| `apps/frontend/src/components/ui/textarea.tsx` | `frontend/reference/files/118__src_components_ui_textarea.tsx.md` | 19 | `0ba571398f409e7e156d83ae679981efd45926ea81bfdbccd2efdc2d2ffbc779` |
| `apps/frontend/src/components/ui/toggle-group.tsx` | `frontend/reference/files/119__src_components_ui_toggle-group.tsx.md` | 90 | `ab9cd33b4bd5544662700450f8ca395416ff26ad84d72be77829957e22af8215` |
| `apps/frontend/src/components/ui/toggle.tsx` | `frontend/reference/files/120__src_components_ui_toggle.tsx.md` | 43 | `93913fa9540937bb6aa6348c5f92d5e2325874a3265f28db7f727b5f49c6bfae` |
| `apps/frontend/src/components/ui/tooltip.tsx` | `frontend/reference/files/121__src_components_ui_tooltip.tsx.md` | 92 | `f6a1a3fb22608c0a7fd890e266e61b23a45e8a4bce8d1fe5db4453c8795a80a2` |
| `apps/frontend/src/components/UnsavedChangesModal.tsx` | `frontend/reference/files/122__src_components_UnsavedChangesModal.tsx.md` | 57 | `1a3d98f0583cf5a02499c39f3cc75a9a0e128ae9182e739e96ef19db434ce9b9` |
| `apps/frontend/src/components/ViewHistoryModal.tsx` | `frontend/reference/files/123__src_components_ViewHistoryModal.tsx.md` | 277 | `2fdacb7b028316364df1135cbb2e7b271dcbfebdd70372b3a572d257c104d24b` |
| `apps/frontend/src/components/whatsapp/WhatsAppConnectModal.tsx` | `frontend/reference/files/124__src_components_whatsapp_WhatsAppConnectModal.tsx.md` | 945 | `0fd6e4ea43de1b45d448262f098bb89ce519263ec9a1f07d7ff8823226df5042` |
| `apps/frontend/src/components/whatsapp/WhatsAppProviderBadge.tsx` | `frontend/reference/files/125__src_components_whatsapp_WhatsAppProviderBadge.tsx.md` | 34 | `520e9525044449cc6d420e868c0af037545315f22d242d2ec76b7db5d9f55ac5` |
| `apps/frontend/src/hooks/codemap.md` | `frontend/reference/files/126__src_hooks_codemap.md.md` | 17 | `bea6d7d7a391415922a5b6fdfbaf909c32fe4df0f67f8bc2e164cee041e6cd8c` |
| `apps/frontend/src/hooks/use-mobile.ts` | `frontend/reference/files/127__src_hooks_use-mobile.ts.md` | 20 | `1197a453fd7a6c7ca393d61a8c25ec5040b0af44e6f48f7de8574b7ab44cc40c` |
| `apps/frontend/src/hooks/useTimezone.ts` | `frontend/reference/files/128__src_hooks_useTimezone.ts.md` | 151 | `c15feb96e219dc7275fd9e8a414aabe8890f20bd34ce1cc01860a3d0659c0f90` |
| `apps/frontend/src/lib/agents-api.ts` | `frontend/reference/files/129__src_lib_agents-api.ts.md` | 237 | `a6fe48e06b049b25e26ec949f35051e39c53e34d4026dbdeb5edfce45ab63f89` |
| `apps/frontend/src/lib/api-enhanced.ts` | `frontend/reference/files/130__src_lib_api-enhanced.ts.md` | 535 | `aec7acb2d864c5caa186076cdb21e6d09f257bd4ae622589e8b63e7525ec6b6d` |
| `apps/frontend/src/lib/api.ts` | `frontend/reference/files/131__src_lib_api.ts.md` | 2659 | `4f0c04827a02939ed80d8cb886406a9b2afc301ac94b3eee61885a412b7023cd` |
| `apps/frontend/src/lib/api.ts.bak` | `frontend/reference/files/132__src_lib_api.ts.bak.md` | 419 | `00c60fd34898e558d18f37ccda77ae9d2fc23d2e0916b91ca9f2469deac1e0dc` |
| `apps/frontend/src/lib/api.ts.bak2` | `frontend/reference/files/133__src_lib_api.ts.bak2.md` | 418 | `a14837513d6515963ba88a84eb039ea1245debf60c5fe0fad0fe478bcc90ebc3` |
| `apps/frontend/src/lib/api.ts.bak3` | `frontend/reference/files/134__src_lib_api.ts.bak3.md` | 419 | `b2024fce1197bcbc2d32c711dd229778e20f249c606d38473534ae69b4a599ca` |
| `apps/frontend/src/lib/chat-preferences.ts` | `frontend/reference/files/135__src_lib_chat-preferences.ts.md` | 155 | `bc74381bbf73eec36f817ef3a92d96891f3eebbb511e8eede554ea6082b31353` |
| `apps/frontend/src/lib/codemap.md` | `frontend/reference/files/136__src_lib_codemap.md.md` | 24 | `5e7970a8ef3db930956b0b183ef49b62fed8d467b163208e95525e80a3e3121b` |
| `apps/frontend/src/lib/facebook-sdk.ts` | `frontend/reference/files/137__src_lib_facebook-sdk.ts.md` | 179 | `9f45e22aeb8a1877f01eb9046b06bd69e5fbd562d2ddbfe5712892e6a2fc2f0f` |
| `apps/frontend/src/lib/notifications.ts` | `frontend/reference/files/138__src_lib_notifications.ts.md` | 23 | `f9160aa20d72e40acce6b9b2c47dde9e0571f103e38ddf0013f2b3f9dda9fcab` |
| `apps/frontend/src/lib/opencrm-navigation.ts` | `frontend/reference/files/139__src_lib_opencrm-navigation.ts.md` | 141 | `5cfda6e6e4675abd5f5be7fed7d12d89e3cc0ee70f200f09f5eb2b85c55f18c6` |
| `apps/frontend/src/lib/organization.ts` | `frontend/reference/files/140__src_lib_organization.ts.md` | 521 | `df22bbb11d39fe0e43182882f9a0154ec9320dd7296a689ec3257856749d82a6` |
| `apps/frontend/src/lib/role-access.ts` | `frontend/reference/files/141__src_lib_role-access.ts.md` | 77 | `b3980cd9f92b40542a4c0536e9bf66937ff233ebb5002c6eb7e23220ed3c0265` |
| `apps/frontend/src/lib/server.ts` | `frontend/reference/files/142__src_lib_server.ts.md` | 50 | `90c361dcfe4c3297d5a40a9b161a8827bfc4e265a1c531214493e1a4892f98d5` |
| `apps/frontend/src/lib/socket.ts` | `frontend/reference/files/143__src_lib_socket.ts.md` | 144 | `a4e5863d66cd1f0ece50fd370b43f3205cde179487f505111ac24bcc6c48395c` |
| `apps/frontend/src/lib/timezone.ts` | `frontend/reference/files/144__src_lib_timezone.ts.md` | 241 | `c4adc3aff9c832d042379fd618de754dc56ffce0f3b1c8f3030d3bec8a8497c9` |
| `apps/frontend/src/lib/timezones.ts` | `frontend/reference/files/145__src_lib_timezones.ts.md` | 205 | `9671bd29fe6c06b609a9c763376ae1daabd044158e9d8acb4a8da7418694bdc7` |
| `apps/frontend/src/lib/utils.ts` | `frontend/reference/files/146__src_lib_utils.ts.md` | 131 | `4ed91c0e0017c0241e32b66dab68840c96ac55e35195bf0662e023b4a98ace4d` |
| `apps/frontend/src/router.tsx` | `frontend/reference/files/147__src_router.tsx.md` | 16 | `b479b0f36dcc11466c5c6d9c92e57adb4b0bca45c1bce323511f43e09a14c286` |
| `apps/frontend/src/routes/__root.tsx` | `frontend/reference/files/148__src_routes_root.tsx.md` | 151 | `4cf6b267cfeddd1f5404d25d35ef789151dcb613fd4e811179a6750199266749` |
| `apps/frontend/src/routes/_app.tsx` | `frontend/reference/files/149__src_routes_app.tsx.md` | 292 | `26642db5b497c7c6694ea9de21b6e1be4ddd5570686baf7421f4a8de78d331a7` |
| `apps/frontend/src/routes/_app/ai-agents.tsx` | `frontend/reference/files/150__src_routes_app_ai-agents.tsx.md` | 377 | `ee0cc47e485aa69275926f599ee3d40d754d57f4344d5532b35338da2f1e0f9c` |
| `apps/frontend/src/routes/_app/ai-agents/$agentId.tsx` | `frontend/reference/files/151__src_routes_app_ai-agents_dollaragentId.tsx.md` | 4438 | `6944b73c2de6c0ca028ff057f0f2d2956cefc7daab2a382a3ae8317bffcdd41f` |
| `apps/frontend/src/routes/_app/ai.tsx` | `frontend/reference/files/152__src_routes_app_ai.tsx.md` | 1345 | `53f2f486cb2cb1858e7790d3ce12cde6585d869a2c26e6bd2000924edd9159a9` |
| `apps/frontend/src/routes/_app/analytics.tsx` | `frontend/reference/files/153__src_routes_app_analytics.tsx.md` | 514 | `a0cf1451cf3e205a44dfecb2b26523dc692c0a7e5c36f49d57b79b889b686a85` |
| `apps/frontend/src/routes/_app/apps/$appSlug.tsx` | `frontend/reference/files/154__src_routes_app_apps_dollarappSlug.tsx.md` | 525 | `d09c9348c6f42764799387125f827e8c6e5d6a0d07b4d4ffea4c5055a6811164` |
| `apps/frontend/src/routes/_app/apps/index.tsx` | `frontend/reference/files/155__src_routes_app_apps_index.tsx.md` | 504 | `4711d4cf1b64455e6aca22dd3f9b57b632e531852eaa7272517b260bb1e21213` |
| `apps/frontend/src/routes/_app/apps/meta-ads-tracker.tsx` | `frontend/reference/files/156__src_routes_app_apps_meta-ads-tracker.tsx.md` | 94 | `c1dd2ee6e21d9418a36ac4826d72b03fe2683d4bad4749e1bc870f978ed63c01` |
| `apps/frontend/src/routes/_app/broadcast.tsx` | `frontend/reference/files/157__src_routes_app_broadcast.tsx.md` | 1848 | `32fd5ef07a155646b373d145c87a33d8cf928cdc2b4a644ea3e52a83a7623ba2` |
| `apps/frontend/src/routes/_app/channels/bot.tsx` | `frontend/reference/files/158__src_routes_app_channels_bot.tsx.md` | 56 | `3f955c326e8686253480771f47a732baf3011bfb118325b4b226adf03fbb69cf` |
| `apps/frontend/src/routes/_app/channels/custom.tsx` | `frontend/reference/files/159__src_routes_app_channels_custom.tsx.md` | 54 | `fbcb702882584547a5ac93576c19b255e5547d7702da06797b6f2ff4b8154ad3` |
| `apps/frontend/src/routes/_app/channels/facebook.tsx` | `frontend/reference/files/160__src_routes_app_channels_facebook.tsx.md` | 71 | `3050d2baf5fdedd8af9becb08fa3657ce5be97c8c68043558e04f3c59c760088` |
| `apps/frontend/src/routes/_app/channels/line.tsx` | `frontend/reference/files/161__src_routes_app_channels_line.tsx.md` | 61 | `2c4a8572ddfa081348ba5bee85185263decedb4201be75ecad4f90efb74d53fa` |
| `apps/frontend/src/routes/_app/channels/livechat.tsx` | `frontend/reference/files/162__src_routes_app_channels_livechat.tsx.md` | 91 | `0fb6e13b3e868e63f70317d59dde942d9bd114b326bd08ae8a380d553366bc8d` |
| `apps/frontend/src/routes/_app/channels/telegram.tsx` | `frontend/reference/files/163__src_routes_app_channels_telegram.tsx.md` | 10 | `47b5f1b8dc82d58699546fa5622fdc0943f87fcdb288ff3725162389a3462c80` |
| `apps/frontend/src/routes/_app/channels/whatsapp.tsx` | `frontend/reference/files/164__src_routes_app_channels_whatsapp.tsx.md` | 382 | `8b282f8fcf0cc64c959003bc62803b5bf9d79464baad6262920377b031f4401c` |
| `apps/frontend/src/routes/_app/channels/whatsapp/$channelId.tsx` | `frontend/reference/files/165__src_routes_app_channels_whatsapp_dollarchannelId.tsx.md` | 1904 | `0dd028269f7286c98f3d1ea7136fd694c8d04c3942a0b57bd7abd4f8d0a66690` |
| `apps/frontend/src/routes/_app/channels/whatsapp/success.tsx` | `frontend/reference/files/166__src_routes_app_channels_whatsapp_success.tsx.md` | 99 | `ae491cd35c2e88d6b67ebdca33fff61bc45d98f72562706c9cfc05037a75581f` |
| `apps/frontend/src/routes/_app/chat.tsx` | `frontend/reference/files/167__src_routes_app_chat.tsx.md` | 3977 | `61062fedf362433af5ad34ebbafd3d1375502a1ba5c1102e1fe0cafca6e72c85` |
| `apps/frontend/src/routes/_app/conversations/$conversationId.tsx` | `frontend/reference/files/168__src_routes_app_conversations_dollarconversationId.tsx.md` | 466 | `a27b2d356d36736088efcd8548a246d3dc1ab13703b48ecfc9f91a94b6ffc21a` |
| `apps/frontend/src/routes/_app/customers/$customerId.tsx` | `frontend/reference/files/169__src_routes_app_customers_dollarcustomerId.tsx.md` | 603 | `826c09bce0555fc5100d98fb5fcc1634fce3b76659d930f11d24e7fde55905e1` |
| `apps/frontend/src/routes/_app/customers/index.tsx` | `frontend/reference/files/170__src_routes_app_customers_index.tsx.md` | 699 | `1df64acbe70e92e797e19acda77aa8049f82466ca405bb484bfd1366c9c358a4` |
| `apps/frontend/src/routes/_app/dashboard.tsx` | `frontend/reference/files/171__src_routes_app_dashboard.tsx.md` | 592 | `6a42ecfb7bb8dda89f436d7ac774fe5cacb5446174de53696c2f65bba14f0f6d` |
| `apps/frontend/src/routes/_app/developers/-model.ts` | `frontend/reference/files/172__src_routes_app_developers_-model.ts.md` | 778 | `cdb286283ec57e41d641d6266bcf561d8af78602be4cd090c3f7384152f171ca` |
| `apps/frontend/src/routes/_app/developers/api-documentation.tsx` | `frontend/reference/files/173__src_routes_app_developers_api-documentation.tsx.md` | 48 | `b12d2ef2d7b38a4eb1a8080c0a2e276813342efee75bfd430046b81a9adcc1a8` |
| `apps/frontend/src/routes/_app/developers/api-tools.tsx` | `frontend/reference/files/174__src_routes_app_developers_api-tools.tsx.md` | 1347 | `4503b90eabdc73b9e6e61d6e99ad7d47588b8a40d1181c7dd790745ce8782126` |
| `apps/frontend/src/routes/_app/developers/api-tools/new.tsx` | `frontend/reference/files/175__src_routes_app_developers_api-tools_new.tsx.md` | 598 | `fd07c1c9654a45c93fcf9c3ba2512c1ec78b713beb751dd40ccf9d98bc6aafd3` |
| `apps/frontend/src/routes/_app/developers/index.tsx` | `frontend/reference/files/176__src_routes_app_developers_index.tsx.md` | 354 | `994c53ba04d9d38c6c542259256864306816b87e25585d60222feec640ec98bc` |
| `apps/frontend/src/routes/_app/developers/messages-sent-by-api.tsx` | `frontend/reference/files/177__src_routes_app_developers_messages-sent-by-api.tsx.md` | 153 | `3fa68d535159cb73185dca26e7bdbeb3947f7efad1c9bcca4e8e457597dccb00` |
| `apps/frontend/src/routes/_app/developers/webhooks.tsx` | `frontend/reference/files/178__src_routes_app_developers_webhooks.tsx.md` | 780 | `1439fddac6d54449a7b10c2b0b2dca60d26ead592dfa527aa2170fc4f7d6b476` |
| `apps/frontend/src/routes/_app/flows.tsx` | `frontend/reference/files/179__src_routes_app_flows.tsx.md` | 299 | `c32cc06ffec1ec0477fb0ff6e2d0857b5d4bb7d024da88423971f7876c916eb7` |
| `apps/frontend/src/routes/_app/flows/$flowId.tsx` | `frontend/reference/files/180__src_routes_app_flows_dollarflowId.tsx.md` | 6307 | `92314e9002951d941ee8c6ad84a82fb3c85af2168c844139ae327614ba62a30a` |
| `apps/frontend/src/routes/_app/handover.tsx` | `frontend/reference/files/181__src_routes_app_handover.tsx.md` | 638 | `56076bd1985d7cb4acb4e24db459ee889e85289878b6b78077cb61a5758411de` |
| `apps/frontend/src/routes/_app/help.tsx` | `frontend/reference/files/182__src_routes_app_help.tsx.md` | 572 | `1dd4ab14761be7562c4c7cb0dc37a94ebd2b281c735812b3ca8294314c7d4e79` |
| `apps/frontend/src/routes/_app/integration.tsx` | `frontend/reference/files/183__src_routes_app_integration.tsx.md` | 61 | `1e709c0d5e6ff907e829d6f8a5d7e423ef7f249dba651e4546637fda81bca9f9` |
| `apps/frontend/src/routes/_app/knowledge.tsx` | `frontend/reference/files/184__src_routes_app_knowledge.tsx.md` | 2019 | `7b3c6501042d5476faa4b0d3b0eae16a08dfb4a1a248be5b1a4240bd1b6512cb` |
| `apps/frontend/src/routes/_app/metrics.tsx` | `frontend/reference/files/185__src_routes_app_metrics.tsx.md` | 263 | `f9de22d7e99ab3838a3f542d58beaa01c6ce059d27ea439e042e2ef79f335e06` |
| `apps/frontend/src/routes/_app/orders.tsx` | `frontend/reference/files/186__src_routes_app_orders.tsx.md` | 902 | `7a0c9c935f14db8fc819a5c4f2c0e73533a258076307571360681b4081fb2cdd` |
| `apps/frontend/src/routes/_app/outbound.tsx` | `frontend/reference/files/187__src_routes_app_outbound.tsx.md` | 10 | `ba0e80c767cff05b385fc5e65137c7a38c18efbdeaed2bb9217b0c7a49154039` |
| `apps/frontend/src/routes/_app/pipeline.tsx` | `frontend/reference/files/188__src_routes_app_pipeline.tsx.md` | 683 | `6dea9e121ffd6bf141a2dbd7eb175733959cdb2c7456457c12b6b451bc27f1e5` |
| `apps/frontend/src/routes/_app/product-stock.tsx` | `frontend/reference/files/189__src_routes_app_product-stock.tsx.md` | 370 | `973caf73012d8daaa83fa6e6e5ce6e318680c85d3032d40962bddef5d5f483c8` |
| `apps/frontend/src/routes/_app/products.tsx` | `frontend/reference/files/190__src_routes_app_products.tsx.md` | 1952 | `557c8273f9b9407bb06b20902cf7ad0406a7947897b8efa946c96ce11707a1bd` |
| `apps/frontend/src/routes/_app/settings.tsx` | `frontend/reference/files/191__src_routes_app_settings.tsx.md` | 1197 | `4083a9b9b2ade87c336ecaf58538cfaaba58dfa309b3942110cac04e2232c72a` |
| `apps/frontend/src/routes/_app/team.tsx` | `frontend/reference/files/192__src_routes_app_team.tsx.md` | 2475 | `6bc27791e64f38c57a97aac573ae9385e8af5ec322c622d553aa0b4929c7446a` |
| `apps/frontend/src/routes/_app/templates.tsx` | `frontend/reference/files/193__src_routes_app_templates.tsx.md` | 418 | `aa2338dd0537cb485fad4ea5ae0d5c14ab6eb9d631c6a26a75c3be265ca5b10c` |
| `apps/frontend/src/routes/codemap.md` | `frontend/reference/files/194__src_routes_codemap.md.md` | 23 | `faeb74b7fecd06e7cce4d4a9225b7ebe16ea309da0625afe967b0ff12b2823de` |
| `apps/frontend/src/routes/index.tsx` | `frontend/reference/files/195__src_routes_index.tsx.md` | 15 | `3d92c509f7ef0c304059eda602e38c4d28c49618e28ae3d8985bc5d83ad25562` |
| `apps/frontend/src/routes/invoice/$token.tsx` | `frontend/reference/files/196__src_routes_invoice_dollartoken.tsx.md` | 221 | `95962df3a0ad8e6f82442436e325fb6d26e55065a497e3582601a8228e127e2f` |
| `apps/frontend/src/routes/login.tsx` | `frontend/reference/files/197__src_routes_login.tsx.md` | 200 | `92b43121b98207f4b44b6c4bf33e64a76694c74a7fb36bcfa85804c84c09bde5` |
| `apps/frontend/src/routes/onboarding.tsx` | `frontend/reference/files/198__src_routes_onboarding.tsx.md` | 170 | `2930a4884f634b72e33d88eb5ee463f89a871f9851aac3736c8c8297d3307310` |
| `apps/frontend/src/routes/payment/success.tsx` | `frontend/reference/files/199__src_routes_payment_success.tsx.md` | 463 | `02dda9313d089bd9e3e7a8a5685a9c25ae1d63fa16cf26a62587153c46a699ce` |
| `apps/frontend/src/routes/privacy.tsx` | `frontend/reference/files/200__src_routes_privacy.tsx.md` | 40 | `055cb5298e8c4ba9a1fa30e95d260d897e59b100f298bc2c21ad73b068061af9` |
| `apps/frontend/src/routes/register.tsx` | `frontend/reference/files/201__src_routes_register.tsx.md` | 180 | `465d2d36dc3de3afc2ce4e52c34448b1066d19bf8b87185660601bebfb1052e9` |
| `apps/frontend/src/routes/terms.tsx` | `frontend/reference/files/202__src_routes_terms.tsx.md` | 40 | `4ff9e60f23b09a664ee223e630a4ea007cc1d2499ed407bd47f4c1cfdba311dd` |
| `apps/frontend/src/routeTree.gen.ts` | `frontend/reference/files/203__src_routeTree.gen.ts.md` | 1193 | `8aa4f70ab80e5a2e342329767f8ce1718a127173e88e8700009b2233c8594ecc` |
| `apps/frontend/src/styles.css` | `frontend/reference/files/204__src_styles.css.md` | 392 | `5a6b68b88cd27804c58897dca3a5f302ef5fa839507c30803bf998f3279b6f0a` |
| `apps/frontend/src/types/pg.d.ts` | `frontend/reference/files/205__src_types_pg.d.ts.md` | 11 | `a78aa61417b81b4750617dbb517904510b33d911e0834e99ce786736c0b98472` |
| `apps/frontend/src/vite-env.d.ts` | `frontend/reference/files/206__src_vite-env.d.ts.md` | 12 | `1a7db6568610673449772d7bb031b07a536645024596b0a2620ee9816b09101a` |
| `apps/frontend/tsconfig.json` | `frontend/reference/files/207__tsconfig.json.md` | 31 | `0ea046ca03624bcf9c62bb23d346eba41bfb835c0c34d7faa6c16a536fb6dc81` |
| `apps/frontend/vite.config.ts` | `frontend/reference/files/208__vite.config.ts.md` | 102 | `8d0da35986efb1e6e92a9b32c89a555364e7eddc5570f1608a53e0d958e4e51c` |
