# 서비스 기능 명세

서비스에서 제공할 기능과 프로젝트 목표 및 [핵심 유스케이스](USECASES.md)의 관계를 한곳에서 관리한다. 아래 기능은 모두 구현 전이며, 배경과 상세 내용은 연결된 문서에서 확인한다.

| 제공 기능 | 목표 달성에 필요한 이유 | 유스케이스에서 사용되는 부분 | 시스템 제공 방식 |
| --- | --- | --- | --- |
| [지식 기록](features/knowledge-recording/README.md) | 알고 있는 내용을 축적하고 나중에 찾아 시나리오의 재료로 삼을 수 있다. | 1. 관련 지식 기록; 2. 필요한 지식 찾기 | 사용자가 지식을 남기고 다시 볼 수 있게 제공한다. |
| [출처 연결](features/source-linking/README.md) | 지식의 근거를 다시 확인해 알고 있는 것과 더 알아야 할 것을 구분하는 데 도움이 된다. | 2. 필요한 지식 찾기; 4. 부족한 지식이나 가정 발견 | 지식에 출처를 연결하고 확인할 수 있게 제공한다. |
| [인과관계 연결](features/causal-links/README.md) | 지식 사이의 관계를 살펴보고 미래 흐름의 논리와 부족한 부분을 파악할 수 있다. | 3. 지식을 연결해 미래 흐름 그리기; 4. 부족한 지식이나 가정 발견 | 한 지식이 다른 지식에 미치는 영향을 연결하고 확인할 수 있게 제공한다. |

지식의 가공·수정 이력은 현재 범위에 포함하지 않는다.

## 백링크

- [docs/design/NOTE_WORKSPACE.md](../design/NOTE_WORKSPACE.md)
- [.agents/skills/wrap-up-work/SKILL.md](../../.agents/skills/wrap-up-work/SKILL.md)
- [.agents/skills/product-discovery/SKILL.md](../../.agents/skills/product-discovery/SKILL.md)
- [docs/product/PRODUCT_IDEAS.md](PRODUCT_IDEAS.md)
- [docs/product/features/shared/KNOWLEDGE_RECORDING_AND_CONNECTIONS.md](features/shared/KNOWLEDGE_RECORDING_AND_CONNECTIONS.md)
- [docs/product/features/knowledge-recording/README.md](features/knowledge-recording/README.md)
- [docs/product/features/source-linking/README.md](features/source-linking/README.md)
- [docs/product/features/causal-links/README.md](features/causal-links/README.md)
- [docs/project-management/PRODUCT_WORKFLOW.md](../project-management/PRODUCT_WORKFLOW.md)
