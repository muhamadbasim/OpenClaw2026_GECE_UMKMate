# Blueprint — Components

## Objective
Reusable React components organized by domain: UI primitives (shadcn), settings managers, flow builder, app-specific, developer tools, and standalone components.

## Sidebar Contract
`Sidebar.tsx` and `BottomNav.tsx` must render from `OPENCRM_NAV_ITEMS` in `src/lib/opencrm-navigation.ts` and follow `frontend/NAVIGATION-SCOPE.md`.

Visible sidebar items only: Dashboard, Inbox, Handover, Orders, Pelanggan, Products, Broadcast, Workflow, AI Agents, AI Playground, Knowledge Base, Settings.

Takedown from sidebar: Metrics, Analytics, Developers, Apps, Integration, Help, Pipeline.

## Source path
`apps/frontend/src/components/`

## File structure
```
components/
  PipelineModals.tsx (623 lines)
  ChatRoomActionsMenu.tsx (453 lines)
  PipelineComponents.tsx (434 lines)
  EditCustomerModal.tsx (417 lines)
  ConversationLabels.tsx (398 lines)
  CreateTemplateModal.tsx (368 lines)
  AgentSettings.tsx (363 lines)
  TiptapEditor.tsx (326 lines)
  ConversationList.tsx (305 lines)
  DivisionManagement.tsx (303 lines)
  CreateBroadcastModal.tsx (284 lines)
  MergeCustomerModal.tsx (281 lines)
  ViewHistoryModal.tsx (277 lines)
  ChatWindow.tsx (276 lines)
  MessageItem.tsx (271 lines)
  MediaGalleryModal.tsx (260 lines)
  AgentAssignmentPanel.tsx (251 lines)
  Sidebar.tsx (210 lines)
  TemplateSelector.tsx (210 lines)
  ConversationNotes.tsx (209 lines)
  ManageLabelsModal.tsx (189 lines)
  AdvancedFilter.tsx (188 lines)
  ConversationHistoryList.tsx (171 lines)
  BlockCustomerModal.tsx (160 lines)
  CreateVariableModal.tsx (158 lines)
  OrganizationSwitcher.tsx (156 lines)
  MuteNotificationsModal.tsx (151 lines)
  CommandPalette.tsx (149 lines)
  ActivityTimeline.tsx (138 lines)
  TopBar.tsx (128 lines)
  ReportIssueModal.tsx (125 lines)
  ExportChatModal.tsx (117 lines)
  PinChatModal.tsx (107 lines)
  ThemeToggle.tsx (89 lines)
  OrderBy.tsx (86 lines)
  ResolveConfirmModal.tsx (71 lines)
  PageHeader.tsx (67 lines)
  UnsavedChangesModal.tsx (57 lines)
  BottomNav.tsx (53 lines)
  theme-provider.tsx (10 lines)
  whatsapp/WhatsAppConnectModal.tsx (944 lines)
  whatsapp/WhatsAppProviderBadge.tsx (33 lines)
```

### File descriptions
- **`PipelineModals.tsx`** — 623 lines
- **`ChatRoomActionsMenu.tsx`** — 453 lines
- **`PipelineComponents.tsx`** — 434 lines
- **`EditCustomerModal.tsx`** — 417 lines
- **`ConversationLabels.tsx`** — 398 lines
- **`CreateTemplateModal.tsx`** — 368 lines
- **`AgentSettings.tsx`** — 363 lines
- **`TiptapEditor.tsx`** — 326 lines
- **`ConversationList.tsx`** — 305 lines
- **`DivisionManagement.tsx`** — 303 lines
- **`CreateBroadcastModal.tsx`** — 284 lines
- **`MergeCustomerModal.tsx`** — 281 lines
- **`ViewHistoryModal.tsx`** — 277 lines
- **`ChatWindow.tsx`** — 276 lines
- **`MessageItem.tsx`** — 271 lines
- **`MediaGalleryModal.tsx`** — 260 lines
- **`AgentAssignmentPanel.tsx`** — 251 lines
- **`Sidebar.tsx`** — 210 lines
- **`TemplateSelector.tsx`** — 210 lines
- **`ConversationNotes.tsx`** — 209 lines
- **`ManageLabelsModal.tsx`** — 189 lines
- **`AdvancedFilter.tsx`** — 188 lines
- **`ConversationHistoryList.tsx`** — 171 lines
- **`BlockCustomerModal.tsx`** — 160 lines
- **`CreateVariableModal.tsx`** — 158 lines
- **`OrganizationSwitcher.tsx`** — 156 lines
- **`MuteNotificationsModal.tsx`** — 151 lines
- **`CommandPalette.tsx`** — 149 lines
- **`ActivityTimeline.tsx`** — 138 lines
- **`TopBar.tsx`** — 128 lines
- **`ReportIssueModal.tsx`** — 125 lines
- **`ExportChatModal.tsx`** — 117 lines
- **`PinChatModal.tsx`** — 107 lines
- **`ThemeToggle.tsx`** — 89 lines
- **`OrderBy.tsx`** — 86 lines
- **`ResolveConfirmModal.tsx`** — 71 lines
- **`PageHeader.tsx`** — 67 lines
- **`UnsavedChangesModal.tsx`** — 57 lines
- **`BottomNav.tsx`** — 53 lines
- **`theme-provider.tsx`** — 10 lines
- **`whatsapp/WhatsAppConnectModal.tsx`** — 944 lines
- **`whatsapp/WhatsAppProviderBadge.tsx`** — 33 lines

## Implementation status
### Selesai
- [x] Directory structure — includes standalone, settings, UI, OpenCRM, and WhatsApp provider components
- [x] `PipelineModals.tsx` — 623 lines
- [x] `ChatRoomActionsMenu.tsx` — 453 lines
- [x] `PipelineComponents.tsx` — 434 lines
- [x] `EditCustomerModal.tsx` — 417 lines
- [x] `ConversationLabels.tsx` — 398 lines
- [x] `CreateTemplateModal.tsx` — 368 lines
- [x] `AgentSettings.tsx` — 363 lines
- [x] `TiptapEditor.tsx` — 326 lines
- [x] `ConversationList.tsx` — 305 lines
- [x] `DivisionManagement.tsx` — 303 lines

### Belum / pending
- Tidak ada item pending.

## Design Token
- Ikuti token canonical di `frontend/UI-REFERENCE.md`: Geist Variable, Tailwind CSS v4, OKLCH CSS variables, `@theme inline`, `--radius`, dan token OpenCRM `--ocm-*`.
- Jangan buat palet, radius, font, atau spacing baru. Backend/database/shared hanya boleh mengirim status/tone semantic seperti `success`, `warning`, `danger`, atau `neutral`.

## Design System
- Gunakan design system OpenCRM dari `frontend/UI-REFERENCE.md` dan scope sidebar dari `frontend/NAVIGATION-SCOPE.md`.
- Frontend memakai shadcn/Radix, lucide-react, dan kelas `ocm-*`; backend/database/shared mendukungnya lewat payload stabil tanpa mengarang UI baru.
