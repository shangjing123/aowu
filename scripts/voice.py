"""本机可选心声生成器。只向由开发者指定的服务发送固定创作提示。"""
import json
import os
import urllib.request
from pathlib import Path
from urllib.parse import urlsplit

ENV_FILE = Path(__file__).resolve().parents[1] / '.env.local'
KEYS = ('AOWU_API_URL', 'AOWU_API_MODEL', 'AOWU_API_KEY')
PROMPT = ('写一句虚构柯基在家等主人时说的中文心声。第一人称，自然、安心、生活化，'
          '不催人回家，不提病情、身体指标、诊断或告警。只给一句，最多24个汉字，无引号。')


def config(path=ENV_FILE):
    # 只读取这三个键，不执行配置中的命令或变量插值。
    fields = {}
    if path.is_file():
        for raw in path.read_text(encoding='utf-8-sig').splitlines():
            k, _, v = raw.partition('=')
            if k.strip() in KEYS:
                fields[k.strip()] = v.strip().strip('"').strip("'")
    return tuple(os.environ.get(k, fields.get(k, '')).strip() for k in KEYS)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def generate(settings, opener=None):
    url, model, key = settings
    endpoint = urlsplit(url)
    if not all(settings):
        raise ValueError('missing')
    if (endpoint.scheme != 'https' or not endpoint.hostname or endpoint.username is not None
            or endpoint.query or endpoint.fragment or not endpoint.path.endswith('/chat/completions')):
        raise ValueError('endpoint')
    payload = {'model': model, 'messages': [{'role': 'user', 'content': PROMPT}]}
    request = urllib.request.Request(url, data=json.dumps(payload).encode(),
        headers={'Authorization': 'Bearer ' + key, 'Content-Type': 'application/json'})
    client = opener or urllib.request.build_opener(NoRedirect())
    with client.open(request, timeout=20) as res:
        value = json.loads(res.read(65536))['choices'][0]['message']['content']
    if not isinstance(value, str) or not 2 <= len(value.strip()) <= 36 or key in value:
        raise ValueError('invalid')
    return value.strip()

