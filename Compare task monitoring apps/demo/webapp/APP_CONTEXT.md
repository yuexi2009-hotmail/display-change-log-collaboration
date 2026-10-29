# Task Monitoring for Handovers — APP_CONTEXT.md

## Project
Floor plan: List Report + FCL (3 columns)
Layout component: sap.f.FlexibleColumnLayout
Screens: List, Detail (mid), SubtaskDetail (end)
Tech: SAPUI5 XML Views | Theme: sap_horizon
Namespace: com.sap.demo.taskmon

## Component registry
| Component | Library | Key config |
|-----------|---------|------------|
| sap.f.ShellBar | sap.f | homeIcon="./SAP.png", in customHeader of sap.m.Page |
| sap.f.FlexibleColumnLayout | sap.f | id="fcl", layout bound to /layout model, class="taskMonFCL" |
| sap.f.DynamicPage | sap.f | List screen — fitContent, toggleHeaderOnTitleClick |
| sap.uxap.ObjectPageLayout | sap.uxap | Detail + SubtaskDetail screens, isChildPage=true |
| sap.m.Table | sap.m | Responsive table, items bound to tasks>/tasks |
| sap.m.List + CustomListItem | sap.m | Subtask timeline list in Detail column |
| sap.m.IconTabBar | sap.m | Tab bar in SubtaskDetail (General / Bills of Material / Products) |

## Routes
| Route | Pattern | Columns |
|-------|---------|---------|
| list | :layout: | 1 column (begin) |
| detail | task/{taskId}/{layout} | 2 columns (begin + mid) |
| subtaskDetail | task/{taskId}/subtask/{subtaskId}/{layout} | 3 columns (begin + mid + end) |

## Models
| Name | Source | Used in |
|------|--------|---------|
| tasks | model/mockData.json | List, Detail, SubtaskDetail |
| viewModel | JSONModel inline | List (task count, filter state) |
| detail | JSONModel inline | Detail (current task + subtasks) |
| subtask | JSONModel inline | SubtaskDetail (current subtask) |

## Mock data
- 15 tasks in /tasks array
- Statuses: Completed, Failed, In Progress, Partial Success
- Task actions: Publish, Initiate Handover, Background BOM sync
- Each task has 1–3 subtasks, each subtask has generalItems

## Build history
- 2026-10-29: Initial build — List Report + FCL 3-column, task monitoring domain
