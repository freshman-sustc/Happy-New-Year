#!/usr/bin/env python3
"""把 src/ 里的页面和脚本打包成一个独立的网页文件 dist/index.html。

用法：在项目文件夹里运行
    python3 build.py
"""
import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / 'src'
OUT = ROOT / 'dist' / 'index.html'


def inline(match):
    """把 <script src="xx.js"></script> 换成脚本本身的内容。"""
    code = (SRC / match.group(1)).read_text(encoding='utf-8')
    if match.group(1) == 'audio.js':
        voice = base64.b64encode((SRC / 'countdown.mp3').read_bytes()).decode('ascii')
        code = code.replace('__COUNTDOWN_MP3__', voice)
    # 脚本里如果出现 </script，会提前结束标签，先转义
    code = re.sub(r'</(script)', r'<\\/\1', code, flags=re.I)
    if not code.endswith('\n'):
        code += '\n'
    return f'<script>\n{code}</script>'


def main():
    html = (SRC / 'index.html').read_text(encoding='utf-8')
    out, n = re.subn(r'<script src="([^"/]+\.js)"></script>', inline, html)
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(out, encoding='utf-8')
    print(f'已生成 {OUT.relative_to(ROOT)}：{OUT.stat().st_size} 字节，内联了 {n} 个脚本')
    alias = OUT.with_name('新年好.html')
    alias.write_text(out, encoding='utf-8')
    print(f'已同步 {alias.relative_to(ROOT)}，避免中文副本漏掉更新')
    for image in ('share.jpg', 'share-square.jpg'):
        (OUT.parent / image).write_bytes((SRC / image).read_bytes())
    stats = SRC / 'stats.html'
    if stats.exists():
        stats_out = OUT.with_name('stats.html')
        stats_out.write_text(stats.read_text(encoding='utf-8'), encoding='utf-8')
        print(f'已生成 {stats_out.relative_to(ROOT)}：{stats_out.stat().st_size} 字节')


if __name__ == '__main__':
    main()
