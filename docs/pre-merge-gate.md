# Pre-merge gate

Every pull request runs the shared static checks from `dev-standards`:
the entry page and everything it links must answer, and no secret may be committed.

The check that matters is `ci / smoke`. If a pull request is red, the change does not
reach `main` until it is fixed or the gate is fixed.
