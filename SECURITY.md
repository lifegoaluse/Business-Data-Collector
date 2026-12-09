# Security Architecture

- **Tenant & Workspace Isolation**: Enforced via `firestore.rules` using `memberships/{uid}_{workspaceId}` role checks.
- **Private Storage**: `storage.rules` denies all unauthenticated access and restricts uploads to approved MIME types and <50MB.
- **No Arbitrary Code Execution**: Conditional logic and JSON schema mapping use declarative, predefined operators—never `eval()` or `Function()`.
- **Export Safety**: CSV/Excel cells are sanitized against formula injection (`=`, `+`, `-`, `@`), and ZIP paths are sanitized against `..` traversal.
