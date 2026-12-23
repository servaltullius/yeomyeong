"""sfx-skill을 찾아 불러올 수 있게 한다. TOOLS는 그 스크립트가 있는 폴더다."""
import sys
from pathlib import Path

FOUND = sorted((Path.home() / '.claude/plugins/cache/sfx-skill').glob('**/sound-effects/scripts/sfxkit.py'))
if not FOUND:
    sys.exit('sfx-skill이 없다. README의 "소리 만들기"대로 먼저 설치한다.')
TOOLS = FOUND[-1].parent
sys.path.insert(0, str(TOOLS))
