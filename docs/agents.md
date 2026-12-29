# Agents Document

## Overview
This document covers agent configuration, skills, and orchestration for the Decimal project's AI-agent tooling (e.g. Jcode).

## Agent Configuration

### Root Agent Settings
- **Primary agent**: Jcode (this instance)
- **Memory**: Cortex-backed persistent memory (agent tooling feature)
- **Skills**: Loaded from `.agents/skills/` and pinned via `skills-lock.json`

### Agent Skills Directory
```
.agents/skills/
└── handoff/
    ├── SKILL.md - Handoff document generation skill
    └── agents/openai.yaml - OpenAI config
```

### Available Skills (locked)
The `skills-lock.json` pins a single skill:

```json
{
  "version": 1,
  "skills": {
    "handoff": {
      "source": "mattpocock/skills",
      "sourceType": "github",
      "skillPath": "skills/productivity/handoff/SKILL.md",
      "computedHash": "20e5f4afdef502637510bc5c64d27645d3c85c88df9cb006824bbb0980166319"
    }
  }
}
```

There is no additional `.agents/skills/analysis/` or `.agents/skills/design/` folder in the repo.

### Agent Commands (tooling-specific)
These are illustrative commands for the agent tooling; exact flags depend on your Jcode/tool version:
```bash
# List available skills
jcode skill list

# Load a specific skill
jcode skill load <skill-name>

# Reload all skills
jcode skill reload_all
```

## Agent Handoff Protocol
The `handoff` skill compacts the current conversation into a handoff document for another agent:
1. Context summary generation
2. Skill inventory check
3. Task continuation plan
4. Security clearance verification

## Agent Types

### Development Agents
- Code generation and review
- Bug fixing and debugging
- Feature implementation
- Refactoring support

### Documentation Agents
- Doc generation and updates
- Codebase analysis
- README maintenance
- Changelog management

### Integration Agents
- API integration support
- Third-party service setup
- Deployment automation
- CI/CD pipeline management

## Agent Workflows

### Code Review Workflow
1. PR creation triggered
2. Automated linting and typechecking (`npm run typecheck`, `next lint`)
3. AI-assisted code review
4. Human approval required
5. Merge or request changes

### Bug Fix Workflow
1. Issue identification (logs / browser Console)
2. Reproduction environment setup (`npm run dev:web`)
3. Root cause analysis
4. Fix implementation
5. Test coverage verification (if a test suite exists)
6. Deployment to production

### Feature Implementation Workflow
1. Requirements analysis (`PRD.md` reference)
2. Design specification
3. Implementation planning
4. Code development
5. Testing validation
6. Documentation update
7. Deployment

## Security & Compliance

### Agent Permissions
- **Read-only access**: Documentation, codebase structure
- **Write access**: Controlled via agent authorization
- **Sensitive data**: Never expose secrets, keys, or PII
- **System modification**: Requires explicit authorization

### Audit Logging
- Agent actions are logged by the agent tooling (not a repo `STATE.log` file).
- Skill loading/unloading tracked
- Memory operations recorded
- File modifications audited

## Configuration Files

### Skills Lockfile
See `skills-lock.json` at repo root (shown above). It pins the `handoff` skill from `mattpocock/skills`.

### Agent Preferences (tooling-level)
Agent behavior settings are configured by the agent host (e.g. Jcode), not by a repo env file. Suggested/related settings:
```env
AGENT_MEMORY_ENABLED=true
AGENT_LOG_LEVEL=info
```

## MCP Integration
Model Context Protocol usage for inter-agent communication is documented in `mcp.md`. Skills orchestration and memory management go through the agent tooling.
