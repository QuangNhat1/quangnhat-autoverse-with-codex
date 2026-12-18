"""Reassemble ZIPs from chia-tep.html without extracting arbitrary paths."""

import argparse
import hashlib
import json
from pathlib import Path
import os
import tempfile
import zipfile

CHUNK = 30 * 1024**2


def metadata(path):
    if path.stat().st_size > 32 * 1024**2:
        raise ValueError(f"Oversized part: {path}")
    with zipfile.ZipFile(path) as archive:
        info = json.loads(archive.comment)
        if not isinstance(info, dict) or info.get("format") != "av-parts-1":
            raise ValueError(f"Unknown part format: {path}")
        if any(type(info.get(k)) is not int for k in ("index", "count", "size")):
            raise ValueError("Invalid part numbers")
        if any(not isinstance(info.get(k), str) for k in ("set", "name", "sha256")):
            raise ValueError("Missing part identity")
        i, count, size = info["index"], info["count"], info["size"]
        if not 1 <= i <= count or count != (size + CHUNK - 1) // CHUNK:
            raise ValueError(f"Inconsistent numbering: {path}")
        if archive.namelist() != [f"data.{i:03d}"]:
            raise ValueError(f"Unexpected ZIP contents: {path}")
        member = archive.infolist()[0]
        if member.compress_type != zipfile.ZIP_STORED or member.file_size != min(
            CHUNK, size - (i - 1) * CHUNK
        ):
            raise ValueError(f"Wrong member size or compression: {path}")
        return info


def join(output, paths):
    parts = {}
    batch = None
    for path in paths:
        info = metadata(path)
        identity = (info["set"], info["name"], info["size"], info["count"])
        if batch is not None and identity != batch:
            raise ValueError("Mixed sets")
        batch = identity
        index = info["index"]
        if index in parts:
            raise ValueError(f"Duplicate part {index}")
        parts[index] = (path, info["sha256"])
    if not batch:
        raise ValueError("No parts")
    _, _, size, count = batch
    if len(parts) != count:
        first = next(i for i in range(1, count + 1) if i not in parts)
        raise ValueError(f"Missing part {first} ({len(parts)} of {count} received)")

    digest = hashlib.sha256()
    with tempfile.TemporaryDirectory(dir=output.parent) as temp:
        staged = Path(temp) / "verified"
        with staged.open("xb") as target:
            for index in range(1, count + 1):
                path, expected = parts[index]
                with zipfile.ZipFile(path) as archive:
                    data = archive.read(f"data.{index:03d}")
                if hashlib.sha256(data).hexdigest() != expected:
                    raise ValueError(f"SHA-256 mismatch in part {index}")
                target.write(data)
                digest.update(data)
            if target.tell() != size:
                raise ValueError("Incorrect total size")
        # Create the destination only after verification and never replace a file.
        os.link(staged, output)
    return digest.hexdigest()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path)
    parser.add_argument("parts", nargs="+", type=Path)
    args = parser.parse_args()
    try:
        print(join(args.output, args.parts), args.output)
    except (ValueError, OSError, zipfile.BadZipFile, RuntimeError) as exc:
        parser.error(str(exc))
