import compileall
import re
from pathlib import Path

from app.config import BACKEND_DIR, REPO_ROOT_DIR
from app.rag import load_knowledge_chunks

SECRET_OR_PHONE_REGEX = re.compile(
    r"\b(gsk_[A-Za-z0-9]{15,}|AIza[0-9A-Za-z_-]{20,}|re_[A-Za-z0-9_]{15,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,})\b|(\+91[\s-]*\d{10})"
)


def test_dockerfile_packages_knowledge_and_excludes_secrets() -> None:
    dockerfile_path = BACKEND_DIR / "Dockerfile"
    dockerignore_path = BACKEND_DIR / ".dockerignore"

    assert dockerfile_path.exists()
    assert dockerignore_path.exists()

    dockerfile = dockerfile_path.read_text(encoding="utf-8")
    dockerignore_lines = [
        line.strip()
        for line in dockerignore_path.read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.strip().startswith("#")
    ]

    assert "COPY knowledge ./knowledge" in dockerfile
    assert "COPY app ./app" in dockerfile
    assert "uvicorn app.main:app" in dockerfile

    # Secrets must be excluded from Docker build context; knowledge/ must NOT be excluded
    assert ".env" in dockerignore_lines
    assert not any("knowledge" in entry for entry in dockerignore_lines)


def test_knowledge_markdown_files_exist_and_have_no_private_data() -> None:
    knowledge_dir = BACKEND_DIR / "knowledge"
    md_files = list(knowledge_dir.glob("*.md"))
    assert len(md_files) >= 3

    for md_file in md_files:
        text = md_file.read_text(encoding="utf-8")
        assert not SECRET_OR_PHONE_REGEX.search(text), (
            f"Found secret or phone number in {md_file.name}"
        )

    chunks = load_knowledge_chunks(knowledge_dir)
    assert len(chunks) >= 5


def test_backend_python_bytecode_build_succeeds() -> None:
    ok = compileall.compile_dir(str(BACKEND_DIR / "app"), force=True, quiet=1)
    assert ok is True


def test_env_examples_have_only_empty_values() -> None:
    example_files = [
        REPO_ROOT_DIR / ".env.example",
        BACKEND_DIR / ".env.example",
        REPO_ROOT_DIR / "frontend" / ".env.example",
    ]
    for path in example_files:
        assert path.exists(), f"Missing {path}"
        for raw_line in path.read_text(encoding="utf-8").splitlines():
            line = raw_line.strip()
            if not line or line.startswith("#"):
                continue
            key, sep, value = line.partition("=")
            assert sep == "=", f"Malformed line in {path.name}: {line}"
            assert key.strip() != ""
            assert value.strip() == "", (
                f"{path} must have empty value for {key.strip()}"
            )
