"""hubcat-server: corecat's server core as the product hubcat (see cli.py)."""
from importlib.metadata import PackageNotFoundError, version

try:
    __version__ = version('hubcat-server')
except PackageNotFoundError:  # (not installed: run from the folder)
    __version__ = '0.0.0'
