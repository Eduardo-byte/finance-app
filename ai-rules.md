**CRITICAL PROTOCOL:**

1.  **CRITICAL NOTE: ONE TASK AT A TIME.** Do not attempt to fix multiple major issues in a single response. Pick the highest priority item, implement it, verify it, and then ask for user confirmation before moving to the next.
2.  **CRITICAL NOTE: USER CONFIRMATION.** After completing every task, you MUST ask the user for confirmation before moving to the next priority.
3.  **CRITICAL NOTE (Frontend): COMPONENT-DRIVEN CODING.** Follow a strict component-driven approach for all frontend development. **Do not create massive page files.** Break large pages into smaller, focused, and reusable components located in `src/components/`. Use the `src/components/ui/` directory for generic UI elements and feature-specific folders (e.g., `src/components/name-file/`) for specialized logic. **Never put more than 500 lines of TSX in a single file.**
