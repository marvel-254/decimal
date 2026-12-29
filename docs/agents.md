# Agents Document

## Overview
This document covers agent configuration, skills, and orchestration for the Decimal project.

## Agent Configuration

### Root Agent Settings
- **Primary agent**: Jcode (this instance)
- **Context window**: Full project awareness
- **Memory**: Cortex-backed persistent memory
- **Skills**: Loadable from `.agents/skills/`

### Agent Skills Directory
```
.agents/skills/
├── handoff/SKILL.md - Handoff document generation
├── handoff/agents/openai.yaml - OpenAI config
└── [additional skill definitions]
```

### Available Agent Commands
```bash
# List available skills
jcode skill list

# Load a specific skill
jcode skill load <skill-name>

# Reload all skills
jcode skill reload_all

# Check agent status
jcode hermes status
```

### Agent Handoff Protocol
1. Context summary generation
2. Skill inventory check
3. Memory state snapshot
4. Task continuation plan
5. Security clearance verification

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
2. Automated linting and tests
3. AI-assisted code review
4. Human approval required
5. Merge or request changes

### Bug Fix Workflow
1. Issue identification (Sentry, logs)
2. Reproduction environment setup
3. Root cause analysis
4. Fix implementation
5. Test coverage verification
6. Deployment to production

### Feature Implementation Workflow
1. Requirements analysis (PRD.md reference)
2. Design specification
3. Implementation planning
4. Code development
5. Testing validation
6. Documentation update
7. Deployment

## Security & Compliance

### Agent Permissions
- **Read-only access**: Documentation, codebase structure
- **Write access**: Controlled via authentication
- ** sensitive data**: Never expose secrets, keys, or PII
- **System modification**: Requires explicit authorization

### Audit Logging
- All agent actions logged in STATE.log
- Skill loading/unloading tracked
- Memory operations recorded
- File modifications audited

## Configuration Files

### Skills Lockfile
```json
{
  "lockedSkills": ["handoff", "analysis", "design"],
  "version": "1.0.0",
  "lastUpdated": "2026-12-29T08:19:50+03:00"
}
```

### Agent Preferences
```env
# Agent behavior settings
AGENT_AUTOLOAD=true
AGENT_MEMORY_ENABLED=true
AGENT_SECURE_MODE=true
AGENT_LOG_LEVEL=info
```

### MCP Integration
- Model Context Protocol for inter-agent communication
- Shared memory via Cortex system
- Skill orchestration via MCP framework
- Session state management