# Pre-merge gate

Every pull request runs the shared static checks: the entry page and every page and asset it links to in this repository must answer, and no secret may be committed.

The check that matters is `ci / smoke`. A link to another host is not checked here; only this repository's own pages are.
