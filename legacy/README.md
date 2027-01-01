# Legacy Flask app (2024)

The first version of DataViz AI: a Flask app with server-side models. It is kept for reference and for the research
notebooks in `notebooks/`, and is **not** part of the live site, the Docker image or any deployment. The live product
is the static site in `src/`, served by Fly.io.

`requirements.txt` is a `pip freeze` of the 2024 research environment. Many of its pinned versions have published
security advisories (OpenSSF Scorecard counts them). Don't install it on a machine that serves anyone; install it only
in a throwaway environment to rerun the old notebooks. Replacing it with a short, current list is tracked as an issue.
