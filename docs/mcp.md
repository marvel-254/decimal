# MCP Integration Document

## Overview
This document describes the Model Context Protocol (MCP) usage for the Decimal project's AI-agent tooling.

## MCP Configuration
MCP is configured through the agent tooling (e.g. Jcode) and is not part of the application runtime. Server endpoints and data flow are managed by the agent host, not by this repository.

## Usage (Example)
```bash
# Example MCP command (tooling-specific)
jcode mcp call <tool> --args '{"param": "value"}'
```

## Integration Points
- Agent communication
- Skill orchestration (see `agents.md`)
- Memory management (Cortex-backed)

## Supported Operations (Examples)
- `memory:remember` — Store information
- `memory:recall` — Retrieve information
- `memory:search` — Search memories
- `skill:load` — Load skills
- `skill:list` — List available skills

> These are illustrative tool names. Actual MCP tool availability depends on the configured servers.
